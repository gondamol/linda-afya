// First-run seed data. Wards are seeded locally so member registration works
// fully offline (real Siaya County wards — the initial deployment site). We also
// seed a demo CHP + supervisor and a small, internally-consistent set of
// community members and assessments so the app is immediately explorable.

import { db } from './db'
import { ageFromDob, hashPin, newId, nowIso } from './ids'
import { scoreCvd } from '../scoring/cvd'
import { combineRisk } from '../scoring/combined'
import { bmiFromMeasurements, scoreFindrisc } from '../scoring/findrisc'
import { triageBp } from '../scoring/htn'
import type { Sex } from '../scoring/types'
import { INSTRUMENT_VERSION, type Assessment, type CommunityMember, type Ward } from './types'

const SIAYA_WARDS: Omit<Ward, 'id'>[] = [
  { name: 'Siaya Township', sub_county: 'Alego Usonga', county: 'Siaya' },
  { name: 'North Gem', sub_county: 'Gem', county: 'Siaya' },
  { name: 'West Gem', sub_county: 'Gem', county: 'Siaya' },
  { name: 'Central Sakwa', sub_county: 'Bondo', county: 'Siaya' },
  { name: 'North Sakwa', sub_county: 'Bondo', county: 'Siaya' },
  { name: 'Usonga', sub_county: 'Alego Usonga', county: 'Siaya' },
  { name: 'Ugunja', sub_county: 'Ugunja', county: 'Siaya' },
  { name: 'Ukwala', sub_county: 'Ugenya', county: 'Siaya' },
  { name: 'West Ugenya', sub_county: 'Ugenya', county: 'Siaya' },
  { name: 'South Uyoma', sub_county: 'Rarieda', county: 'Siaya' },
]

export const DEMO_CHP = { id: 'demo-chp', phone: '0700000001', pin: '1234' }
export const DEMO_SUPERVISOR = { id: 'demo-supervisor', phone: '0700000002', pin: '1234' }

interface DemoPerson {
  study_id: string
  name: string
  sex: Sex
  dob: string
  weightKg: number
  heightCm: number
  waistCm: number
  onMeds: boolean
  highGlucoseHx: boolean
  hasDiabetes: boolean
  isSmoker: boolean
  sbp: number
  dbp: number
}

// A spread of profiles producing low / elevated / high combined risk.
const DEMO_PEOPLE: DemoPerson[] = [
  { study_id: 'SIAYA-0001', name: 'Akinyi Owino', sex: 'female', dob: '1995-04-12', weightKg: 62, heightCm: 165, waistCm: 76, onMeds: false, highGlucoseHx: false, hasDiabetes: false, isSmoker: false, sbp: 118, dbp: 76 },
  { study_id: 'SIAYA-0002', name: 'Omondi Otieno', sex: 'male', dob: '1968-09-03', weightKg: 92, heightCm: 170, waistCm: 104, onMeds: true, highGlucoseHx: true, hasDiabetes: true, isSmoker: true, sbp: 168, dbp: 98 },
  { study_id: 'SIAYA-0003', name: 'Anyango Achieng', sex: 'female', dob: '1972-01-20', weightKg: 80, heightCm: 160, waistCm: 92, onMeds: false, highGlucoseHx: false, hasDiabetes: false, isSmoker: false, sbp: 146, dbp: 92 },
  { study_id: 'SIAYA-0004', name: 'Ouma Were', sex: 'male', dob: '1985-06-30', weightKg: 70, heightCm: 175, waistCm: 86, onMeds: false, highGlucoseHx: false, hasDiabetes: false, isSmoker: true, sbp: 128, dbp: 82 },
  { study_id: 'SIAYA-0005', name: 'Adhiambo Juma', sex: 'female', dob: '1959-11-08', weightKg: 88, heightCm: 158, waistCm: 96, onMeds: true, highGlucoseHx: false, hasDiabetes: false, isSmoker: false, sbp: 152, dbp: 88 },
  { study_id: 'SIAYA-0006', name: 'Otieno Okoth', sex: 'male', dob: '1990-03-15', weightKg: 68, heightCm: 172, waistCm: 82, onMeds: false, highGlucoseHx: false, hasDiabetes: false, isSmoker: false, sbp: 120, dbp: 78 },
]

function buildAssessment(p: DemoPerson, memberId: string, chpId: string): Assessment {
  const age = ageFromDob(p.dob)
  const bmi = bmiFromMeasurements(p.weightKg, p.heightCm)
  const findrisc = scoreFindrisc({
    ageYears: age,
    bmi,
    waistCm: p.waistCm,
    sex: p.sex,
    onAntihypertensives: p.onMeds,
    historyHighGlucose: p.highGlucoseHx,
  })
  const cvd = scoreCvd({ hasDiabetes: p.hasDiabetes, sex: p.sex, isSmoker: p.isSmoker, ageYears: age, sbp: p.sbp })
  const htn = triageBp(p.sbp, p.dbp)
  const combined = combineRisk(findrisc, cvd, htn)
  return {
    id: newId(),
    member_id: memberId,
    chp_id: chpId,
    assessment_date: nowIso(),
    instrument_version: INSTRUMENT_VERSION,
    findrisc_score: findrisc.score,
    cvd_risk_colour: cvd.colour,
    sbp: p.sbp,
    dbp: p.dbp,
    has_dm: p.hasDiabetes,
    is_smoker: p.isSmoker,
    bmi,
    waist_cm: p.waistCm,
    age_at_assessment: age,
    combined_risk_level: combined.level,
    referral_made: combined.level !== 'low',
    referral_facility: combined.level !== 'low' ? 'Siaya County Referral Hospital' : null,
    risk_factors: {
      meetsActivity: !p.isSmoker,
      addedSalt: p.sbp >= 140,
      alcohol: p.isSmoker ? 'weekly' : 'none',
      insurance: combined.level === 'high' ? 'none' : 'sha',
      residenceType: 'rural',
    },
    created_at: nowIso(),
  }
}

export async function seedIfEmpty(): Promise<void> {
  const wardCount = await db.wards.count()
  if (wardCount === 0) {
    await db.wards.bulkAdd(SIAYA_WARDS.map((w) => ({ id: newId(), ...w })))
  }

  const userCount = await db.users.count()
  if (userCount > 0) return // already seeded (or real users exist)

  const wards = await db.wards.toArray()
  const wardId = wards[0]?.id ?? null

  // Demo accounts (hashed PINs; salt = user id).
  await db.users.bulkAdd([
    {
      id: DEMO_CHP.id,
      phone: DEMO_CHP.phone,
      role: 'chp',
      name: 'Akinyi (Demo CHP)',
      ward_id: wardId,
      pin_hash: await hashPin(DEMO_CHP.pin, DEMO_CHP.id),
      created_at: nowIso(),
    },
    {
      id: DEMO_SUPERVISOR.id,
      phone: DEMO_SUPERVISOR.phone,
      role: 'supervisor',
      name: 'Otieno (Demo Supervisor)',
      ward_id: wardId,
      pin_hash: await hashPin(DEMO_SUPERVISOR.pin, DEMO_SUPERVISOR.id),
      created_at: nowIso(),
    },
  ])

  // Demo community members + assessments for the CHP.
  for (let i = 0; i < DEMO_PEOPLE.length; i++) {
    const p = DEMO_PEOPLE[i]
    const memberId = newId()
    const member: CommunityMember = {
      id: memberId,
      study_id: p.study_id,
      chp_id: DEMO_CHP.id,
      dob: p.dob,
      sex: p.sex,
      ward_id: wards[i % wards.length]?.id ?? wardId,
      gps_lat: null,
      gps_lng: null,
      consent_at: nowIso(),
      created_at: nowIso(),
    }
    await db.members.add(member)
    await db.memberPii.add({ member_id: memberId, name: p.name, phone: null })
    await db.assessments.add(buildAssessment(p, memberId, DEMO_CHP.id))
  }
}
