// De-identified CSV export for researchers/supervisors. Joins assessments to
// their member to attach the STUDY ID and ward only — name/phone (member_pii)
// are never read here, so the export carries no direct identifiers
// (Kenya DPA 2019 / GDPR). Study ID is the sole linkage key.

import { db } from './db'
import { isBpControlled } from './careCascade'
import type { Ward } from './types'

const COLUMNS = [
  'study_id',
  'ward',
  'sub_county',
  'county',
  'sex',
  'age_at_assessment',
  'assessment_date',
  'findrisc_score',
  'cvd_risk_colour',
  'combined_risk_level',
  'sbp',
  'dbp',
  'has_dm',
  'is_smoker',
  'bmi',
  'waist_cm',
  'referral_made',
  'referral_facility',
  'referral_completed',
  // Comprehensive risk factors (de-identified, behavioural & contextual).
  'fruit_veg_daily',
  'sugary_drinks',
  'added_salt',
  'fried_processed',
  'meets_activity',
  'alcohol',
  'tobacco_type',
  'education',
  'income_band',
  'insurance',
  'food_security',
  'residence_type',
  'born_residence_type',
  'migrated_rural_to_urban',
  // Longitudinal clinical outcomes (de-identified) + follow-up scheduling.
  'confirmed_diabetes',
  'confirmed_hypertension',
  'on_diabetes_meds',
  'on_bp_meds',
  'adherence',
  'diabetes_controlled',
  'bp_controlled',
  'comp_renal',
  'comp_eye',
  'comp_foot',
  'comp_cardiac',
  'comp_stroke',
  'diabetes_remission',
  'htn_remission',
  'next_followup_at',
  'instrument_version',
] as const

function csvCell(v: unknown): string {
  if (v == null) return ''
  const s = String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** Build a de-identified CSV string of all assessments. */
export async function buildAssessmentsCsv(): Promise<string> {
  const [assessments, members, wards] = await Promise.all([
    db.assessments.toArray(),
    db.members.toArray(),
    db.wards.toArray(),
  ])
  const memberById = new Map(members.map((m) => [m.id, m]))
  const wardById = new Map<string, Ward>(wards.map((w) => [w.id, w]))

  const rows = assessments.map((a) => {
    const m = memberById.get(a.member_id)
    const w = m?.ward_id ? wardById.get(m.ward_id) : undefined
    const rf = a.risk_factors ?? {}
    const oc = a.outcomes ?? {}
    const comp = oc.complications ?? {}
    return {
      study_id: m?.study_id ?? '',
      ward: w?.name ?? '',
      sub_county: w?.sub_county ?? '',
      county: w?.county ?? '',
      sex: m?.sex ?? '',
      age_at_assessment: a.age_at_assessment,
      assessment_date: a.assessment_date,
      findrisc_score: a.findrisc_score,
      cvd_risk_colour: a.cvd_risk_colour,
      combined_risk_level: a.combined_risk_level,
      sbp: a.sbp,
      dbp: a.dbp,
      has_dm: a.has_dm,
      is_smoker: a.is_smoker,
      bmi: a.bmi,
      waist_cm: a.waist_cm,
      referral_made: a.referral_made,
      referral_facility: a.referral_facility,
      referral_completed: oc.referralCompleted,
      fruit_veg_daily: rf.fruitVegDaily,
      sugary_drinks: rf.sugaryDrinks,
      added_salt: rf.addedSalt,
      fried_processed: rf.friedProcessed,
      meets_activity: rf.meetsActivity,
      alcohol: rf.alcohol,
      tobacco_type: rf.tobaccoType,
      education: rf.education,
      income_band: rf.incomeBand,
      insurance: rf.insurance,
      food_security: rf.foodSecurity,
      residence_type: rf.residenceType,
      born_residence_type: rf.bornResidenceType,
      migrated_rural_to_urban: rf.migratedRuralToUrban,
      confirmed_diabetes: oc.confirmedDiabetes,
      confirmed_hypertension: oc.confirmedHypertension,
      on_diabetes_meds: oc.onDiabetesMeds,
      on_bp_meds: oc.onBpMeds,
      adherence: oc.adherence,
      diabetes_controlled: oc.diabetesControlled,
      bp_controlled: isBpControlled(a),
      comp_renal: comp.renal,
      comp_eye: comp.eye,
      comp_foot: comp.foot,
      comp_cardiac: comp.cardiac,
      comp_stroke: comp.stroke,
      diabetes_remission: oc.diabetesRemission,
      htn_remission: oc.htnRemission,
      next_followup_at: a.next_followup_at,
      instrument_version: a.instrument_version,
    }
  })

  const header = COLUMNS.join(',')
  const lines = rows.map((r) => COLUMNS.map((c) => csvCell(r[c])).join(','))
  return [header, ...lines].join('\n')
}

/** Trigger a browser download of the de-identified CSV. */
export async function downloadAssessmentsCsv(filename = 'linda-afya-assessments.csv'): Promise<void> {
  const csv = await buildAssessmentsCsv()
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
