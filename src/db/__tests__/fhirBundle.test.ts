import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db'
import { buildAllFhirBundle } from '../fhir'
import { createMember, saveAssessment } from '../repo'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

async function seedOne() {
  const m = await createMember({
    study_id: 'KAR-ABC123',
    chp_id: 'chp1',
    dob: '1975-01-01',
    sex: 'female',
    ward_id: null,
    name: 'Jane Achieng', // PII — must NOT appear in the bundle
    phone: '+254700000001',
    national_id: '12345678',
    gps_lat: null,
    gps_lng: null,
    consented: true,
  })
  await saveAssessment({
    member_id: m.id,
    chp_id: 'chp1',
    findrisc_score: 11,
    cvd_risk_colour: 'orange',
    combined_risk_level: 'high',
    sbp: 150,
    dbp: 95,
    has_dm: true,
    is_smoker: false,
    bmi: 31,
    waist_cm: 104,
    age_at_assessment: 51,
    referral_made: true,
    referral_facility: 'Siaya CRH',
    assessment_date: '2026-06-13T08:00:00.000Z',
  })
  return m
}

describe('buildAllFhirBundle', () => {
  it('returns an empty collection bundle when there is no data', async () => {
    const bundle = await buildAllFhirBundle()
    expect(bundle.resourceType).toBe('Bundle')
    expect(bundle.type).toBe('collection')
    expect(bundle.entry).toHaveLength(0)
  })

  it('merges every assessment into one bundle keyed on study_id, with NO PII', async () => {
    const m = await seedOne()
    const bundle = await buildAllFhirBundle()
    expect(bundle.entry.length).toBeGreaterThan(0)
    const str = JSON.stringify(bundle)
    // Subject is the study id...
    expect(str).toContain('KAR-ABC123')
    // ...and no direct identifier leaks.
    expect(str).not.toContain('Jane Achieng')
    expect(str).not.toContain('+254700000001')
    expect(str).not.toContain('12345678')
    // member uuid is an internal key, not a subject reference in FHIR output
    expect(str).not.toContain(m.id)
  })

  it('grows when a second member is added', async () => {
    await seedOne()
    const first = (await buildAllFhirBundle()).entry.length
    await seedOne()
    const second = (await buildAllFhirBundle()).entry.length
    expect(second).toBe(first * 2)
  })
})
