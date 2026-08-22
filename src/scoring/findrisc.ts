// Simplified Kenyan FINDRISC (Type 2 Diabetes risk).
//
// SOURCE: Mugume IB, et al. "Performance of a simplified FINDRISC tool in
// predicting undiagnosed diabetes in Kenya." PLoS One 2023.
// doi:10.1371/journal.pone.0276858  (national cross-sectional survey,
// n=4,027 adults 18–69, WHO STEPwise sampling).
//
// The original Finnish FINDRISC has 8 items (0–26). The Mugume study found
// three items NOT associated with undiagnosed diabetes in Kenya and dropped
// them: family history of diabetes, physical activity, and daily
// fruit/vegetable intake. This SIMPLIFIED instrument has 5 items, max 18.
//
// Referral cut-off ≥ 7: Sensitivity 68.1%, Specificity 83.7%,
// AUC 0.748 (95% CI 0.692–0.804). Do NOT substitute any other cut-off.

import type { FindriscBand, FindriscInput, FindriscResult, Sex } from './types'

/** ITEM 1 — Age. */
export function agePoints(ageYears: number): number {
  if (ageYears < 35) return 0
  if (ageYears <= 44) return 1
  if (ageYears <= 54) return 2
  if (ageYears <= 64) return 3
  return 4 // ≥ 65
}

/** ITEM 2 — BMI (kg/m²). */
export function bmiPoints(bmi: number): number {
  if (bmi < 25) return 0
  if (bmi <= 30) return 1
  return 3 // > 30
}

/** ITEM 3 — Waist circumference (cm), sex-specific. */
export function waistPoints(waistCm: number, sex: Sex): number {
  if (sex === 'male') {
    if (waistCm < 94) return 0
    if (waistCm <= 102) return 3
    return 4 // > 102
  }
  // female
  if (waistCm < 80) return 0
  if (waistCm <= 88) return 3
  return 4 // > 88
}

/** ITEM 4 — History of antihypertensive medication. */
export function antihypertensivePoints(onMeds: boolean): number {
  return onMeds ? 2 : 0
}

/** ITEM 5 — History of high blood glucose (ever told by a clinician). */
export function highGlucosePoints(history: boolean): number {
  return history ? 5 : 0
}

/** Map a 0–18 FINDRISC score to its risk band. */
export function findriscBand(score: number): FindriscBand {
  if (score < 7) return 'low' // est. 1 in 25 develop T2DM in 10y
  if (score <= 11) return 'slightly_elevated' // 1 in 6
  if (score <= 14) return 'moderate' // 1 in 3
  return 'high' // 15–18 → 1 in 2 (note: original "very high ≥20" band cannot occur, max is 18)
}

/** Compute BMI from weight (kg) and height (cm), rounded to 1 d.p. */
export function bmiFromMeasurements(weightKg: number, heightCm: number): number {
  const m = heightCm / 100
  return Math.round((weightKg / (m * m)) * 10) / 10
}

/** Full simplified Kenyan FINDRISC score (0–18) with band and referral flag. */
export function scoreFindrisc(input: FindriscInput): FindriscResult {
  const score =
    agePoints(input.ageYears) +
    bmiPoints(input.bmi) +
    waistPoints(input.waistCm, input.sex) +
    antihypertensivePoints(input.onAntihypertensives) +
    highGlucosePoints(input.historyHighGlucose)

  return {
    score,
    band: findriscBand(score),
    referForGlucoseTest: score >= 7,
  }
}
