import type { Sex } from '../../scoring/types'
import type { RiskFactors } from '../../db/riskFactors'
import type { Outcomes } from '../../db/outcomes'

/** Mutable form state carried across the assessment wizard steps. Numeric
 *  inputs are held as strings (raw input) and parsed when scoring. */
export interface WizardState {
  // --- Member ---
  memberId?: string // set when assessing an existing member
  study_id: string
  name: string
  phone: string
  national_id: string
  dob: string
  sex: Sex | ''
  ward_id: string
  consented: boolean
  gps_lat: number | null
  gps_lng: number | null

  // --- FINDRISC ---
  weight: string
  height: string
  waist: string
  onAntihypertensives: boolean | null
  historyHighGlucose: boolean | null

  // --- WHO CVD ---
  hasDiabetes: boolean | null
  isSmoker: boolean | null
  hasBpDevice: boolean | null
  sbp: string
  dbp: string

  // --- Lifestyle & context (all optional) ---
  riskFactors: RiskFactors

  // --- Clinical outcomes (all optional) ---
  outcomes: Outcomes

  // --- Referral ---
  referral_made: boolean
  referral_facility: string
}

export const emptyWizard: WizardState = {
  study_id: '',
  name: '',
  phone: '',
  national_id: '',
  dob: '',
  sex: '',
  ward_id: '',
  consented: false,
  gps_lat: null,
  gps_lng: null,
  weight: '',
  height: '',
  waist: '',
  onAntihypertensives: null,
  historyHighGlucose: null,
  hasDiabetes: null,
  isSmoker: null,
  hasBpDevice: null,
  sbp: '',
  dbp: '',
  riskFactors: {},
  outcomes: {},
  referral_made: false,
  referral_facility: '',
}
