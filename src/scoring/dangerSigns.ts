// Adult danger-sign referral rules for people with, or at risk of, type 2
// diabetes and hypertension. Deterministic and offline. Child illness (IMCI)
// is out of scope.
//
// Principles
//  - Any single danger sign gives at least URGENT_REFERRAL.
//  - Missing data never lowers the level: an unmeasured reading or an unknown
//    pregnancy status can only add reasons, never remove them.
//  - A glucose reading is optional (many CHPs have no glucometer); symptoms
//    alone always trigger referral.
//  - Every numeric threshold below is taken from a named source (see
//    dangerSignSources.ts and docs/danger-signs.md). Where sources disagree,
//    the disputed number is left out and marked TODO(clinical-review).
//  - The model layer never runs this and can never lower its result
//    (see src/ai/triage.ts).

import { triageBp } from './htn'
import {
  DANGER_SIGNS,
  REFERRAL_RANK,
  maxLevel,
  type DangerReason,
  type DangerSignId,
  type DangerSignInput,
  type DangerSignResult,
  type GlucoseReading,
  type ReferralLevel,
} from './dangerSignTypes'
import type { SourceId } from './dangerSignSources'

/** Bump when any rule or threshold changes; stored on every saved check. */
export const RULES_VERSION = 'danger-signs-2026.12'

// ---------------------------------------------------------------------------
// Units
// ---------------------------------------------------------------------------

/** mg/dL per mmol/L for glucose. The guidelines pair their values on this
 *  factor: 3.9 mmol/L = 70 mg/dL, 18 mmol/L = 325 mg/dL (WHO HEARTS-D 2020
 *  pp.16, 18; WHO PEN 2020 p.25). Glucose molar mass 180.16 g/mol → 18.0. */
export const MGDL_PER_MMOL = 18.0

export function toMmolPerL(g: GlucoseReading): number {
  return g.unit === 'mmol/L' ? g.value : g.value / MGDL_PER_MMOL
}

export function toMgPerDl(g: GlucoseReading): number {
  return g.unit === 'mg/dL' ? g.value : g.value * MGDL_PER_MMOL
}

// ---------------------------------------------------------------------------
// Thresholds (all from named sources)
// ---------------------------------------------------------------------------

export const THRESHOLDS = {
  /** Hypoglycaemia: reading at or below 3.9 mmol/L (70 mg/dL).
   *  KE-DM-2018 §3.2.4 p.82: "blood glucose levels < 4 mmol/L".
   *  WHO-HEARTS-D-2020 p.18: "most frequently defined at plasma glucose of
   *  ≤3.9 mmol/L (70 mg/dL)". Both definitions include every value ≤ 3.9.
   *  TODO(clinical-review): K-DM's "< 4" also covers 3.95–3.99 mmol/L
   *  (71 mg/dL), which HEARTS-D does not. Meters show one decimal, so this
   *  only matters for mg/dL entries of 71. */
  hypoMmolMax: 3.9,

  /** Very high glucose: above 18 mmol/L (325 mg/dL).
   *  WHO-PEN-2020 p.23/p.25, WHO-HEARTS-D-2020 p.16, WHO-HEARTS-P-2018: ">18
   *  mmol/L (325 mg/dl)" → test urine ketones; refer if ketones ≥ 2+.
   *  CHPs cannot test ketones, so a reading above this alone gives REFER_24H
   *  (seen where ketones can be tested); with any hyperglycaemia sign it is
   *  suspected DKA/HHS → URGENT (WHO-HEARTS-D-2020 p.20: "Refer to hospital
   *  all patients with suspected DKA or HHS"). */
  hyperMmolAbove: 18,

  /** Raised BP in pregnancy or after delivery: SBP ≥ 140 or DBP ≥ 90.
   *  KE-OB-2026 p.17; KE-CVD-2018 pp.189–190; WHO-MCPC-2017 p.S-51. */
  pregnancySbp: 140,
  pregnancyDbp: 90,

  /** Severe-range BP in pregnancy: SBP ≥ 160 or DBP ≥ 110.
   *  KE-OB-2026 p.17 ("Systolic BP ≥160mmHg or diastolic ≥110mmHg");
   *  KE-CVD-2018 p.190; WHO-MCPC-2017 p.S-51.
   *  TODO(clinical-review): KE-OB-2026 p.19 refers at "160/100", a lower
   *  diastolic than its own severe definition; DBP 100–109 is left at
   *  REFER_24H until a clinician decides. */
  pregnancySevereSbp: 160,
  pregnancySevereDbp: 110,

  /** BP > 180/110 with symptoms → urgent referral.
   *  WHO-HEARTS-P-2018 p.36 ("Blood pressure >180/110 mmHg with severe
   *  headache, chest pain, shortness of breath, blurred vision, mental status
   *  changes, … nausea, vomiting, lethargy, seizures …"); WHO-HEARTS-D-2020
   *  p.26 (">180/>110 mmHg with headache, …"). */
  symptomaticSbpAbove: 180,
  symptomaticDbpAbove: 110,

  /** DBP > 110 without symptoms → refer (not urgent).
   *  KE-CVD-2018 p.41: "should be referred … BP >180 mmHg systolic and/or
   *  110 mmHg diastolic". (SBP > 180 is already a crisis below.)
   *  TODO(clinical-review): asymptomatic urgent thresholds disagree
   *  (HEARTS-D >200/>110, HEARTS-P >200/>120); not used. */
  referDbpAbove: 110,
} as const

/** Data-validation ranges, NOT clinical thresholds: values outside these are
 *  almost certainly typing or unit errors. They are flagged for re-measuring
 *  and, to keep "missing data never lowers risk", treated as the more
 *  dangerous side (very low glucose as low, very high as high; very high BP
 *  as a crisis). Assumption, documented in docs/danger-signs.md. */
export const PLAUSIBLE = {
  glucoseMmolMin: 1.0,
  glucoseMmolMax: 50,
  sbpMin: 70,
  sbpMax: 260,
  dbpMin: 30,
  dbpMax: 150,
} as const

// ---------------------------------------------------------------------------
// Rule → sources
// ---------------------------------------------------------------------------

const REASON_SOURCES: Record<DangerReason, SourceId[]> = {
  // KE-DM-2018 p.82 presentation; WHO-HEARTS-D-2020 Table 4 (p.18).
  hypo_symptoms: ['KE-DM-2018', 'WHO-HEARTS-D-2020'],
  hypo_reading: ['KE-DM-2018', 'WHO-HEARTS-D-2020'],
  // KE-DM-2018 p.77 (DKA features); WHO-HEARTS-D-2020 pp.19–20.
  hyper_symptoms: ['KE-DM-2018', 'WHO-HEARTS-D-2020'],
  hyper_reading_with_symptoms: ['WHO-HEARTS-D-2020', 'WHO-PEN-2020'],
  hyper_reading: ['WHO-PEN-2020', 'WHO-HEARTS-D-2020', 'WHO-HEARTS-P-2018'],
  // WHO-HEARTS-D-2020 pp.26, 34; KE-DM-2018 pp.91, 100–101; WHO-PEN-2020 p.25.
  diabetic_foot: ['WHO-HEARTS-D-2020', 'KE-DM-2018', 'WHO-PEN-2020'],
  // KE-OB-2026 pp.17, 19; KE-CVD-2018 p.190; WHO-MCPC-2017 p.S-53.
  preeclampsia_signs: ['KE-OB-2026', 'KE-CVD-2018', 'WHO-MCPC-2017'],
  preeclampsia_severe_bp: ['KE-OB-2026', 'KE-CVD-2018', 'WHO-MCPC-2017'],
  // WHO-HEARTS-P-2018 p.37; KE-CVD-2018 p.41.
  pregnancy_raised_bp: ['KE-OB-2026', 'WHO-HEARTS-P-2018', 'KE-CVD-2018'],
  // KE-OB-2026 p.17 (convulsions); WHO-HEARTS-P-2018 p.36 (seizures).
  convulsions: ['KE-OB-2026', 'WHO-HEARTS-P-2018'],
  // WHO-HEARTS-P-2018 p.36; WHO-HEARTS-D-2020 p.26.
  target_organ_sign: ['WHO-HEARTS-P-2018', 'WHO-HEARTS-D-2020'],
  // KE-CVD-2018 p.39 (>180 / >120); WHO-HEARTS-P-2018 p.36 (>180/110 + symptoms).
  bp_crisis: ['KE-CVD-2018', 'WHO-HEARTS-P-2018'],
  // KE-CVD-2018 p.41.
  bp_very_high: ['KE-CVD-2018'],
  glucose_out_of_range: [],
  bp_out_of_range: [],
}

// ---------------------------------------------------------------------------
// Evaluation
// ---------------------------------------------------------------------------

const has = (signs: DangerSignInput['signs'], ids: readonly DangerSignId[]) =>
  ids.some((id) => signs[id] === true)

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)

/** Symptoms that make BP > 180/110 urgent (WHO-HEARTS-P-2018 p.36). */
const BP_SYMPTOMS: readonly DangerSignId[] = [
  'severe_headache',
  'chest_pain',
  'breathless_at_rest',
  'blurred_vision',
  'sudden_vision_loss',
  'confusion',
  'vomiting',
  'drowsiness',
  'convulsions',
  'one_sided_weakness',
  'slurred_speech',
]

export function evaluateDangerSigns(input: DangerSignInput): DangerSignResult {
  const signs = input.signs ?? {}
  let level: ReferralLevel = 'HOME_FOLLOW_UP'
  const reasons: DangerReason[] = []
  const add = (reason: DangerReason, atLeast: ReferralLevel) => {
    if (!reasons.includes(reason)) reasons.push(reason)
    level = maxLevel(level, atLeast)
  }

  // --- Glucose reading (optional) -----------------------------------------
  let mmol: number | null = null
  if (input.glucose && isNum(input.glucose.value)) {
    mmol = toMmolPerL(input.glucose)
    if (mmol < PLAUSIBLE.glucoseMmolMin || mmol > PLAUSIBLE.glucoseMmolMax) {
      add('glucose_out_of_range', 'HOME_FOLLOW_UP')
    }
  }
  const lowReading = mmol !== null && mmol <= THRESHOLDS.hypoMmolMax
  const highReading = mmol !== null && mmol > THRESHOLDS.hyperMmolAbove

  // --- Blood sugar emergencies --------------------------------------------
  if (has(signs, DANGER_SIGNS.hypo)) add('hypo_symptoms', 'URGENT_REFERRAL')
  if (lowReading) add('hypo_reading', 'URGENT_REFERRAL')

  const hyperSigns = has(signs, DANGER_SIGNS.hyper)
  if (hyperSigns) add('hyper_symptoms', 'URGENT_REFERRAL')
  if (highReading && hyperSigns) add('hyper_reading_with_symptoms', 'URGENT_REFERRAL')
  else if (highReading) add('hyper_reading', 'REFER_24H')

  // --- Diabetic foot -------------------------------------------------------
  if (has(signs, DANGER_SIGNS.foot)) add('diabetic_foot', 'URGENT_REFERRAL')

  // --- Convulsions (anyone) -------------------------------------------------
  if (signs.convulsions === true) add('convulsions', 'URGENT_REFERRAL')

  // --- Target-organ warning signs --------------------------------------------
  // Emergencies whether or not diabetes/hypertension is known (the same
  // stroke and chest-pain signs the coach triage already treats as red flags).
  if (has(signs, DANGER_SIGNS.targetOrgan)) add('target_organ_sign', 'URGENT_REFERRAL')

  // --- Blood pressure -------------------------------------------------------
  const sbp = isNum(input.sbp) && input.sbp > 0 ? input.sbp : null
  const dbp = isNum(input.dbp) && input.dbp > 0 ? input.dbp : null
  if (
    (sbp !== null && (sbp < PLAUSIBLE.sbpMin || sbp > PLAUSIBLE.sbpMax)) ||
    (dbp !== null && (dbp < PLAUSIBLE.dbpMin || dbp > PLAUSIBLE.dbpMax))
  ) {
    add('bp_out_of_range', 'HOME_FOLLOW_UP')
  }
  if (sbp !== null || dbp !== null) {
    // Existing crisis rule (SBP > 180 or DBP > 120), shared with screening.
    if (triageBp(sbp ?? 0, dbp ?? 0).isCrisis) add('bp_crisis', 'URGENT_REFERRAL')
    const severe =
      (sbp !== null && sbp > THRESHOLDS.symptomaticSbpAbove) ||
      (dbp !== null && dbp > THRESHOLDS.symptomaticDbpAbove)
    if (severe && has(signs, BP_SYMPTOMS)) add('bp_crisis', 'URGENT_REFERRAL')
    if (dbp !== null && dbp > THRESHOLDS.referDbpAbove) add('bp_very_high', 'REFER_24H')
  }

  // --- Pregnancy and after delivery ------------------------------------------
  // Unknown pregnancy status counts as possibly pregnant unless the person is
  // male, so a missing answer never removes these rules.
  const status = input.pregnancyStatus ?? 'unknown'
  const maybePregnant =
    input.sex !== 'male' &&
    (status === 'pregnant' || status === 'postpartum' || status === 'unknown')
  if (maybePregnant) {
    const raised =
      (sbp !== null && sbp >= THRESHOLDS.pregnancySbp) ||
      (dbp !== null && dbp >= THRESHOLDS.pregnancyDbp)
    const severeBp =
      (sbp !== null && sbp >= THRESHOLDS.pregnancySevereSbp) ||
      (dbp !== null && dbp >= THRESHOLDS.pregnancySevereDbp)
    const warning = has(signs, DANGER_SIGNS.pregnancy)

    // Warning signs are danger signs whatever the BP (any single sign ≥ urgent).
    if (warning) add('preeclampsia_signs', 'URGENT_REFERRAL')
    if (severeBp) add('preeclampsia_severe_bp', 'URGENT_REFERRAL')
    else if (raised) add('pregnancy_raised_bp', 'REFER_24H')
  }

  // Sources for every reason that fired, de-duplicated, in reason order.
  const sourceIds: string[] = []
  for (const r of reasons) for (const s of REASON_SOURCES[r]) if (!sourceIds.includes(s)) sourceIds.push(s)

  return { level, reasons, sourceIds }
}

/** True if `next` would lower `current` — used by callers that combine levels
 *  from several places (e.g. a model's suggestion) and must refuse downgrades. */
export function isDowngrade(current: ReferralLevel, next: ReferralLevel): boolean {
  return REFERRAL_RANK[next] < REFERRAL_RANK[current]
}
