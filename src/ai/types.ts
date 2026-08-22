// Adaptive guidance — the explainable, offline-first AI core.
//
// "Knowing what information a person needs from the information they provide":
// given an assessment, the engine infers and PRIORITISES the few highest-impact,
// personalised actions/messages for THIS person, instead of generic advice.
//
// This deterministic, guideline-aligned rules engine runs with zero connectivity
// and is the safety floor. An optional LLM provider (when online) enriches the
// wording, answers questions, and localises content — but never replaces this
// core. Both implement the GuidanceProvider interface.

import type { StringKey } from '../i18n/strings'
import type { RiskFactors } from '../db/riskFactors'
import type {
  CombinedRiskLevel,
  CvdColour,
  HtnCategory,
  Sex,
} from '../scoring/types'

export type GuidanceCategory =
  | 'emergency'
  | 'referral'
  | 'blood_pressure'
  | 'glucose'
  | 'diabetes_care'
  | 'medication'
  | 'smoking'
  | 'weight'
  | 'waist'
  | 'diet'
  | 'activity'
  | 'followup'
  | 'reinforcement'

export interface GuidanceItem {
  id: string
  category: GuidanceCategory
  /** Higher = more urgent/important; the engine returns items sorted desc. */
  priority: number
  titleKey: StringKey
  messageKey: StringKey
  /** True if this is a modifiable behaviour the person can act on. */
  modifiable: boolean
  /** Machine-readable trigger, for explainability and analytics. */
  rationale: string
}

/** Everything the guidance engine needs — derived from a completed assessment. */
export interface GuidanceContext {
  sex: Sex
  ageYears: number
  bmi: number
  waistCm: number
  isSmoker: boolean
  hasDiabetes: boolean
  onAntihypertensives: boolean
  findriscRefer: boolean // FINDRISC ≥ 7
  cvdColour: CvdColour
  htnCategory?: HtnCategory
  isCrisis: boolean
  combinedLevel: CombinedRiskLevel
  /** Optional comprehensive risk factors — refine and add guidance when present. */
  riskFactors?: RiskFactors
}

export interface GuidanceProvider {
  /** Returns prioritised guidance for the given context. */
  advise(ctx: GuidanceContext): GuidanceItem[]
}
