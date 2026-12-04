// Types for the adult danger-sign referral rules (src/scoring/dangerSigns.ts).
// Kept in their own module so the data layer can import them without pulling
// in the rules themselves.

/** Referral level. Ordered: URGENT_REFERRAL > REFER_24H > HOME_FOLLOW_UP. */
export type ReferralLevel = 'URGENT_REFERRAL' | 'REFER_24H' | 'HOME_FOLLOW_UP'

export const REFERRAL_RANK: Record<ReferralLevel, number> = {
  HOME_FOLLOW_UP: 0,
  REFER_24H: 1,
  URGENT_REFERRAL: 2,
}

/** The more severe of two levels. Used everywhere a level can only go up. */
export function maxLevel(a: ReferralLevel, b: ReferralLevel): ReferralLevel {
  return REFERRAL_RANK[a] >= REFERRAL_RANK[b] ? a : b
}

/** Observable signs a CHP (or member) can report. No free text. */
export const DANGER_SIGNS = {
  /** Possible low blood sugar. */
  hypo: ['confusion', 'sweating', 'shaking', 'fainting'],
  /** Possible very high blood sugar. */
  hyper: ['vomiting', 'extreme_thirst', 'deep_fast_breathing', 'drowsiness'],
  /** Diabetic foot. */
  foot: ['foot_ulcer', 'foot_wound_not_healing', 'foot_infection', 'foot_black_blue_cold'],
  /** Pre-eclampsia warning signs (pregnant or recently delivered). */
  pregnancy: ['severe_headache', 'blurred_vision', 'upper_abdominal_pain', 'face_hand_swelling', 'convulsions'],
  /** Target-organ warning signs (heart, brain, eyes). */
  targetOrgan: ['sudden_vision_loss', 'one_sided_weakness', 'slurred_speech', 'chest_pain', 'breathless_at_rest'],
} as const

export type DangerSignGroup = keyof typeof DANGER_SIGNS
export type DangerSignId = (typeof DANGER_SIGNS)[DangerSignGroup][number]

export const ALL_DANGER_SIGNS: readonly DangerSignId[] = Object.values(DANGER_SIGNS).flat()

export type PregnancyStatus = 'pregnant' | 'postpartum' | 'not_pregnant' | 'unknown' | 'not_applicable'

export type GlucoseUnit = 'mmol/L' | 'mg/dL'

export interface GlucoseReading {
  value: number
  unit: GlucoseUnit
}

/** Why a level was given. Stable codes, translated in the UI. */
export type DangerReason =
  | 'hypo_symptoms'
  | 'hypo_reading'
  | 'hyper_symptoms'
  | 'hyper_reading_with_symptoms'
  | 'hyper_reading'
  | 'diabetic_foot'
  | 'preeclampsia_signs'
  | 'preeclampsia_severe_bp'
  | 'pregnancy_raised_bp'
  | 'convulsions'
  | 'target_organ_sign'
  | 'bp_crisis'
  | 'bp_very_high'
  | 'glucose_out_of_range'
  | 'bp_out_of_range'

export interface DangerSignInput {
  /** Signs present now. Absent or false means "not reported", never "ruled out". */
  signs: Partial<Record<DangerSignId, boolean>>
  /** Finger-prick glucose, optional: many CHPs have no glucometer. */
  glucose?: GlucoseReading | null
  sbp?: number | null
  dbp?: number | null
  /** Unknown is treated as possibly pregnant (if not male). */
  pregnancyStatus?: PregnancyStatus
  sex?: 'male' | 'female' | null
  knownDiabetes?: boolean | null
  knownHypertension?: boolean | null
}

export interface DangerSignResult {
  level: ReferralLevel
  reasons: DangerReason[]
  sourceIds: string[]
}
