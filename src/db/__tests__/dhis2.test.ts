import { describe, expect, it } from 'vitest'
import { buildWardCounts, currentPeriod } from '../dhis2'
import type { Assessment, CommunityMember } from '../types'
import type { CombinedRiskLevel } from '../../scoring/types'

let seq = 0
function member(id: string, ward_id: string | null): CommunityMember {
  return {
    id,
    study_id: `STUDY-${id}`,
    chp_id: 'chp1',
    dob: '1975-01-01',
    sex: 'female',
    ward_id,
    gps_lat: null,
    gps_lng: null,
    consent_at: null,
    created_at: '2026-01-01',
  }
}
function visit(memberId: string, level: CombinedRiskLevel, extra: Partial<Assessment> = {}): Assessment {
  seq += 1
  return {
    id: `a${seq}`,
    member_id: memberId,
    chp_id: 'chp1',
    assessment_date: `2026-06-1${seq}T00:00:00.000Z`,
    instrument_version: 'test',
    findrisc_score: 6,
    cvd_risk_colour: 'green',
    sbp: 120,
    dbp: 78,
    has_dm: false,
    is_smoker: false,
    bmi: 25,
    waist_cm: 85,
    age_at_assessment: 51,
    combined_risk_level: level,
    referral_made: false,
    referral_facility: null,
    created_at: '2026-06-01',
    ...extra,
  }
}

const wardNames = new Map([
  ['w1', 'Karemo'],
  ['w2', 'Alego'],
])

describe('buildWardCounts', () => {
  it('uses the given period and currentPeriod() is YYYYMM', () => {
    const out = buildWardCounts([], [], wardNames, '202606')
    expect(out.period).toBe('202606')
    expect(out.wards).toEqual([])
    expect(currentPeriod(new Date('2026-06-14T00:00:00Z'))).toBe('202606')
  })

  it('groups de-identified counts per ward with the cascade funnel', () => {
    const members = [member('m1', 'w1'), member('m2', 'w1'), member('m3', 'w2')]
    const assessments = [
      // w1: m1 high + referred; m2 on BP meds & controlled
      visit('m1', 'high', { referral_made: true }),
      visit('m2', 'elevated', { outcomes: { onBpMeds: true }, sbp: 130, dbp: 80 }),
      // w2: m3 screened only
      visit('m3', 'low'),
    ]
    const out = buildWardCounts(members, assessments, wardNames, '202606')
    const w1 = out.wards.find((w) => w.ward_id === 'w1')!
    const w2 = out.wards.find((w) => w.ward_id === 'w2')!
    expect(w1.ward_name).toBe('Karemo')
    expect(w1.screened).toBe(2)
    expect(w1.high_risk).toBe(1) // only m1 latest is high
    // Monotonic funnel: m1 reached "referred", m2 reached "controlled" (which is
    // >= referred), so both count toward referred/linked.
    expect(w1.referred).toBe(2)
    expect(w1.treated).toBe(1) // m2 on meds
    expect(w1.controlled).toBe(1) // m2 controlled BP
    expect(w2.screened).toBe(1)
    expect(w2.referred).toBe(0)
    // Funnel is monotonic within a ward.
    expect(w1.screened).toBeGreaterThanOrEqual(w1.referred)
    expect(w1.referred).toBeGreaterThanOrEqual(w1.treated)
    expect(w1.treated).toBeGreaterThanOrEqual(w1.controlled)
    // No PII / study_id leaks into the payload.
    const str = JSON.stringify(out)
    expect(str).not.toContain('STUDY-')
    expect(str).not.toContain('m1')
  })

  it('buckets members with no ward under empty ward id', () => {
    const out = buildWardCounts([member('m9', null)], [visit('m9', 'low')], wardNames, '202606')
    expect(out.wards).toHaveLength(1)
    expect(out.wards[0].ward_id).toBe('')
    expect(out.wards[0].screened).toBe(1)
  })
})
