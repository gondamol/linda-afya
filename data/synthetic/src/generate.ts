// Synthetic Linda Afya population: wards, CHPs, members, repeat screening
// visits, referrals, linkage to care, BP and glucose over time, danger-sign
// checks and drop-out. Rows have the same columns as the Supabase tables, plus
// `updated_at` (when the row reached the server), which the analytics pipeline
// uses for incremental loads.
//
// Risk levels and referral levels are computed by the app's own scoring code
// (src/scoring), so synthetic referrals follow exactly the rules the app uses.
// Nothing here is real: no real person, CHP, phone number or place.

import { scoreCvd } from '../../../src/scoring/cvd'
import { combineRisk } from '../../../src/scoring/combined'
import { scoreFindrisc } from '../../../src/scoring/findrisc'
import { triageBp } from '../../../src/scoring/htn'
import { evaluateDangerSigns, MGDL_PER_MMOL, RULES_VERSION } from '../../../src/scoring/dangerSigns'
import { DANGER_SIGNS, type DangerSignId, type PregnancyStatus } from '../../../src/scoring/dangerSignTypes'
import { FOLLOWUP_MONTHS } from '../../../src/db/longitudinal'
import { INSTRUMENT_VERSION, type Assessment, type CommunityMember, type DangerSignCheck, type User, type Ward } from '../../../src/db/types'
import type { Outcomes } from '../../../src/db/outcomes'
import type { RiskFactors } from '../../../src/db/riskFactors'
import { applyMessiness, type PlantedIssue } from './messiness'
import { BP_VISIT_NOISE_SD, GLUCOSE_SHAPE, PROGRAMME } from './params'
import { samplePerson, type Person } from './population'
import { Rng } from './rng'

export const GENERATOR_VERSION = 'synthetic-2026.12'

export interface SynthConfig {
  seed: number
  members: number
  wards: number
  chpsPerWard: number
  /** Length of the follow-up period, 12–24 months. */
  months: number
  /** Study start, ISO date (UTC). */
  start: string
  /** Plant data-quality problems (see messiness.ts). */
  messiness: boolean
  /** Also emit member_pii with obviously fake names and phones. That table
   *  never syncs in the real app, so it is not part of an export. */
  includePii: boolean
}

export const DEFAULT_CONFIG: SynthConfig = {
  seed: 20261205,
  members: 3000,
  wards: 8,
  chpsPerWard: 3,
  months: 18,
  start: '2025-01-01',
  messiness: true,
  includePii: false,
}

export type Synced<T> = T & { updated_at: string }
export type SynthUser = Omit<User, 'pin_hash'>

export interface SynthDataset {
  wards: Synced<Ward>[]
  users: Synced<SynthUser>[]
  community_members: Synced<CommunityMember>[]
  assessments: Synced<Assessment>[]
  danger_sign_checks: Synced<DangerSignCheck>[]
  member_pii?: { member_id: string; name: string; phone: string }[]
  /** Every planted problem, so pipeline tests can check what they catch. */
  issues: PlantedIssue[]
  manifest: {
    generator_version: string
    config: SynthConfig
    exported_at: string
    counts: Record<string, number>
    issues_by_kind: Record<string, number>
    /** Rows created before export but not yet on the server (late sync). */
    not_yet_synced: number
  }
}

const DAY = 86_400_000
const MONTH_DAYS = 30.44
const iso = (ms: number) => new Date(ms).toISOString()
const pad = (n: number, w: number) => String(n).padStart(w, '0')

/** Add whole months in UTC (the app's helper uses local time; the generator
 *  must not depend on the machine's time zone). */
function addMonthsUtc(ms: number, months: number): number {
  const d = new Date(ms)
  d.setUTCMonth(d.getUTCMonth() + months)
  return d.getTime()
}

/** A visit time on the given day, between 08:00 and 17:00 East Africa Time. */
function workingHours(rng: Rng, ms: number): number {
  const day = Math.floor(ms / DAY) * DAY
  return day + Math.round(rng.uniform(5, 14) * 3_600_000)
}

/** Time from creation to arrival on the server (most rows within hours). */
function syncLag(rng: Rng): number {
  if (rng.chance(0.85)) return rng.exponential(6 * 3_600_000)
  return rng.uniform(1, 7) * DAY
}

function compact<T extends object>(o: T): T | undefined {
  const entries = Object.entries(o).filter(([, v]) => v !== undefined)
  return entries.length ? (Object.fromEntries(entries) as T) : undefined
}

interface Ctx {
  rng: Rng
  startMs: number
  endMs: number
  wards: Synced<Ward>[]
  chpsByWard: Map<string, Synced<SynthUser>[]>
}

interface MemberOutput {
  member: Synced<CommunityMember>
  assessments: Synced<Assessment>[]
  checks: Synced<DangerSignCheck>[]
  person: Person
}

function simulateMember(ctx: Ctx, index: number): MemberOutput {
  const { rng } = ctx
  const p = samplePerson(rng)
  const ward = rng.pick(ctx.wards)
  const chp = rng.pick(ctx.chpsByWard.get(ward.id)!)

  const enrolMs = workingHours(rng, ctx.startMs + rng.uniform(0, PROGRAMME.enrolmentMonths * MONTH_DAYS) * DAY)
  const dobMs = enrolMs - (p.age * 365.25 + rng.uniform(0, 364)) * DAY
  const memberId = rng.uuid()
  const member: Synced<CommunityMember> = {
    id: memberId,
    study_id: `SYN-${pad(index + 1, 6)}`,
    chp_id: chp.id,
    dob: iso(dobMs).slice(0, 10),
    sex: p.sex,
    ward_id: ward.id,
    gps_lat: null,
    gps_lng: null,
    consent_at: iso(enrolMs),
    created_at: iso(enrolMs),
    updated_at: iso(enrolMs + syncLag(rng)),
  }

  // Care state.
  const ifgHistory = p.glycaemia === 'ifg' && rng.chance(0.2) // told of "high sugar" before (assumption)
  let dmKnown = p.diabetesKnown
  let htnKnown = p.onBpMeds
  let onBpMeds = p.onBpMeds
  let onDmMeds = dmKnown && rng.chance(PROGRAMME.startDiabetesMeds)
  const goodAdherence = rng.chance(PROGRAMME.goodAdherence)
  // People already on medicine are treated as linked before the study; their
  // baseline BP already reflects treatment, so no further effect is applied.
  let linkedMs: number | null = onBpMeds || onDmMeds ? enrolMs - 365 * DAY : null
  let bpMedsStartMs: number | null = null
  let dmMedsStartMs: number | null = null
  let referredMs: number | null = null
  let plannedLinkMs: number | null = null

  const link = (atMs: number) => {
    if (linkedMs !== null) return
    linkedMs = atMs
    if (p.raisedBp) htnKnown = true
    if (p.glycaemia === 'diabetes') dmKnown = true
    if (p.raisedBp && !onBpMeds && rng.chance(PROGRAMME.startBpMeds)) {
      onBpMeds = true
      bpMedsStartMs = atMs
    }
    if (p.glycaemia === 'diabetes' && !onDmMeds && rng.chance(PROGRAMME.startDiabetesMeds)) {
      onDmMeds = true
      dmMedsStartMs = atMs
    }
  }

  const ramp = (startMs: number | null, atMs: number) =>
    startMs === null ? 0 : Math.min(1, (atMs - startMs) / (PROGRAMME.effectMonths * MONTH_DAYS * DAY)) * (goodAdherence ? 1 : 0.5)

  const assessments: Synced<Assessment>[] = []
  const checks: Synced<DangerSignCheck>[] = []
  let t = enrolMs
  let lastMs = enrolMs

  while (t < ctx.endMs) {
    if (t > enrolMs) {
      const monthsSince = (t - lastMs) / (MONTH_DAYS * DAY)
      if (rng.chance(1 - Math.pow(1 - PROGRAMME.monthlyDropout, monthsSince))) break
    }
    if (plannedLinkMs !== null && plannedLinkMs <= t) link(plannedLinkMs)

    // Usual BP and glucose now, then this visit's measurement.
    const years = (t - enrolMs) / (365.25 * DAY)
    const drift = onBpMeds ? 0 : PROGRAMME.sbpDriftPerYear * years
    const bpEff = ramp(bpMedsStartMs, t)
    const trueSbp = p.sbp + drift + PROGRAMME.bpEffect.sbp * bpEff
    const trueDbp = p.dbp + PROGRAMME.bpEffect.dbp * bpEff
    const trueGlucose = Math.max(4.0, p.glucose + PROGRAMME.glucoseEffect * ramp(dmMedsStartMs, t))
    // The baseline pair was drawn from the survey's MEASURED distribution, so
    // the first visit records it as is; later visits add visit-to-visit noise
    // (which also gives realistic regression to the mean).
    const first = t === enrolMs
    const sbp = Math.round(first ? trueSbp : rng.normal(trueSbp, BP_VISIT_NOISE_SD.sbp))
    const dbp = Math.round(Math.min(sbp - 10, first ? trueDbp : rng.normal(trueDbp, BP_VISIT_NOISE_SD.dbp)))
    const ageYears = Math.floor((t - dobMs) / (365.25 * DAY))

    const findrisc = scoreFindrisc({
      ageYears,
      bmi: p.bmi,
      waistCm: p.waist,
      sex: p.sex,
      onAntihypertensives: onBpMeds,
      historyHighGlucose: dmKnown || ifgHistory,
    })
    const cvd = scoreCvd({ hasDiabetes: dmKnown, sex: p.sex, isSmoker: p.smoker, ageYears, sbp })
    const combined = combineRisk(findrisc, cvd, triageBp(sbp, dbp))
    const referral = combined.level !== 'low'
    if (referral && referredMs === null && linkedMs === null) {
      referredMs = t
      plannedLinkMs = rng.chance(PROGRAMME.linkage)
        ? t + rng.logNormal(PROGRAMME.linkageMedianDays, PROGRAMME.linkageSdLog) * DAY
        : null
    }

    let outcomes: Outcomes | undefined
    if (rng.chance(PROGRAMME.outcomesRecorded)) {
      const linked = linkedMs !== null && linkedMs <= t
      outcomes = compact<Outcomes>({
        referralCompleted: referredMs !== null && referredMs < t ? linked : undefined,
        confirmedHypertension: htnKnown ? true : undefined,
        confirmedDiabetes: dmKnown ? true : undefined,
        onBpMeds: htnKnown ? onBpMeds : undefined,
        onDiabetesMeds: dmKnown ? onDmMeds : undefined,
        adherence: onBpMeds || onDmMeds ? (goodAdherence ? 'good' : 'poor') : undefined,
        diabetesControlled: onDmMeds ? trueGlucose < 7.0 : undefined,
      })
    }
    const riskFactors: RiskFactors | undefined = rng.chance(PROGRAMME.riskFactorsRecorded)
      ? { meetsActivity: !p.lowActivity, tobaccoType: p.smoker ? 'cigarettes' : 'none' }
      : undefined

    const nextMs = addMonthsUtc(t, FOLLOWUP_MONTHS[combined.level])
    const assessmentId = rng.uuid()
    assessments.push({
      id: assessmentId,
      member_id: memberId,
      chp_id: chp.id,
      assessment_date: iso(t),
      instrument_version: INSTRUMENT_VERSION,
      findrisc_score: findrisc.score,
      cvd_risk_colour: cvd.colour,
      sbp,
      dbp,
      has_dm: dmKnown,
      is_smoker: p.smoker,
      bmi: p.bmi,
      waist_cm: p.waist,
      age_at_assessment: ageYears,
      combined_risk_level: combined.level,
      referral_made: referral,
      referral_facility: referral ? `Facility ${ward.name.slice(-2)}` : null,
      ...(riskFactors ? { risk_factors: riskFactors } : {}),
      outcomes: outcomes ?? {},
      next_followup_at: iso(nextMs),
      created_at: iso(t),
      updated_at: iso(t + syncLag(rng)),
    })

    // Danger-sign check for people with diabetes or very high BP.
    if ((dmKnown || sbp >= 160) && rng.chance(PROGRAMME.dangerCheckIfEligible)) {
      checks.push(dangerCheck(ctx, p, { memberId, chpId: chp.id, assessmentId, t, sbp, dbp, trueGlucose, dmKnown, htnKnown }, link))
    }

    lastMs = t
    let next = workingHours(rng, nextMs + rng.exponential(PROGRAMME.meanDaysLate) * DAY)
    if (rng.chance(PROGRAMME.missedVisit)) next = addMonthsUtc(next, FOLLOWUP_MONTHS[combined.level])
    t = next
  }

  return { member, assessments, checks, person: p }
}

function dangerCheck(
  ctx: Ctx,
  p: Person,
  v: { memberId: string; chpId: string; assessmentId: string; t: number; sbp: number; dbp: number; trueGlucose: number; dmKnown: boolean; htnKnown: boolean },
  link: (atMs: number) => void,
): Synced<DangerSignCheck> {
  const { rng } = ctx
  const pregnancy: PregnancyStatus =
    p.sex === 'male' ? 'not_applicable' : p.age < 50 && rng.chance(PROGRAMME.pregnantIfWomanUnder50) ? 'pregnant' : 'not_pregnant'

  let glucoseValue: number | null = null
  let glucoseUnit: 'mmol/L' | 'mg/dL' | null = null
  if (v.dmKnown && rng.chance(PROGRAMME.glucometerAvailable)) {
    const mmol = Math.max(1.5, rng.normal(v.trueGlucose, GLUCOSE_SHAPE.readingSd))
    if (rng.chance(PROGRAMME.glucoseInMgDl)) {
      glucoseValue = Math.round(mmol * MGDL_PER_MMOL)
      glucoseUnit = 'mg/dL'
    } else {
      glucoseValue = Math.round(mmol * 10) / 10
      glucoseUnit = 'mmol/L'
    }
  }

  const signs: Partial<Record<DangerSignId, boolean>> = {}
  if (rng.chance(PROGRAMME.dangerSignPresent)) {
    const groups: (keyof typeof DANGER_SIGNS)[] = v.dmKnown ? ['hypo', 'hyper', 'foot', 'targetOrgan'] : ['targetOrgan']
    if (pregnancy === 'pregnant') groups.push('pregnancy')
    signs[rng.pick(DANGER_SIGNS[rng.pick(groups)] as readonly DangerSignId[])] = true
  }

  const result = evaluateDangerSigns({
    signs,
    glucose: glucoseValue !== null && glucoseUnit ? { value: glucoseValue, unit: glucoseUnit } : null,
    sbp: v.sbp,
    dbp: v.dbp,
    pregnancyStatus: pregnancy,
    sex: p.sex,
    knownDiabetes: v.dmKnown,
    knownHypertension: v.htnKnown,
  })

  let outcome: DangerSignCheck['referral_outcome'] = 'not_referred'
  let outcomeMs: number | null = null
  if (result.level !== 'HOME_FOLLOW_UP') {
    const pReach = result.level === 'URGENT_REFERRAL' ? PROGRAMME.reachedCareIfUrgent : PROGRAMME.reachedCareIf24h
    outcomeMs = v.t + rng.uniform(1, 7) * DAY
    if (outcomeMs > ctx.endMs) {
      outcome = 'pending'
      outcomeMs = null
    } else if (rng.chance(pReach)) {
      outcome = 'reached_care'
      link(outcomeMs)
    } else {
      outcome = 'not_reached'
    }
  }

  const id = rng.uuid()
  return {
    id,
    member_id: v.memberId,
    chp_id: v.chpId,
    assessment_id: v.assessmentId,
    check_date: iso(v.t),
    rules_version: RULES_VERSION,
    pregnancy_status: pregnancy,
    sbp: v.sbp,
    dbp: v.dbp,
    glucose_value: glucoseValue,
    glucose_unit: glucoseUnit,
    glucose_mmol:
      glucoseValue === null ? null : Math.round((glucoseUnit === 'mg/dL' ? glucoseValue / MGDL_PER_MMOL : glucoseValue) * 10) / 10,
    signs: Object.keys(signs) as DangerSignId[],
    level: result.level,
    reasons: result.reasons,
    source_ids: result.sourceIds,
    referral_facility: result.level === 'HOME_FOLLOW_UP' ? null : 'Facility (synthetic)',
    referral_outcome: outcome,
    outcome_at: outcomeMs === null ? null : iso(outcomeMs),
    created_at: iso(v.t),
    updated_at: iso(Math.max(v.t, outcomeMs ?? v.t) + syncLag(rng)),
  }
}

export function generate(partial: Partial<SynthConfig> = {}): SynthDataset {
  const config: SynthConfig = { ...DEFAULT_CONFIG, ...partial }
  if (config.months < 12 || config.months > 24) throw new Error('months must be between 12 and 24')
  const rng = new Rng(config.seed)
  const startMs = Date.parse(`${config.start}T00:00:00Z`)
  const endMs = addMonthsUtc(startMs, config.months)
  const setupMs = startMs - 30 * DAY

  const wards: Synced<Ward>[] = Array.from({ length: config.wards }, (_, i) => ({
    id: rng.uuid(),
    name: `Ward ${pad(i + 1, 2)}`,
    sub_county: `Sub-county ${String.fromCharCode(65 + Math.floor(i / 3))}`,
    county: 'Synthetic County',
    updated_at: iso(setupMs),
  }))

  const users: Synced<SynthUser>[] = []
  const chpsByWard = new Map<string, Synced<SynthUser>[]>()
  let chpNo = 0
  for (const w of wards) {
    const list: Synced<SynthUser>[] = []
    for (let j = 0; j < config.chpsPerWard; j++) {
      chpNo++
      const u: Synced<SynthUser> = {
        id: rng.uuid(),
        phone: `+254700100${pad(chpNo, 3)}`,
        role: 'chp',
        ward_id: w.id,
        name: `CHP ${pad(chpNo, 3)}`,
        created_at: iso(setupMs),
        updated_at: iso(setupMs),
      }
      list.push(u)
      users.push(u)
    }
    chpsByWard.set(w.id, list)
  }
  users.push({
    id: rng.uuid(),
    phone: '+254700200001',
    role: 'supervisor',
    ward_id: null,
    name: 'Supervisor 01',
    created_at: iso(setupMs),
    updated_at: iso(setupMs),
  })

  const ctx: Ctx = { rng, startMs, endMs, wards, chpsByWard }
  const members: Synced<CommunityMember>[] = []
  let assessments: Synced<Assessment>[] = []
  let checks: Synced<DangerSignCheck>[] = []
  for (let i = 0; i < config.members; i++) {
    const out = simulateMember(ctx, i)
    members.push(out.member)
    assessments.push(...out.assessments)
    checks.push(...out.checks)
  }

  // Messiness uses its own stream, so turning it off leaves the clean rows
  // identical.
  let issues: PlantedIssue[] = []
  if (config.messiness) {
    const m = applyMessiness(new Rng(config.seed ^ 0x9e3779b9), { assessments, checks }, endMs)
    assessments = m.assessments
    checks = m.checks
    issues = m.issues
  }

  // The export is taken at the end of the study: rows that have not reached
  // the server yet are not in it.
  const exportedAt = iso(endMs)
  const synced = <T extends { updated_at: string }>(rows: T[]) => rows.filter((r) => r.updated_at <= exportedAt)
  const before = members.length + assessments.length + checks.length
  const out = {
    community_members: synced(members),
    assessments: synced(assessments),
    danger_sign_checks: synced(checks),
  }
  const notYetSynced = before - out.community_members.length - out.assessments.length - out.danger_sign_checks.length

  const issuesByKind: Record<string, number> = {}
  for (const i of issues) issuesByKind[i.kind] = (issuesByKind[i.kind] ?? 0) + 1

  const dataset: SynthDataset = {
    wards,
    users,
    ...out,
    issues,
    manifest: {
      generator_version: GENERATOR_VERSION,
      config,
      exported_at: exportedAt,
      counts: {
        wards: wards.length,
        users: users.length,
        community_members: out.community_members.length,
        assessments: out.assessments.length,
        danger_sign_checks: out.danger_sign_checks.length,
      },
      issues_by_kind: issuesByKind,
      not_yet_synced: notYetSynced,
    },
  }
  if (config.includePii) {
    dataset.member_pii = members.map((m, i) => ({
      member_id: m.id,
      name: `Member ${pad(i + 1, 5)}`,
      phone: `+2547000${pad(i + 1, 5)}`,
    }))
  }
  return dataset
}

/** The rows that had reached the server by `asOf` (for testing incremental
 *  loads: each later snapshot is a superset of an earlier one). */
export function snapshot(ds: SynthDataset, asOf: string): SynthDataset {
  const f = <T extends { updated_at: string }>(rows: T[]) => rows.filter((r) => r.updated_at <= asOf)
  return {
    ...ds,
    wards: f(ds.wards),
    users: f(ds.users),
    community_members: f(ds.community_members),
    assessments: f(ds.assessments),
    danger_sign_checks: f(ds.danger_sign_checks),
  }
}
