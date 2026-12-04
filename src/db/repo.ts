// Repository — the data-access API the UI uses. Each mutating call writes to
// the local store AND enqueues the cloud-bound row in one Dexie transaction,
// keeping PII out of the sync queue (only de-identified rows are queued).

import { db } from './db'
import { ageFromDob, newId, nowIso } from './ids'
import { dropPending, enqueue } from './sync'
import { deleteDangerChecksForMember } from './dangerChecks'
import {
  INSTRUMENT_VERSION,
  type Assessment,
  type CommunityMember,
  type MemberPii,
  type Ward,
} from './types'
import type { RiskFactors } from './riskFactors'
import type { Outcomes } from './outcomes'
import type { CombinedRiskLevel, CvdColour, Sex } from '../scoring/types'

export interface NewMemberInput {
  study_id: string
  chp_id: string
  dob: string
  sex: Sex
  ward_id: string | null
  name: string
  phone: string | null
  /** National ID — local-only PII, never synced/exported. */
  national_id?: string | null
  gps_lat?: number | null
  gps_lng?: number | null
  consented: boolean
}

export async function createMember(input: NewMemberInput): Promise<CommunityMember> {
  const id = newId()
  const member: CommunityMember = {
    id,
    study_id: input.study_id,
    chp_id: input.chp_id,
    dob: input.dob,
    sex: input.sex,
    ward_id: input.ward_id,
    gps_lat: input.gps_lat ?? null,
    gps_lng: input.gps_lng ?? null,
    consent_at: input.consented ? nowIso() : null,
    created_at: nowIso(),
  }
  const pii: MemberPii = {
    member_id: id,
    name: input.name,
    phone: input.phone,
    national_id: input.national_id ?? null,
  }

  await db.transaction('rw', db.members, db.memberPii, db.syncQueue, async () => {
    await db.members.add(member)
    await db.memberPii.add(pii) // PII stays local; never enqueued
    await enqueue('community_members', id, member)
  })
  return member
}

export interface NewAssessmentInput {
  member_id: string
  chp_id: string
  findrisc_score: number
  cvd_risk_colour: CvdColour
  combined_risk_level: CombinedRiskLevel
  sbp: number | null
  dbp: number | null
  has_dm: boolean
  is_smoker: boolean
  bmi: number
  waist_cm: number
  age_at_assessment: number
  referral_made: boolean
  referral_facility: string | null
  risk_factors?: RiskFactors
  outcomes?: Outcomes
  /** When the next visit is due (CHP override or derived default). */
  next_followup_at?: string | null
  /** Interview time captured by the CHP (editable, may be backdated for a
   *  paper-recorded visit). Defaults to now. Distinct from `created_at`, the
   *  audit time the record was actually saved on the device. */
  assessment_date?: string
}

export async function saveAssessment(input: NewAssessmentInput): Promise<Assessment> {
  const id = newId()
  const { assessment_date, ...rest } = input
  const assessment: Assessment = {
    id,
    ...rest,
    assessment_date: assessment_date ?? nowIso(),
    instrument_version: INSTRUMENT_VERSION,
    created_at: nowIso(),
  }
  await db.transaction('rw', db.assessments, db.syncQueue, async () => {
    await db.assessments.add(assessment)
    await enqueue('assessments', id, assessment)
  })
  return assessment
}

export function listMembersByChp(chpId: string): Promise<CommunityMember[]> {
  return db.members.where('chp_id').equals(chpId).reverse().sortBy('created_at')
}

export interface MemberSearchHit {
  member: CommunityMember
  pii: MemberPii | undefined
}

/**
 * Find a returning person across visits by ANY identifier — study id ("cord"),
 * name, phone, or national ID — within this CHP's roster. Case-insensitive
 * substring match. PII is read locally only (it never leaves the device), so
 * search works fully offline. An empty query returns the whole roster.
 */
export async function findMembers(chpId: string, query: string): Promise<MemberSearchHit[]> {
  const members = await db.members
    .where('chp_id')
    .equals(chpId)
    .reverse()
    .sortBy('created_at')
  const hits = await Promise.all(
    members.map(async (member) => ({ member, pii: await db.memberPii.get(member.id) })),
  )
  const q = query.trim().toLowerCase()
  if (!q) return hits
  return hits.filter(({ member, pii }) =>
    [member.study_id, pii?.name, pii?.phone, pii?.national_id]
      .some((v) => v != null && v.toLowerCase().includes(q)),
  )
}

export function listAssessmentsByMember(memberId: string): Promise<Assessment[]> {
  return db.assessments.where('member_id').equals(memberId).reverse().sortBy('assessment_date')
}

export function getMemberPii(memberId: string): Promise<MemberPii | undefined> {
  return db.memberPii.get(memberId)
}

export interface MemberPatch {
  study_id?: string
  dob?: string
  sex?: Sex
  ward_id?: string | null
  name?: string
  phone?: string | null
  national_id?: string | null
}

/** Edit a member's details (e.g. fix a duplicate study id). Re-queues an
 *  upsert so the correction propagates to the cloud. PII stays local. */
export async function updateMember(id: string, patch: MemberPatch): Promise<void> {
  await db.transaction('rw', db.members, db.memberPii, db.syncQueue, async () => {
    const m = await db.members.get(id)
    if (!m) return
    const updated: CommunityMember = {
      ...m,
      study_id: patch.study_id ?? m.study_id,
      dob: patch.dob ?? m.dob,
      sex: patch.sex ?? m.sex,
      ward_id: patch.ward_id !== undefined ? patch.ward_id : m.ward_id,
    }
    await db.members.put(updated)
    const pii = await db.memberPii.get(id)
    await db.memberPii.put({
      member_id: id,
      name: patch.name ?? pii?.name ?? '',
      phone: patch.phone !== undefined ? patch.phone : (pii?.phone ?? null),
      national_id:
        patch.national_id !== undefined ? patch.national_id : (pii?.national_id ?? null),
    })
    await enqueue('community_members', id, updated)
  })
}

/** Delete a single assessment locally and queue a cloud delete. */
export async function deleteAssessment(id: string): Promise<void> {
  await db.transaction('rw', db.assessments, db.syncQueue, async () => {
    await db.assessments.delete(id)
    await dropPending(id)
    await enqueue('assessments', id, { id }, 'delete')
  })
}

/** Delete a member and all their assessments and danger-sign checks locally, and queue cloud deletes.
 *  PII is removed locally (it was never synced). */
export async function deleteMember(id: string): Promise<void> {
  await db.transaction('rw', [db.members, db.memberPii, db.assessments, db.dangerChecks, db.syncQueue], async () => {
    await deleteDangerChecksForMember(id)
    const assessments = await db.assessments.where('member_id').equals(id).toArray()
    for (const a of assessments) {
      await db.assessments.delete(a.id)
      await dropPending(a.id)
      await enqueue('assessments', a.id, { id: a.id }, 'delete')
    }
    await db.memberPii.delete(id)
    await db.members.delete(id)
    await dropPending(id)
    await enqueue('community_members', id, { id }, 'delete')
  })
}

export async function seedWards(wards: Ward[]): Promise<void> {
  await db.wards.bulkPut(wards)
}

export function listWards(): Promise<Ward[]> {
  return db.wards.toArray()
}

/** Convenience re-export so callers can derive age consistently. */
export { ageFromDob }
