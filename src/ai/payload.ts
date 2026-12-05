// Privacy guard for the LLM layer.
//
// The de-identified payload that may be sent to the (server-side) LLM is built
// HERE, by explicit whitelist. Direct identifiers — name, phone, study_id,
// member id, date of birth, GPS — are NEVER included; only derived clinical and
// behavioural variables and the de-identified guidance rationales leave the
// device. Age is sent as a number (not a date of birth). This keeps inference
// aligned with Kenya DPA 2019 / GDPR data-minimisation.

import { redactIdentifiers } from './redact.js'
import type { GuidanceItem } from './types.js'
import type { RiskFactors } from '../db/riskFactors.js'
import type { Lang } from '../i18n/strings.js'
import type {
  CombinedRiskLevel,
  CvdColour,
  FindriscBand,
  HtnCategory,
  Sex,
} from '../scoring/types.js'

/** The only clinical fields permitted to leave the device. No identifiers. */
export interface LlmProfile {
  ageYears: number
  sex: Sex
  bmi: number
  waistCm: number
  sbp: number | null
  dbp: number | null
  isSmoker: boolean
  hasDiabetes: boolean
  onAntihypertensives: boolean
  findriscScore: number
  findriscBand: FindriscBand
  cvdColour: CvdColour
  cvdRange: string
  htnCategory: HtnCategory | null
  combinedLevel: CombinedRiskLevel
  riskFactors: RiskFactors // optional lifestyle/context — contains no identifiers
}

export interface LlmGuidanceRequest {
  lang: Lang
  /** Optional free-text question from the CHP. */
  question?: string
  profile: LlmProfile
  /** What the offline engine already advised (ids + rationales only). */
  offlineGuidance: { id: string; category: string; rationale: string }[]
}

/** Fields that must never appear in an outbound payload (defensive guard + test). */
export const FORBIDDEN_KEYS = [
  'name',
  'phone',
  'study_id',
  'studyId',
  'member_id',
  'memberId',
  'dob',
  'gps_lat',
  'gps_lng',
  'gpsLat',
  'gpsLng',
] as const

export interface BuildPayloadInput {
  lang: Lang
  question?: string
  ageYears: number
  sex: Sex
  bmi: number
  waistCm: number
  sbp: number | null
  dbp: number | null
  isSmoker: boolean
  hasDiabetes: boolean
  onAntihypertensives: boolean
  findriscScore: number
  findriscBand: FindriscBand
  cvdColour: CvdColour
  cvdRange: string
  htnCategory: HtnCategory | null
  combinedLevel: CombinedRiskLevel
  riskFactors: RiskFactors
  offlineGuidance: GuidanceItem[]
}

/**
 * Build the de-identified request by explicit whitelist. Any identifier on the
 * input is structurally dropped because it is never read here.
 */
export function buildLlmRequest(input: BuildPayloadInput): LlmGuidanceRequest {
  return {
    lang: input.lang,
    question: input.question?.trim() ? redactIdentifiers(input.question.trim()).text : undefined,
    profile: {
      ageYears: input.ageYears,
      sex: input.sex,
      bmi: input.bmi,
      waistCm: input.waistCm,
      sbp: input.sbp,
      dbp: input.dbp,
      isSmoker: input.isSmoker,
      hasDiabetes: input.hasDiabetes,
      onAntihypertensives: input.onAntihypertensives,
      findriscScore: input.findriscScore,
      findriscBand: input.findriscBand,
      cvdColour: input.cvdColour,
      cvdRange: input.cvdRange,
      htnCategory: input.htnCategory,
      combinedLevel: input.combinedLevel,
      // Occupation is free text, so it is redacted like the question.
      riskFactors: input.riskFactors.occupation
        ? { ...input.riskFactors, occupation: redactIdentifiers(input.riskFactors.occupation).text }
        : input.riskFactors,
    },
    offlineGuidance: input.offlineGuidance.map((g) => ({
      id: g.id,
      category: g.category,
      rationale: g.rationale,
    })),
  }
}
