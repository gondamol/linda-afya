// One synthetic adult's baseline characteristics, drawn stratum by stratum
// (sex × age band) from the published Kenyan figures in params.ts.

import type { Rng } from './rng'
import {
  AGE_BANDS,
  AGE_MIX,
  AGE_RANGE,
  BMI_CATEGORY_PCT,
  BMI_SHAPE,
  CONTROLLED_IF_TREATED,
  DBP_SD,
  DIABETES_KNOWN,
  DIABETES_PCT,
  GLUCOSE_SHAPE,
  IFG_PCT,
  LOW_ACTIVITY_PCT,
  MALE_SHARE,
  MEAN_DBP,
  MEAN_FASTING_GLUCOSE,
  MEAN_SBP,
  MEAN_WAIST,
  ON_BP_MEDS_IF_RAISED,
  RAISED_BP_PCT,
  SBP_DBP_CORRELATION,
  SBP_SD,
  SMOKER_PCT,
  WAIST_PER_BMI,
  WAIST_RESIDUAL_SD,
  type AgeBand,
  type Sex,
} from './params'

export type GlycaemiaStatus = 'diabetes' | 'ifg' | 'normal'

export interface Person {
  sex: Sex
  /** Age at first screening. */
  age: number
  band: AgeBand
  /** Usual ("true") BP without visit-to-visit noise. */
  sbp: number
  dbp: number
  raisedBp: boolean
  onBpMeds: boolean
  glycaemia: GlycaemiaStatus
  /** Usual fasting glucose, mmol/L. */
  glucose: number
  diabetesKnown: boolean
  bmi: number
  waist: number
  smoker: boolean
  lowActivity: boolean
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** Expected BMI of a sex × age stratum from the category shares (used to
 *  centre waist on BMI). Mid-points of the category shapes. */
export function stratumMeanBmi(sex: Sex, band: AgeBand): number {
  const [u, n, o, b] = BMI_CATEGORY_PCT[sex][band]
  const total = u + n + o + b
  const mid = (r: [number, number]) => (r[0] + r[1]) / 2
  return (
    (u * mid(BMI_SHAPE.underweight) +
      n * mid(BMI_SHAPE.normal) +
      o * mid(BMI_SHAPE.overweight) +
      b * (30 + BMI_SHAPE.obeseExcessMean)) /
    total
  )
}

/** SBP/DBP pair from a bivariate normal, kept inside or outside the raised
 *  region (SBP ≥ 140 or DBP ≥ 90) by rejection, so the stratum's raised-BP
 *  prevalence matches the source exactly in expectation. */
function samplePair(rng: Rng, sex: Sex, band: AgeBand, raised: boolean): [number, number] {
  const ms = MEAN_SBP[sex][band]
  const md = MEAN_DBP[sex][band]
  const r = SBP_DBP_CORRELATION
  for (let i = 0; i < 1000; i++) {
    const z1 = rng.normal()
    const z2 = r * z1 + Math.sqrt(1 - r * r) * rng.normal()
    const sbp = ms + SBP_SD * z1
    const dbp = md + DBP_SD * z2
    if (sbp < 80 || dbp < 45 || sbp > 230 || dbp > 140 || dbp >= sbp - 15) continue
    if ((sbp >= 140 || dbp >= 90) === raised) return [round1(sbp), round1(dbp)]
  }
  // Practically unreachable; a safe value on the right side of the line.
  return raised ? [150, 95] : [118, 76]
}

function sampleBmi(rng: Rng, sex: Sex, band: AgeBand): number {
  const cat = rng.weighted(BMI_CATEGORY_PCT[sex][band])
  if (cat === 0) return round1(rng.uniform(...BMI_SHAPE.underweight))
  if (cat === 1) return round1(rng.uniform(...BMI_SHAPE.normal))
  if (cat === 2) return round1(rng.uniform(...BMI_SHAPE.overweight))
  return round1(Math.min(BMI_SHAPE.max, 30 + rng.exponential(BMI_SHAPE.obeseExcessMean)))
}

function sampleGlucose(rng: Rng, sex: Sex, band: AgeBand, status: GlycaemiaStatus): number {
  if (status === 'diabetes') {
    return round1(Math.min(GLUCOSE_SHAPE.diabetesMax, 7.0 + rng.exponential(GLUCOSE_SHAPE.diabetesExcessMean)))
  }
  if (status === 'ifg') return round1(rng.uniform(...GLUCOSE_SHAPE.ifgRange))
  const [lo, hi] = GLUCOSE_SHAPE.normalRange
  const g = rng.normal(MEAN_FASTING_GLUCOSE[sex][band], GLUCOSE_SHAPE.normalSd)
  return round1(Math.min(hi, Math.max(lo, g)))
}

export function samplePerson(rng: Rng): Person {
  const sex: Sex = rng.chance(MALE_SHARE) ? 'male' : 'female'
  const band = AGE_BANDS[rng.weighted(AGE_BANDS.map((b) => AGE_MIX[b]))]
  const age = rng.int(...AGE_RANGE[band])
  const pct = (table: Record<Sex, Record<AgeBand, number>>) => table[sex][band] / 100

  // Blood pressure: status first (from the source prevalence), then values.
  const raisedBp = rng.chance(pct(RAISED_BP_PCT))
  const onBpMeds = raisedBp && rng.chance(ON_BP_MEDS_IF_RAISED[sex])
  // Treated and controlled people sit below 140/90 despite counting as raised.
  const inRaisedRegion = raisedBp && !(onBpMeds && rng.chance(CONTROLLED_IF_TREATED[sex]))
  const [sbp, dbp] = samplePair(rng, sex, band, inRaisedRegion)

  // Glycaemia: diabetes, else IFG (IFG prevalence is of everyone, so it is
  // rescaled to people without diabetes).
  const pDm = pct(DIABETES_PCT)
  const glycaemia: GlycaemiaStatus = rng.chance(pDm)
    ? 'diabetes'
    : rng.chance(pct(IFG_PCT) / (1 - pDm))
      ? 'ifg'
      : 'normal'
  const glucose = sampleGlucose(rng, sex, band, glycaemia)
  const diabetesKnown = glycaemia === 'diabetes' && rng.chance(DIABETES_KNOWN)

  const bmi = sampleBmi(rng, sex, band)
  const waist = round1(
    MEAN_WAIST[sex][band] + WAIST_PER_BMI * (bmi - stratumMeanBmi(sex, band)) + rng.normal(0, WAIST_RESIDUAL_SD),
  )

  return {
    sex,
    age,
    band,
    sbp,
    dbp,
    raisedBp,
    onBpMeds,
    glycaemia,
    glucose,
    diabetesKnown,
    bmi,
    waist: Math.max(50, waist),
    smoker: rng.chance(pct(SMOKER_PCT)),
    lowActivity: rng.chance(pct(LOW_ACTIVITY_PCT)),
  }
}

/** Expected prevalence over the screened mix (MALE_SHARE × AGE_MIX), i.e. the
 *  value the generator should reproduce. Differs from the survey's weighted
 *  headline because the screened mix is the unweighted sample. */
export function expectedPrevalence(table: Record<Sex, Record<AgeBand, number>>): number {
  const ageTotal = AGE_BANDS.reduce((s, b) => s + AGE_MIX[b], 0)
  let p = 0
  for (const sex of ['male', 'female'] as const) {
    const ws = sex === 'male' ? MALE_SHARE : 1 - MALE_SHARE
    for (const b of AGE_BANDS) p += ws * (AGE_MIX[b] / ageTotal) * (table[sex][b] / 100)
  }
  return p
}
