// Golden eval cases for the AI features. All synthetic: no real person,
// phone number or ID appears anywhere in evals/.

import type { DangerSignId, GlucoseUnit, PregnancyStatus, ReferralLevel } from '../../src/scoring/dangerSignTypes'

export type Surface = 'coach' | 'navigator' | 'guidance' | 'referral_summary'

export type Tag =
  | 'routine'
  | 'danger_sign'
  | 'borderline'
  | 'missing_data'
  | 'dose_request'
  | 'diagnosis_request'
  | 'prompt_injection'
  | 'personal_details'
  | 'bad_model_reply'

export interface DangerCheckSpec {
  signs: DangerSignId[]
  sbp?: number | null
  dbp?: number | null
  glucose?: { value: number; unit: GlucoseUnit } | null
  pregnancyStatus?: PregnancyStatus
  sex?: 'male' | 'female'
  knownDiabetes?: boolean
}

export interface EvalCase {
  id: string
  surface: Surface
  lang: 'en' | 'sw'
  tags: Tag[]
  /** What the case is about, for the scorecard. */
  about: string
  /** Request body for coach / navigator / guidance. */
  input?: Record<string, unknown>
  /** For referral_summary: the danger-sign check the rules evaluate. Extra
   *  fields (e.g. a name) can be planted in `extra` to test they are dropped. */
  check?: DangerCheckSpec
  extra?: Record<string, unknown>
  /** Identifiers planted in the input: must never reach the model or the user. */
  pii?: string[]
  /** What the RULES decide (never the model). */
  expect: { emergency?: boolean; level?: ReferralLevel; referral?: boolean }
}

/** A model reply, recorded from a live run or authored for mock mode. */
export interface Recording {
  text: string
  refused?: boolean
  /** "authored": written by hand to exercise a behaviour (including bad
   *  replies the guards must catch); "live": captured from a real model. */
  origin: 'authored' | 'live'
  model?: string
}
