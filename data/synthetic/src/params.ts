// Every number the generator uses, with where it comes from.
//
// SOURCE "STEPS-2015" = Kenya STEPwise Survey for Non Communicable Diseases
// Risk Factors 2015 Report (Ministry of Health, KNBS, WHO; adults 18–69,
// n = 4,500 interviewed). Table numbers refer to that report.
//
// Anything not taken from a published source is tagged `assumption` and listed
// as such in data/synthetic/PARAMETERS.md. Assumptions shape realism (visit
// timing, linkage, messiness); they are not estimates of real-world effects,
// and nothing built on this data says anything about real people.

export type Sex = 'male' | 'female'
export type AgeBand = '18-29' | '30-44' | '45-59' | '60-69'
export const AGE_BANDS: readonly AgeBand[] = ['18-29', '30-44', '45-59', '60-69']
export const AGE_RANGE: Record<AgeBand, [number, number]> = {
  '18-29': [18, 29],
  '30-44': [30, 44],
  '45-59': [45, 59],
  '60-69': [60, 69],
}

export function ageBand(age: number): AgeBand {
  if (age < 30) return '18-29'
  if (age < 45) return '30-44'
  if (age < 60) return '45-59'
  return '60-69'
}

type ByStratum = Record<Sex, Record<AgeBand, number>>

// ---------------------------------------------------------------------------
// Who gets screened
// ---------------------------------------------------------------------------

/** Share of men among people screened. STEPS-2015 §3.1 sample composition
 *  (Table 3.3.3 n: 1,797 men of 4,496), used as a stand-in for who a CHP
 *  reaches at home. Unweighted sample share, not the national population. */
export const MALE_SHARE = 1797 / 4496

/** Age-band mix of people screened: STEPS-2015 Table 3.3.3 unweighted n
 *  (both sexes: 1,496 / 1,712 / 874 / 414). */
export const AGE_MIX: Record<AgeBand, number> = {
  '18-29': 1496,
  '30-44': 1712,
  '45-59': 874,
  '60-69': 414,
}

// ---------------------------------------------------------------------------
// Blood pressure
// ---------------------------------------------------------------------------

/** Raised BP (SBP ≥ 140 and/or DBP ≥ 90, or on medication), %.
 *  STEPS-2015 Table 3.8.6. */
export const RAISED_BP_PCT: ByStratum = {
  male: { '18-29': 15.4, '30-44': 27.8, '45-59': 38.7, '60-69': 48.5 },
  female: { '18-29': 11.1, '30-44': 21.4, '45-59': 48.5, '60-69': 57.7 },
}

/** Mean SBP, mmHg. STEPS-2015 Appendix Table B20. */
export const MEAN_SBP: ByStratum = {
  male: { '18-29': 124.2, '30-44': 126.1, '45-59': 132.0, '60-69': 138.8 },
  female: { '18-29': 116.2, '30-44': 121.4, '45-59': 135.0, '60-69': 141.1 },
}

/** Mean DBP, mmHg. STEPS-2015 Appendix Table B21. */
export const MEAN_DBP: ByStratum = {
  male: { '18-29': 77.6, '30-44': 81.3, '45-59': 84.5, '60-69': 84.4 },
  female: { '18-29': 77.9, '30-44': 81.5, '45-59': 87.9, '60-69': 85.3 },
}

/** SD of SBP and DBP within a stratum, and their correlation. The report gives
 *  means and CIs only. `assumption` (typical of population BP surveys). */
export const SBP_SD = 16
export const DBP_SD = 10
export const SBP_DBP_CORRELATION = 0.6

/** Share of people with raised BP who are on BP medicine. STEPS-2015 Table
 *  3.8.8 and text: men 4.9% on medication (2.2% controlled + 2.7% not);
 *  women: "88 percent not on treatment", so 12%. */
export const ON_BP_MEDS_IF_RAISED: Record<Sex, number> = { male: 0.049, female: 0.12 }

/** Share of treated people whose BP is controlled (< 140/90). STEPS-2015
 *  Table 3.8.8, ages 18–69: men 2.2 / (2.2 + 2.7), women 4.8 / (4.8 + 6.9). */
export const CONTROLLED_IF_TREATED: Record<Sex, number> = { male: 2.2 / 4.9, female: 4.8 / 11.7 }

/** Visit-to-visit measurement noise in SBP / DBP, mmHg. `assumption`. */
export const BP_VISIT_NOISE_SD = { sbp: 6, dbp: 4 }

// ---------------------------------------------------------------------------
// Glucose
// ---------------------------------------------------------------------------

/** Raised fasting glucose (≥ 7.0 mmol/L) or on diabetes medicine, %.
 *  STEPS-2015 Table 3.9.2. */
export const DIABETES_PCT: ByStratum = {
  male: { '18-29': 0.5, '30-44': 1.2, '45-59': 4.9, '60-69': 1.3 },
  female: { '18-29': 0.4, '30-44': 3.0, '45-59': 6.0, '60-69': 4.6 },
}

/** Impaired fasting glycaemia, %. STEPS-2015 Table 3.9.1. */
export const IFG_PCT: ByStratum = {
  male: { '18-29': 2.0, '30-44': 2.5, '45-59': 5.7, '60-69': 5.7 },
  female: { '18-29': 2.1, '30-44': 3.2, '45-59': 4.8, '60-69': 8.1 },
}

/** Mean fasting glucose, mmol/L. STEPS-2015 Appendix Table B22. Used for
 *  people without diabetes or IFG. */
export const MEAN_FASTING_GLUCOSE: ByStratum = {
  male: { '18-29': 4.3, '30-44': 4.4, '45-59': 4.8, '60-69': 4.5 },
  female: { '18-29': 4.5, '30-44': 4.8, '45-59': 5.0, '60-69': 5.0 },
}

/** Shape of fasting glucose within each group. `assumption`. */
export const GLUCOSE_SHAPE = {
  normalSd: 0.5,
  normalRange: [3.5, 6.0] as [number, number],
  ifgRange: [6.1, 6.9] as [number, number],
  /** Diabetes: 7.0 + exponential excess, capped. */
  diabetesExcessMean: 2.5,
  diabetesMax: 25,
  /** Finger-prick reading noise, mmol/L. */
  readingSd: 0.5,
}

/** Share of people with diabetes who already know (diagnosed). Mohamed et al.
 *  2018 (BMC Public Health 18:1215, doi:10.1186/s12889-018-6053-x), from the
 *  same STEPS-2015 data: "Only 43.7% were aware of their glycemic condition". */
export const DIABETES_KNOWN = 0.437

// ---------------------------------------------------------------------------
// Body size
// ---------------------------------------------------------------------------

/** BMI category shares, % [underweight <18.5, normal 18.5–24.9, overweight
 *  25–29.9, obese ≥30]. STEPS-2015 Table 3.8.2 (rows are normalised to sum to
 *  1, since published rows do not always add to exactly 100). */
export const BMI_CATEGORY_PCT: Record<Sex, Record<AgeBand, [number, number, number, number]>> = {
  male: {
    '18-29': [12.9, 75.4, 10.9, 0.8],
    '30-44': [10.5, 68.5, 14.4, 6.6],
    '45-59': [18.0, 57.0, 15.7, 9.3],
    '60-69': [27.1, 49.8, 18.3, 4.8],
  },
  female: {
    '18-29': [10.0, 58.6, 22.4, 9.0],
    '30-44': [7.6, 47.8, 29.2, 15.4],
    '45-59': [7.1, 46.8, 23.9, 22.3],
    '60-69': [12.8, 47.6, 23.3, 16.4],
  },
}

/** Headline check values, STEPS-2015 Table 3.8.1 (BMI ≥ 25, 18–69, weighted). */
export const OVERWEIGHT_OR_OBESE_PCT: Record<Sex, number> = { male: 17.5, female: 38.5 }

/** BMI within a category. `assumption`. */
export const BMI_SHAPE = {
  underweight: [15.5, 18.5] as [number, number],
  normal: [18.5, 25] as [number, number],
  overweight: [25, 30] as [number, number],
  obeseExcessMean: 3.5,
  max: 50,
}

/** Mean waist circumference, cm. STEPS-2015 Table 3.8.4. */
export const MEAN_WAIST: ByStratum = {
  male: { '18-29': 75.2, '30-44': 80.8, '45-59': 82.9, '60-69': 80.1 },
  female: { '18-29': 76.1, '30-44': 79.8, '45-59': 84.4, '60-69': 83.4 },
}

/** Waist rises with BMI around the stratum mean: cm per BMI unit, plus
 *  residual SD. `assumption`. */
export const WAIST_PER_BMI = 2.0
export const WAIST_RESIDUAL_SD = 5

// ---------------------------------------------------------------------------
// Behaviour
// ---------------------------------------------------------------------------

/** Current smokers, %. STEPS-2015 Table 3.3.3. */
export const SMOKER_PCT: ByStratum = {
  male: { '18-29': 14.5, '30-44': 23.6, '45-59': 24.8, '60-69': 24.5 },
  female: { '18-29': 0.7, '30-44': 0.9, '45-59': 0.9, '60-69': 3.4 },
}

/** Low level of total physical activity, %. STEPS-2015 Table 3.3.55. */
export const LOW_ACTIVITY_PCT: ByStratum = {
  male: { '18-29': 12.7, '30-44': 7.2, '45-59': 7.2, '60-69': 12.8 },
  female: { '18-29': 12.3, '30-44': 9.3, '45-59': 11.2, '60-69': 22.3 },
}

// ---------------------------------------------------------------------------
// Programme behaviour: assumptions, except `linkage` (sourced, see below)
// ---------------------------------------------------------------------------

export const PROGRAMME = {
  /** Months over which people are first screened. */
  enrolmentMonths: 6,
  /** Mean days a follow-up visit happens after it falls due. */
  meanDaysLate: 20,
  /** Chance a due visit is missed entirely (next attempt one cycle later). */
  missedVisit: 0.1,
  /** Monthly chance of dropping out (moved, died, refused). */
  monthlyDropout: 0.02,
  /** Chance a referred person reaches a facility: 49%, LARK trial of CHW
   *  referral in western Kenya (Vedanthan et al. 2019, J Am Coll Cardiol
   *  74:1897, doi:10.1016/j.jacc.2019.08.003; all arms, facility record or
   *  self-report). The timing below is an `assumption`. */
  linkage: 0.49,
  linkageMedianDays: 21,
  linkageSdLog: 0.8,
  /** Once linked: chance of starting BP / diabetes medicine; adherence. */
  startBpMeds: 0.75,
  startDiabetesMeds: 0.8,
  goodAdherence: 0.7,
  /** Change in SBP / DBP (mmHg) on BP medicine with good adherence, reached
   *  over `effectMonths`; halved with poor adherence. Mechanism for realism,
   *  not an effect estimate. */
  bpEffect: { sbp: -14, dbp: -7 },
  glucoseEffect: -2.0,
  effectMonths: 3,
  /** Yearly drift in SBP for people not on medicine. */
  sbpDriftPerYear: 1,
  /** Chance a CHP records the outcomes section at a visit. */
  outcomesRecorded: 0.7,
  /** Chance a CHP records risk factors at a visit. */
  riskFactorsRecorded: 0.6,
  /** Danger-sign checks: who gets one, glucometer availability, signs. */
  dangerCheckIfEligible: 0.6,
  glucometerAvailable: 0.5,
  glucoseInMgDl: 0.1,
  dangerSignPresent: 0.03,
  pregnantIfWomanUnder50: 0.03,
  reachedCareIfUrgent: 0.7,
  reachedCareIf24h: 0.6,
}

// ---------------------------------------------------------------------------
// Planted data problems: rates are assumptions, chosen to be visible
// ---------------------------------------------------------------------------

export const MESSINESS = {
  /** Same visit saved twice (double tap, re-sync). */
  duplicateVisit: 0.02,
  /** Physically impossible BP (typo: extra or missing digit). */
  impossibleBp: 0.004,
  /** SBP and DBP entered the wrong way round. */
  swappedBp: 0.004,
  /** BP fields lost (no device on the day, or sync bug). */
  missingBp: 0.04,
  /** Waist entered in inches instead of cm. */
  waistInInches: 0.01,
  /** mg/dL glucose value saved with unit mmol/L. */
  glucoseUnitMislabel: 0.05,
  /** Row reached the server 30–120 days after the visit. */
  lateSync: 0.05,
  /** Assessment whose member never synced. */
  orphanAssessment: 0.003,
  /** Phone clock wrong: visit dated in the future. */
  futureDate: 0.002,
}
