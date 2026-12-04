// Data access for danger-sign checks. Same pattern as repo.ts: every write goes
// to the local store and the sync outbox in one Dexie transaction, so a check
// recorded offline is never lost. Records are de-identified (member id only).

import { db } from './db'
import { newId, nowIso } from './ids'
import { dropPending, enqueue } from './sync'
import type { DangerSignCheck, ReferralOutcome } from './types'
import {
  RULES_VERSION,
  evaluateDangerSigns,
  toMmolPerL,
} from '../scoring/dangerSigns'
import type { DangerSignId, DangerSignInput } from '../scoring/dangerSignTypes'

export interface NewDangerCheckInput {
  member_id: string
  chp_id: string
  assessment_id?: string | null
  input: DangerSignInput
  referral_facility?: string | null
  /** Interview time; defaults to now. */
  check_date?: string
}

/** Evaluate the rules and persist the check. The level is ALWAYS computed here
 *  from the rules; callers cannot pass one in. */
export async function saveDangerCheck(params: NewDangerCheckInput): Promise<DangerSignCheck> {
  const result = evaluateDangerSigns(params.input)
  const raw = params.input.glucose ?? null
  const g = raw && Number.isFinite(raw.value) ? raw : null
  const id = newId()
  const signs = (Object.entries(params.input.signs) as [DangerSignId, boolean | undefined][])
    .filter(([, present]) => present === true)
    .map(([sign]) => sign)
  const check: DangerSignCheck = {
    id,
    member_id: params.member_id,
    chp_id: params.chp_id,
    assessment_id: params.assessment_id ?? null,
    check_date: params.check_date ?? nowIso(),
    rules_version: RULES_VERSION,
    pregnancy_status: params.input.pregnancyStatus ?? 'unknown',
    sbp: params.input.sbp ?? null,
    dbp: params.input.dbp ?? null,
    glucose_value: g ? g.value : null,
    glucose_unit: g ? g.unit : null,
    glucose_mmol: g ? Math.round(toMmolPerL(g) * 10) / 10 : null,
    signs,
    level: result.level,
    reasons: result.reasons,
    source_ids: result.sourceIds,
    referral_facility: params.referral_facility ?? null,
    referral_outcome: result.level === 'HOME_FOLLOW_UP' ? 'not_referred' : 'pending',
    outcome_at: null,
    created_at: nowIso(),
  }
  await db.transaction('rw', db.dangerChecks, db.syncQueue, async () => {
    await db.dangerChecks.add(check)
    await enqueue('danger_sign_checks', id, check)
  })
  return check
}

/** Record whether a referred person reached care (the cascade's "linked"). */
export async function setReferralOutcome(id: string, outcome: ReferralOutcome): Promise<void> {
  await db.transaction('rw', db.dangerChecks, db.syncQueue, async () => {
    const c = await db.dangerChecks.get(id)
    if (!c) return
    const updated: DangerSignCheck = { ...c, referral_outcome: outcome, outcome_at: nowIso() }
    await db.dangerChecks.put(updated)
    await enqueue('danger_sign_checks', id, updated)
  })
}

export function listDangerChecksByMember(memberId: string): Promise<DangerSignCheck[]> {
  return db.dangerChecks.where('member_id').equals(memberId).reverse().sortBy('check_date')
}

export function getDangerCheck(id: string): Promise<DangerSignCheck | undefined> {
  return db.dangerChecks.get(id)
}

/** Referrals from danger-sign checks that still need the CHP to confirm the
 *  person reached care, most severe and oldest first. */
export async function pendingDangerReferrals(chpId: string): Promise<DangerSignCheck[]> {
  const rows = await db.dangerChecks.where('chp_id').equals(chpId).toArray()
  return rows
    .filter((c) => c.level !== 'HOME_FOLLOW_UP' && c.referral_outcome === 'pending')
    .sort(
      (a, b) =>
        (a.level === 'URGENT_REFERRAL' ? 0 : 1) - (b.level === 'URGENT_REFERRAL' ? 0 : 1) ||
        a.check_date.localeCompare(b.check_date),
    )
}

/** Delete every danger-sign check for a member (used when the member is deleted). */
export async function deleteDangerChecksForMember(memberId: string): Promise<void> {
  const checks = await db.dangerChecks.where('member_id').equals(memberId).toArray()
  for (const c of checks) {
    await db.dangerChecks.delete(c.id)
    await dropPending(c.id)
    await enqueue('danger_sign_checks', c.id, { id: c.id }, 'delete')
  }
}
