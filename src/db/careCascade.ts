// The NCD care cascade — the path from screening to a controlled patient:
//   Screened → Referred → Linked (reached care) → On treatment → Controlled.
// This is the WHO HEARTS / Simple.org "detected–treated–controlled" model. It
// closes the gap between a referral made at screening and a later visit's
// treatment/outcome data: it tells us whether the person actually reached the
// facility (linkage) and whether they are now controlled.
//
// All logic is pure, dependency-free, and offline (like longitudinal.ts) so the
// same derivations drive the member view, the CHP worklists, and the supervisor
// cohort dashboard.

import type { Assessment, DangerSignCheck } from './types.js'
import { latestAssessment } from './longitudinal.js'
import { BP_CONTROL } from '../indicators/definitions.js'

/** WHO HEARTS / Simple.org BP-control threshold: controlled = BP < 140/90.
 *  Defined once in src/indicators/definitions.json (shared with analytics/). */
export const BP_CONTROL_SBP = BP_CONTROL.sbpLt
export const BP_CONTROL_DBP = BP_CONTROL.dbpLt

/**
 * Whether a single visit's MEASURED blood pressure is controlled (< 140/90).
 * Returns null when BP was not measured at that visit (no device / not taken),
 * so callers can distinguish "uncontrolled" from "unknown".
 */
export function isBpControlled(a: Assessment): boolean | null {
  if (a.sbp == null || a.dbp == null) return null
  return a.sbp < BP_CONTROL_SBP && a.dbp < BP_CONTROL_DBP
}

/** True if the latest visit records the person on any NCD medication. */
function onTreatmentNow(latest: Assessment | undefined): boolean {
  return !!(latest?.outcomes?.onBpMeds || latest?.outcomes?.onDiabetesMeds)
}

/**
 * True if the person is controlled per the latest visit:
 *  - on BP meds AND latest measured BP < 140/90, OR
 *  - on diabetes meds AND clinician-reported diabetes control.
 * A person on both must be controlled on every condition they're treated for.
 */
function controlledNow(latest: Assessment | undefined): boolean {
  if (!latest) return false
  const o = latest.outcomes
  if (!o) return false
  const conditions: boolean[] = []
  if (o.onBpMeds) conditions.push(isBpControlled(latest) === true)
  if (o.onDiabetesMeds) conditions.push(o.diabetesControlled === true)
  return conditions.length > 0 && conditions.every(Boolean)
}

export type CareStage = 'screened' | 'referred' | 'linked' | 'treated' | 'controlled'

const STAGE_RANK: Record<CareStage, number> = {
  screened: 0,
  referred: 1,
  linked: 2,
  treated: 3,
  controlled: 4,
}

/**
 * The highest cascade stage a person's history reaches.
 *  - referred:   any visit made a referral
 *  - linked:     reached care — an explicit referralCompleted flag, OR ever on
 *                treatment, OR a clinician-confirmed diagnosis (all imply the
 *                person was seen by a facility)
 *  - treated:    the LATEST visit records current NCD medication
 *  - controlled: the latest visit is controlled on every treated condition
 * Stages are monotonic: a higher stage implies all lower ones.
 */
export function careStage(history: Assessment[], dangerChecks: DangerSignCheck[] = []): CareStage {
  if (history.length === 0 && dangerChecks.length === 0) return 'screened'
  const latest = latestAssessment(history)

  if (controlledNow(latest)) return 'controlled'
  if (onTreatmentNow(latest)) return 'treated'

  const linked = history.some((a) => {
    const o = a.outcomes
    return !!(
      o?.referralCompleted ||
      o?.onBpMeds ||
      o?.onDiabetesMeds ||
      o?.confirmedHypertension ||
      o?.confirmedDiabetes
    )
  })
  // A danger-sign referral the CHP confirmed the person reached.
  if (linked || dangerChecks.some((c) => c.referral_outcome === 'reached_care')) return 'linked'

  if (history.some((a) => a.referral_made)) return 'referred'
  if (dangerChecks.some((c) => c.level !== 'HOME_FOLLOW_UP')) return 'referred'
  return 'screened'
}

/**
 * The person was referred but has not yet reached care — the CHP's "confirm
 * they got to the clinic" worklist.
 */
export function needsLinkage(history: Assessment[], dangerChecks: DangerSignCheck[] = []): boolean {
  return careStage(history, dangerChecks) === 'referred'
}

/**
 * On treatment but NOT controlled — the CHP's "needs review" worklist.
 *  - on BP meds AND latest measured BP ≥ 140/90 (only when BP was measured), or
 *  - on diabetes meds AND clinician reported NOT controlled.
 * Unknown control (e.g. BP not measured) does not flag, to avoid false alarms.
 */
export function isUncontrolledOnTreatment(history: Assessment[]): boolean {
  const latest = latestAssessment(history)
  if (!latest) return false
  const o = latest.outcomes
  if (!o) return false
  if (o.onBpMeds && isBpControlled(latest) === false) return true
  if (o.onDiabetesMeds && o.diabetesControlled === false) return true
  return false
}

export interface CascadeCounts {
  /** People with at least one screening (the whole cohort). */
  screened: number
  /** Reached at least the referred stage. */
  referred: number
  /** Reached at least the linked stage. */
  linked: number
  /** Reached at least the treated stage. */
  treated: number
  /** Reached the controlled stage. */
  controlled: number
  /** Share controlled among people on BP meds with a measured latest BP; null
   *  when no such denominator exists. */
  bpControlRate: number | null
}

/**
 * Care-cascade funnel counts across a set of per-person histories. Counts are
 * monotonic (each stage ≥ the next) because they count everyone who reached
 * *at least* that stage. `dangerChecks[i]`, if given, holds person i's
 * danger-sign checks: a referral from one counts as referred, and a confirmed
 * "reached care" as linked. A person with only danger checks counts as screened.
 */
export function cascadeCounts(histories: Assessment[][], dangerChecks: DangerSignCheck[][] = []): CascadeCounts {
  const counts: CascadeCounts = {
    screened: 0,
    referred: 0,
    linked: 0,
    treated: 0,
    controlled: 0,
    bpControlRate: null,
  }
  let bpDenom = 0
  let bpControlled = 0

  for (const [i, h] of histories.entries()) {
    const d = dangerChecks[i] ?? []
    if (h.length === 0 && d.length === 0) continue
    counts.screened++
    const rank = STAGE_RANK[careStage(h, d)]
    if (rank >= STAGE_RANK.referred) counts.referred++
    if (rank >= STAGE_RANK.linked) counts.linked++
    if (rank >= STAGE_RANK.treated) counts.treated++
    if (rank >= STAGE_RANK.controlled) counts.controlled++

    const latest = latestAssessment(h)
    if (latest?.outcomes?.onBpMeds) {
      const bp = isBpControlled(latest)
      if (bp !== null) {
        bpDenom++
        if (bp) bpControlled++
      }
    }
  }

  if (bpDenom > 0) counts.bpControlRate = bpControlled / bpDenom
  return counts
}
