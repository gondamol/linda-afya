// Per-condition risk on one shared 5-band scale, so a single screening shows a
// SEPARATE, graded risk level for Diabetes, Blood pressure (HTN), and CVD —
// rather than collapsing everything into one verdict. The "borderline" band is
// the point of this: someone can be not-yet-high but clearly not low, and that
// nuance drives maintain / improve / reverse guidance.
//
// This is a pure presentation mapping over the existing validated instruments
// (FINDRISC, ACC/AHA BP triage, WHO/ISH CVD chart). It does NOT change any
// cut-off or the combined referral logic, which remains the safety floor.

import type { CvdResult, FindriscResult } from './types'
import type { HtnResult } from './htn'

/** Shared severity scale across all conditions (ascending). */
export type RiskBand = 'low' | 'borderline' | 'raised' | 'high' | 'very_high'

export const RISK_BAND_RANK: Record<RiskBand, number> = {
  low: 0,
  borderline: 1,
  raised: 2,
  high: 3,
  very_high: 4,
}

export type ConditionKey = 'diabetes' | 'bp' | 'cvd'

export interface ConditionRisk {
  condition: ConditionKey
  band: RiskBand
}

/** FINDRISC band → shared scale. The instrument tops out at "high". */
export function diabetesBand(r: FindriscResult): RiskBand {
  switch (r.band) {
    case 'low':
      return 'low'
    case 'slightly_elevated':
      return 'borderline'
    case 'moderate':
      return 'raised'
    case 'high':
      return 'high'
  }
}

/** ACC/AHA BP category → shared scale. */
export function bpBand(htn: HtnResult): RiskBand {
  switch (htn.category) {
    case 'normal':
      return 'low'
    case 'elevated':
      return 'borderline'
    case 'stage1':
      return 'raised'
    case 'stage2':
      return 'high'
    case 'crisis':
      return 'very_high'
  }
}

/** WHO/ISH CVD chart colour → shared scale. */
export function cvdBand(r: CvdResult): RiskBand {
  switch (r.colour) {
    case 'green':
      return 'low'
    case 'yellow':
      return 'borderline'
    case 'orange':
      return 'raised'
    case 'red':
      return 'high'
    case 'deepred':
      return 'very_high'
  }
}

/**
 * The three per-condition risks for one screening. BP is included only when a
 * BP device produced an HTN triage result (htn provided).
 */
export function perConditionRisks(
  findrisc: FindriscResult,
  cvd: CvdResult,
  htn?: HtnResult,
): ConditionRisk[] {
  const out: ConditionRisk[] = [{ condition: 'diabetes', band: diabetesBand(findrisc) }]
  if (htn) out.push({ condition: 'bp', band: bpBand(htn) })
  out.push({ condition: 'cvd', band: cvdBand(cvd) })
  return out
}

/** The recommended action mode for a band — drives the guidance framing. */
export type ActionMode = 'maintain' | 'improve' | 'seek_care'

export function actionMode(band: RiskBand): ActionMode {
  if (band === 'low') return 'maintain'
  if (band === 'borderline' || band === 'raised') return 'improve'
  return 'seek_care' // high / very_high
}
