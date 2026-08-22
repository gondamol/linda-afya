// Shared types for the risk-scoring engine.
// All scoring lives in pure, side-effect-free functions so it can be
// exhaustively unit-tested and reused on the result screen and in exports.

export type Sex = 'male' | 'female'

/** FINDRISC risk band (simplified Kenyan instrument, max score 18). */
export type FindriscBand =
  | 'low'
  | 'slightly_elevated'
  | 'moderate'
  | 'high'

/** WHO/ISH CVD risk-chart colour, in ascending severity. */
export type CvdColour = 'green' | 'yellow' | 'orange' | 'red' | 'deepred'

/** Combined referral level derived from both instruments. */
export type CombinedRiskLevel = 'low' | 'elevated' | 'high'

/** ACC/AHA blood-pressure category (optional HTN triage). */
export type HtnCategory =
  | 'normal'
  | 'elevated'
  | 'stage1'
  | 'stage2'
  | 'crisis'

export interface FindriscInput {
  ageYears: number
  /** Body-mass index in kg/m². Use bmiFromMeasurements() to derive it. */
  bmi: number
  /** Waist circumference in centimetres. */
  waistCm: number
  sex: Sex
  /** Currently or previously on antihypertensive medication. */
  onAntihypertensives: boolean
  /** Ever told by a clinician they had high blood glucose. */
  historyHighGlucose: boolean
}

export interface FindriscResult {
  score: number
  band: FindriscBand
  /** True when score ≥ 7 — the Kenyan referral cut-off. */
  referForGlucoseTest: boolean
}

export interface CvdInput {
  hasDiabetes: boolean
  sex: Sex
  isSmoker: boolean
  ageYears: number
  /** Systolic blood pressure in mmHg. */
  sbp: number
}

export interface CvdResult {
  colour: CvdColour
  /** Human-readable 10-year CVD risk band, e.g. "20% to <30%". */
  riskRange: string
  ageBand: 40 | 50 | 60 | 70
  sbpBand: 120 | 140 | 160 | 180
  /** True when age < 40 and the 40-year band was used as a proxy. */
  ageBelowChart: boolean
}
