// Combined referral logic — fuses the FINDRISC (T2DM), WHO/ISH CVD, and
// (when a BP device is used) hypertension results into one traffic-light
// decision for the CHP.
//
// Score-based rules:
//   FINDRISC ≥ 7 AND CVD ≥ ORANGE (≥20%)  → HIGH      (refer same day)
//   FINDRISC ≥ 7 OR  CVD ≥ YELLOW (≥10%)   → ELEVATED  (refer this week)
//   FINDRISC < 7 AND CVD = GREEN (<10%)     → LOW       (reassess in 12m)
//
// Blood-pressure escalation (independent of the longer-term scores, because a
// young person can have a raised BP yet a GREEN 10-year CVD chart cell):
//   Hypertensive crisis (>180/>120)        → HIGH      (same-day emergency)
//   Stage 2 HTN (≥140/90)                  → ELEVATED  (refer to confirm/manage)
//   Stage 1 / Elevated / Normal            → no escalation by itself
//
// The Stage 2 threshold (≥140/90) follows the WHO HEARTS/PEN and Kenya MoH
// definition of hypertension warranting clinical follow-up. The final level is
// the most severe of the score-based and BP-based levels, so a raised BP can
// never be masked by a low FINDRISC/CVD score.

import { CVD_RANK } from './cvd'
import type { CombinedRiskLevel, CvdResult, FindriscResult } from './types'
import type { HtnResult } from './htn'

export interface CombinedResult {
  level: CombinedRiskLevel
  /** Which inputs pushed the level up — used for explainable CHP advice. */
  drivers: {
    diabetes: boolean // FINDRISC ≥ 7
    cvd: boolean // CVD ≥ yellow
    bloodPressure: boolean // Stage 2 HTN or crisis raised the level
  }
}

const ORDER: Record<CombinedRiskLevel, number> = { low: 0, elevated: 1, high: 2 }

function scoreLevel(findrisc: FindriscResult, cvd: CvdResult): CombinedRiskLevel {
  const dmElevated = findrisc.referForGlucoseTest // score ≥ 7
  const cvdAtLeastOrange = CVD_RANK[cvd.colour] >= CVD_RANK.orange
  const cvdAtLeastYellow = CVD_RANK[cvd.colour] >= CVD_RANK.yellow
  if (dmElevated && cvdAtLeastOrange) return 'high'
  if (dmElevated || cvdAtLeastYellow) return 'elevated'
  return 'low'
}

function bpLevel(htn?: HtnResult): CombinedRiskLevel {
  if (!htn) return 'low'
  if (htn.category === 'crisis') return 'high'
  if (htn.category === 'stage2') return 'elevated'
  return 'low' // normal / elevated / stage1 do not by themselves trigger referral
}

export function combineRisk(
  findrisc: FindriscResult,
  cvd: CvdResult,
  htn?: HtnResult,
): CombinedResult {
  const sLevel = scoreLevel(findrisc, cvd)
  const bLevel = bpLevel(htn)
  const level: CombinedRiskLevel = ORDER[sLevel] >= ORDER[bLevel] ? sLevel : bLevel

  return {
    level,
    drivers: {
      diabetes: findrisc.referForGlucoseTest,
      cvd: CVD_RANK[cvd.colour] >= CVD_RANK.yellow,
      bloodPressure: ORDER[bLevel] > 0,
    },
  }
}
