// DHIS2 / KHIS aggregate reporting. We push ONLY de-identified COUNTS per ward
// per period — never a per-person row, never a study_id, never PII. The client
// computes the ward counts (below) and posts them to the serverless proxy
// (api/dhis2/push.ts), which holds the DHIS2 credentials + the ward→orgUnit /
// metric→dataElement UID mapping and forwards to DHIS2's dataValueSets API.
//
// This is the privacy-safe boundary: the cascade funnel that drives the
// supervisor dashboard is exactly what a county health office needs for routine
// NCD reporting, and counts carry no re-identification risk.

import { db } from './db'
import { supabase } from './supabase'
import { cascadeCounts } from './careCascade'
import { latestAssessment } from './longitudinal'
import type { Assessment, CommunityMember, DangerSignCheck } from './types'

export type Dhis2Metric =
  | 'screened'
  | 'high_risk'
  | 'referred'
  | 'linked'
  | 'treated'
  | 'controlled'
  | 'danger_urgent'
  | 'danger_24h'
  | 'danger_reached_care'

export interface WardCount {
  ward_id: string
  ward_name: string
  screened: number
  high_risk: number
  referred: number
  linked: number
  treated: number
  controlled: number
  /** Danger-sign checks in the period that gave an urgent referral. */
  danger_urgent: number
  /** Danger-sign checks in the period that gave a referral within 24 h. */
  danger_24h: number
  /** Of those referrals, how many the CHP confirmed reached care. */
  danger_reached_care: number
}

export interface WardCountsPayload {
  /** DHIS2 period, monthly: YYYYMM. */
  period: string
  /** De-identified aggregate counts, one row per ward. */
  wards: WardCount[]
}

/** DHIS2 monthly period (YYYYMM) for a date — defaults to now. */
export function currentPeriod(now: Date = new Date()): string {
  const y = now.getUTCFullYear()
  const m = String(now.getUTCMonth() + 1).padStart(2, '0')
  return `${y}${m}`
}

/** YYYYMM of an ISO timestamp (UTC), to match currentPeriod(). */
const periodOf = (iso: string) => iso.slice(0, 4) + iso.slice(5, 7)

/**
 * Aggregate the cohort into de-identified per-ward cascade counts. A cumulative
 * current-state snapshot (latest visit per member drives high_risk; the cascade
 * funnel is monotonic). Danger-sign referrals feed the funnel; the danger_*
 * metrics count checks made IN the period. Members with no ward are grouped
 * under ward_id ''. Pure and testable — no DB, no PII.
 */
export function buildWardCounts(
  members: CommunityMember[],
  assessments: Assessment[],
  wardNames: Map<string, string>,
  period: string,
  dangerChecks: DangerSignCheck[] = [],
): WardCountsPayload {
  const wardOf = new Map(members.map((m) => [m.id, m.ward_id ?? '']))

  const byMember = new Map<string, { history: Assessment[]; danger: DangerSignCheck[] }>()
  const entry = (id: string) => {
    let e = byMember.get(id)
    if (!e) byMember.set(id, (e = { history: [], danger: [] }))
    return e
  }
  for (const a of assessments) entry(a.member_id).history.push(a)
  for (const d of dangerChecks) entry(d.member_id).danger.push(d)

  const byWard = new Map<string, { histories: Assessment[][]; danger: DangerSignCheck[][] }>()
  for (const [memberId, e] of byMember) {
    const ward = wardOf.get(memberId) ?? ''
    const w = byWard.get(ward) ?? { histories: [], danger: [] }
    w.histories.push(e.history)
    w.danger.push(e.danger)
    byWard.set(ward, w)
  }

  const wards: WardCount[] = []
  for (const [ward, { histories, danger }] of byWard) {
    const c = cascadeCounts(histories, danger)
    const inPeriod = danger.flat().filter((d) => periodOf(d.check_date) === period)
    const high_risk = histories.filter(
      (h) => latestAssessment(h)?.combined_risk_level === 'high',
    ).length
    wards.push({
      ward_id: ward,
      ward_name: wardNames.get(ward) ?? '—',
      screened: c.screened,
      high_risk,
      referred: c.referred,
      linked: c.linked,
      treated: c.treated,
      controlled: c.controlled,
      danger_urgent: inPeriod.filter((d) => d.level === 'URGENT_REFERRAL').length,
      danger_24h: inPeriod.filter((d) => d.level === 'REFER_24H').length,
      danger_reached_care: inPeriod.filter((d) => d.referral_outcome === 'reached_care').length,
    })
  }
  // Stable order: largest cohort first.
  wards.sort((a, b) => b.screened - a.screened)
  return { period, wards }
}

/** Build the ward-count payload from the local store. */
export async function buildWardCountsFromDb(period = currentPeriod()): Promise<WardCountsPayload> {
  const [members, assessments, wards, dangerChecks] = await Promise.all([
    db.members.toArray(),
    db.assessments.toArray(),
    db.wards.toArray(),
    db.dangerChecks.toArray(),
  ])
  const wardNames = new Map(wards.map((w) => [w.id, w.name]))
  return buildWardCounts(members, assessments, wardNames, period, dangerChecks)
}

export type Dhis2PushResult =
  | { ok: true; summary: unknown }
  | { ok: false; reason: 'offline' | 'not_configured' | 'unauthorized' | 'empty' | 'error'; message?: string }

/**
 * Push the current cohort's aggregate ward counts to DHIS2 via the serverless
 * proxy. Sends de-identified counts only; the proxy holds DHIS2 credentials and
 * the UID mapping. Returns a typed result (never throws).
 */
export async function pushToDhis2(period = currentPeriod()): Promise<Dhis2PushResult> {
  const payload = await buildWardCountsFromDb(period)
  if (payload.wards.length === 0) return { ok: false, reason: 'empty' }
  if (typeof navigator !== 'undefined' && !navigator.onLine) return { ok: false, reason: 'offline' }

  const token = supabase ? (await supabase.auth.getSession()).data.session?.access_token : null
  if (!token) return { ok: false, reason: 'unauthorized' }

  let resp: Response
  try {
    resp = await fetch('/api/dhis2/push', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    })
  } catch (e) {
    return { ok: false, reason: 'error', message: e instanceof Error ? e.message : String(e) }
  }
  if (resp.status === 503) return { ok: false, reason: 'not_configured' }
  if (resp.status === 401) return { ok: false, reason: 'unauthorized' }
  if (!resp.ok) return { ok: false, reason: 'error', message: `HTTP ${resp.status}` }
  const data = (await resp.json().catch(() => ({}))) as { summary?: unknown }
  return { ok: true, summary: data.summary }
}
