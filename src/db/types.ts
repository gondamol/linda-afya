// Database entity types. These mirror the Supabase SQL schema 1:1 so the
// same records sync cleanly. PII (name, phone of community members) lives in
// a SEPARATE table (MemberPii) that never leaves the device and is never
// exported — exports carry the study_id only (Kenya DPA 2019 / GDPR).

import type { CombinedRiskLevel, CvdColour, Sex } from '../scoring/types'
import type { RiskFactors } from './riskFactors'
import type { Outcomes } from './outcomes'
import type {
  DangerReason,
  DangerSignId,
  GlucoseUnit,
  PregnancyStatus,
  ReferralLevel,
} from '../scoring/dangerSignTypes'

export type Role = 'chp' | 'supervisor' | 'admin'

export interface Ward {
  id: string
  name: string
  sub_county: string
  county: string
}

export interface User {
  id: string
  phone: string
  role: Role
  ward_id: string | null
  name: string
  /** PBKDF2 hash of the login PIN (never store the raw PIN). */
  pin_hash: string
  created_at: string
}

export interface CommunityMember {
  id: string
  /** De-identified study identifier — the ONLY link used in exports. */
  study_id: string
  chp_id: string
  /** Date of birth (ISO date). Age is derived at assessment time. */
  dob: string
  sex: Sex
  ward_id: string | null
  gps_lat: number | null
  gps_lng: number | null
  consent_at: string | null
  created_at: string
}

/** Personally identifying information — kept local, never exported. */
export interface MemberPii {
  member_id: string
  name: string
  phone: string | null
  /** National ID — a direct identifier; local-only, never synced or exported.
   *  Used (with phone) to find a returning person across visits. */
  national_id?: string | null
  /** Whether the member consented to receive SMS reminders on their phone.
   *  Local-only (lives with the phone number, which never leaves the device). */
  sms_opt_in?: boolean
  sms_opt_in_at?: string | null
}

/** SMS reminder kinds the CHP can send to a consenting member. */
export type SmsKind = 'rescreen' | 'linkage' | 'clinic'

/** Local-only log of SMS reminders sent, for cooldown/dedupe. Never synced —
 *  it references a member by id and carries no phone number. */
export interface SmsLogRow {
  id: string
  member_id: string
  kind: SmsKind
  sent_at: string
}

export interface Assessment {
  id: string
  member_id: string
  chp_id: string
  assessment_date: string
  instrument_version: string
  findrisc_score: number
  cvd_risk_colour: CvdColour
  sbp: number | null
  dbp: number | null
  has_dm: boolean
  is_smoker: boolean
  bmi: number
  waist_cm: number
  age_at_assessment: number
  combined_risk_level: CombinedRiskLevel
  referral_made: boolean
  referral_facility: string | null
  /** Optional comprehensive risk-factor snapshot (WHO STEPS + determinants). */
  risk_factors?: RiskFactors
  /** Optional longitudinal clinical outcomes snapshot (diagnoses, meds,
   *  complications, remission). */
  outcomes?: Outcomes
  /** When the next visit is due. Set explicitly by the CHP, or derived from the
   *  risk level. Null/absent means "derive on read". */
  next_followup_at?: string | null
  created_at: string
}

/** What happened to a danger-sign referral. */
export type ReferralOutcome = 'pending' | 'reached_care' | 'not_reached' | 'not_referred'

/** One run of the deterministic danger-sign rules for a community member.
 *  Mirrors the Supabase `danger_sign_checks` table. De-identified: member id
 *  only, no names, phones or free text. */
export interface DangerSignCheck {
  id: string
  member_id: string
  chp_id: string
  assessment_id: string | null
  check_date: string
  /** Version of the rule set that produced `level` (see RULES_VERSION). */
  rules_version: string
  pregnancy_status: PregnancyStatus
  sbp: number | null
  dbp: number | null
  /** Glucose exactly as entered, and normalised to mmol/L. */
  glucose_value: number | null
  glucose_unit: GlucoseUnit | null
  glucose_mmol: number | null
  /** Signs reported present. */
  signs: DangerSignId[]
  level: ReferralLevel
  reasons: DangerReason[]
  source_ids: string[]
  referral_facility: string | null
  referral_outcome: ReferralOutcome
  outcome_at: string | null
  created_at: string
}

/** Outbox row: any local write is queued here until pushed to the cloud. */
export interface SyncQueueRow {
  id: string
  table_name: 'users' | 'community_members' | 'assessments' | 'wards' | 'danger_sign_checks'
  row_id: string
  payload: string // JSON of the row (for upsert; ignored for delete)
  /** Operation to apply in the cloud. Older rows without this are upserts. */
  op?: 'upsert' | 'delete'
  created_at: string
  synced_at: string | null
}

/** Version tag stored on every assessment for longitudinal comparability. */
export const INSTRUMENT_VERSION = 'findrisc-ke-2023+who-ish-afre-fig4'
