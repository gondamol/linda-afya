import { describe, expect, it } from 'vitest'
import { assessmentToFhirBundle } from '../fhir'
import { ageFromDob } from '../ids'
import { INSTRUMENT_VERSION, type Assessment } from '../types'

const sample: Assessment = {
  id: 'a1',
  member_id: 'm1',
  chp_id: 'c1',
  assessment_date: '2026-06-13T08:00:00.000Z',
  instrument_version: INSTRUMENT_VERSION,
  findrisc_score: 11,
  cvd_risk_colour: 'orange',
  sbp: 150,
  dbp: 95,
  has_dm: true,
  is_smoker: false,
  bmi: 31.2,
  waist_cm: 104,
  age_at_assessment: 58,
  combined_risk_level: 'high',
  referral_made: true,
  referral_facility: 'Siaya County Referral Hospital',
  created_at: '2026-06-13T08:00:00.000Z',
}

describe('assessmentToFhirBundle', () => {
  const bundle = assessmentToFhirBundle(sample, 'STUDY-0007')

  it('produces a FHIR collection Bundle', () => {
    expect(bundle.resourceType).toBe('Bundle')
    expect(bundle.type).toBe('collection')
  })

  it('uses the study id (not PII) as the subject identifier', () => {
    const obs = bundle.entry[0].resource
    expect(obs.subject.identifier.value).toBe('STUDY-0007')
    expect(JSON.stringify(bundle)).not.toContain('m1' /* member uuid leaks nothing PII anyway */)
  })

  it('includes FINDRISC, CVD, BMI, waist, and BP observations', () => {
    const bundleStr = JSON.stringify(bundle)
    expect(bundleStr).toContain('Simplified Kenyan FINDRISC')
    expect(bundleStr).toContain('WHO/ISH 10-year CVD risk')
    expect(bundleStr).toContain('39156-5') // BMI LOINC
    expect(bundleStr).toContain('8280-0') // waist LOINC
    expect(bundleStr).toContain('85354-9') // BP panel LOINC
    expect(bundle.entry).toHaveLength(5)
  })

  it('omits BP observation when SBP not measured', () => {
    const noBp = assessmentToFhirBundle({ ...sample, sbp: null, dbp: null }, 'STUDY-0007')
    expect(noBp.entry).toHaveLength(4)
  })
})

describe('ageFromDob', () => {
  it('computes whole-year age', () => {
    expect(ageFromDob('1970-06-13', new Date('2026-06-13'))).toBe(56)
  })
  it('handles birthday not yet reached this year', () => {
    expect(ageFromDob('1970-12-31', new Date('2026-06-13'))).toBe(55)
  })
})
