// Hypertension triage (optional) — used only when the CHP has a BP device.
// Categories per ACC/AHA 2017 thresholds. Note this is independent of the
// WHO CVD chart, which needs only systolic BP.

import type { HtnCategory } from './types.js'

export interface HtnResult {
  category: HtnCategory
  /** Crisis requires same-day emergency referral regardless of other scores. */
  isCrisis: boolean
}

/**
 * Categorise blood pressure.
 * Crisis is checked first because it overrides every other category.
 */
export function triageBp(sbp: number, dbp: number): HtnResult {
  // Hypertensive crisis: SBP > 180 OR DBP > 120
  if (sbp > 180 || dbp > 120) return { category: 'crisis', isCrisis: true }
  // Stage 2: SBP ≥ 140 OR DBP ≥ 90
  if (sbp >= 140 || dbp >= 90) return { category: 'stage2', isCrisis: false }
  // Stage 1: SBP 130–139 OR DBP 80–89
  if (sbp >= 130 || dbp >= 80) return { category: 'stage1', isCrisis: false }
  // Elevated: SBP 120–129 AND DBP < 80
  if (sbp >= 120 && dbp < 80) return { category: 'elevated', isCrisis: false }
  // Normal: SBP < 120 AND DBP < 80
  return { category: 'normal', isCrisis: false }
}
