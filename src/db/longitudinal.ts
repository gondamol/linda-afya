// Pure longitudinal derivations over a person's assessment history: follow-up
// scheduling, risk trajectories, risk-level transitions, and remission. Kept
// dependency-free and fully offline so the same logic drives the member view,
// the CHP dashboard, and the supervisor cohort dashboard.

import type { Assessment } from './types.js'
import { isRemissionFlagged } from './outcomes.js'
import type { CombinedRiskLevel } from '../scoring/types.js'

/** Default re-screen cadence (months) by overall risk level. WHO PEN/HEARTS-
 *  aligned; the CHP can override the next-visit date per visit. */
export const FOLLOWUP_MONTHS: Record<CombinedRiskLevel, number> = {
  low: 12,
  elevated: 3,
  high: 1,
}

const DAY_MS = 86_400_000
/** A visit is "due soon" when its follow-up falls within this many days. */
export const DUE_SOON_DAYS = 14

/** Add whole months to an ISO timestamp, returning a new ISO string. */
export function addMonthsIso(iso: string, months: number): string {
  const d = new Date(iso)
  d.setMonth(d.getMonth() + months)
  return d.toISOString()
}

/** The default next-follow-up date for a visit, from its risk level and date. */
export function computeNextFollowup(level: CombinedRiskLevel, fromIso: string): string {
  return addMonthsIso(fromIso, FOLLOWUP_MONTHS[level])
}

export type FollowupStatus = 'overdue' | 'due_soon' | 'scheduled' | 'none'

/** Classify a follow-up date relative to now. */
export function followupStatus(
  nextIso: string | null | undefined,
  now: Date = new Date(),
): FollowupStatus {
  if (!nextIso) return 'none'
  const diff = new Date(nextIso).getTime() - now.getTime()
  if (diff <= 0) return 'overdue'
  if (diff <= DUE_SOON_DAYS * DAY_MS) return 'due_soon'
  return 'scheduled'
}

/** Whole days from now until the given date (negative = overdue). */
export function daysUntil(nextIso: string, now: Date = new Date()): number {
  return Math.round((new Date(nextIso).getTime() - now.getTime()) / DAY_MS)
}

/** The most recent assessment in a history (by interview date). */
export function latestAssessment(assessments: Assessment[]): Assessment | undefined {
  if (assessments.length === 0) return undefined
  return assessments.reduce((a, b) => (b.assessment_date > a.assessment_date ? b : a))
}

/**
 * When the person is next due. Uses the CHP's explicit next-visit date if set,
 * otherwise derives it from the latest visit's risk level and date.
 */
export function memberNextFollowup(assessments: Assessment[]): string | null {
  const latest = latestAssessment(assessments)
  if (!latest) return null
  return (
    latest.next_followup_at ??
    computeNextFollowup(latest.combined_risk_level, latest.assessment_date)
  )
}

export interface TrajectoryPoint {
  date: string
  findrisc: number
  bmi: number
  sbp: number | null
  waist: number
  level: CombinedRiskLevel
}

/** History as an oldest→newest series for trend display. */
export function buildTrajectory(assessments: Assessment[]): TrajectoryPoint[] {
  return [...assessments]
    .sort((a, b) => a.assessment_date.localeCompare(b.assessment_date))
    .map((a) => ({
      date: a.assessment_date,
      findrisc: a.findrisc_score,
      bmi: a.bmi,
      sbp: a.sbp,
      waist: a.waist_cm,
      level: a.combined_risk_level,
    }))
}

const RANK: Record<CombinedRiskLevel, number> = { low: 0, elevated: 1, high: 2 }

export type RiskTrend = 'improved' | 'worsened' | 'stable' | 'single'

/**
 * Direction of travel across the whole history (first vs latest visit).
 * `single` when there is only one visit (no trajectory yet).
 */
export function riskTrend(assessments: Assessment[]): RiskTrend {
  if (assessments.length < 2) return 'single'
  const asc = [...assessments].sort((a, b) => a.assessment_date.localeCompare(b.assessment_date))
  const first = RANK[asc[0].combined_risk_level]
  const last = RANK[asc[asc.length - 1].combined_risk_level]
  if (last < first) return 'improved'
  if (last > first) return 'worsened'
  return 'stable'
}

/**
 * Whether the person is in remission. Per the agreed rule, this counts ONLY an
 * explicit clinician/CHP remission flag on the latest visit (conservative and
 * research-defensible) — not a derived risk-score drop.
 */
export function isInRemission(assessments: Assessment[]): boolean {
  return isRemissionFlagged(latestAssessment(assessments)?.outcomes)
}
