import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db'
import { buildAllFhirBundle, dangerCheckToFhirResources } from '../fhir'
import { createMember } from '../repo'
import { saveDangerCheck } from '../dangerChecks'
import type { DangerSignCheck } from '../types'

const check: DangerSignCheck = {
  id: 'chk-1',
  member_id: 'mem-1',
  chp_id: 'chp1',
  assessment_id: null,
  check_date: '2026-11-20T09:15:00.000Z',
  rules_version: 'danger-signs-2026.12',
  pregnancy_status: 'pregnant',
  sbp: 165,
  dbp: 100,
  glucose_value: 90,
  glucose_unit: 'mg/dL',
  glucose_mmol: 5,
  signs: ['severe_headache'],
  level: 'URGENT_REFERRAL',
  reasons: ['preeclampsia_signs', 'preeclampsia_severe_bp'],
  source_ids: ['KE-OB-2026'],
  referral_facility: 'Facility (synthetic)',
  referral_outcome: 'pending',
  outcome_at: null,
  created_at: '2026-11-20T09:16:00.000Z',
}

describe('dangerCheckToFhirResources', () => {
  it('emits observations and an urgent ServiceRequest linked by the check id', () => {
    const rs = dangerCheckToFhirResources(check, 'LA-SYN-1')
    expect(rs.map((r) => r.resourceType)).toEqual(['Observation', 'Observation', 'Observation', 'Observation', 'ServiceRequest'])
    for (const r of rs) expect(r.identifier).toEqual([{ system: 'urn:linda-afya:danger-check', value: 'chk-1' }])

    const sr = rs.find((r) => r.resourceType === 'ServiceRequest')!
    expect(sr).toMatchObject({
      status: 'active',
      intent: 'order',
      priority: 'stat',
      code: { coding: [{ system: 'http://snomed.info/sct', code: '3457005' }] },
      subject: { identifier: { value: 'LA-SYN-1' } },
    })
    if (sr.resourceType === 'ServiceRequest') {
      expect(sr.reasonCode.map((c) => c.coding[0].code)).toEqual(['preeclampsia_signs', 'preeclampsia_severe_bp'])
    }

    const glucose = rs.find((r) => r.resourceType === 'Observation' && r.code.coding[0].code === '41653-7')
    expect(glucose).toMatchObject({ valueQuantity: { value: 90, unit: 'mg/dL' } })
    expect(rs.some((r) => r.resourceType === 'Observation' && r.code.coding[0].code === '82810-3')).toBe(true)
  })

  it('maps level and outcome to priority and status', () => {
    const sr = (c: Partial<DangerSignCheck>) =>
      dangerCheckToFhirResources({ ...check, ...c }, 'X').find((r) => r.resourceType === 'ServiceRequest')
    expect(sr({ level: 'REFER_24H' })).toMatchObject({ priority: 'urgent' })
    expect(sr({ referral_outcome: 'reached_care' })).toMatchObject({ status: 'completed' })
    expect(sr({ level: 'HOME_FOLLOW_UP', referral_outcome: 'not_referred' })).toBeUndefined()
  })

  it('uses the mmol/L LOINC code and skips missing readings', () => {
    const rs = dangerCheckToFhirResources(
      { ...check, glucose_value: 3.1, glucose_unit: 'mmol/L', sbp: null, dbp: null, pregnancy_status: 'not_applicable' },
      'X',
    )
    const codes = rs.flatMap((r) => (r.resourceType === 'Observation' ? [r.code.coding[0].code] : []))
    expect(codes).toEqual(['danger-sign-check', '14743-9'])
  })
})

describe('buildAllFhirBundle with danger checks', () => {
  beforeEach(async () => {
    await db.delete()
    await db.open()
  })

  it('includes danger checks with no PII', async () => {
    const m = await createMember({
      study_id: 'LA-SYN-9',
      chp_id: 'chp1',
      dob: '1990-01-01',
      sex: 'female',
      ward_id: null,
      name: 'Synthetic Person',
      phone: '0700000000',
      consented: true,
    })
    await saveDangerCheck({ member_id: m.id, chp_id: 'chp1', input: { signs: { foot_ulcer: true } } })
    const bundle = await buildAllFhirBundle()
    expect(bundle.entry.some((e) => e.resource.resourceType === 'ServiceRequest')).toBe(true)
    const json = JSON.stringify(bundle)
    expect(json).toContain('LA-SYN-9')
    for (const pii of ['Synthetic Person', '0700000000', '1990-01-01', m.id]) expect(json).not.toContain(pii)
  })
})
