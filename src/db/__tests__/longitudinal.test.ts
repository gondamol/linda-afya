import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db'
import { generateStudyId, isoToLocalInput, localInputToIso } from '../ids'
import { createMember, findMembers, saveAssessment, updateMember } from '../repo'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

function baseAssessment(memberId: string) {
  return {
    member_id: memberId,
    chp_id: 'chp1',
    findrisc_score: 5,
    cvd_risk_colour: 'green' as const,
    combined_risk_level: 'low' as const,
    sbp: 120,
    dbp: 78,
    has_dm: false,
    is_smoker: false,
    bmi: 24,
    waist_cm: 80,
    age_at_assessment: 44,
    referral_made: false,
    referral_facility: null,
  }
}

describe('generateStudyId', () => {
  it('uses a ward prefix and a 6-char body', () => {
    const id = generateStudyId('Karemo')
    expect(id).toMatch(/^KAR-[A-Z2-9]{6}$/)
  })

  it('defaults to AR when no ward is given', () => {
    expect(generateStudyId()).toMatch(/^LA-[A-Z2-9]{6}$/)
  })

  it('is collision-resistant across many draws', () => {
    const ids = new Set(Array.from({ length: 500 }, () => generateStudyId('Test')))
    expect(ids.size).toBe(500)
  })
})

describe('datetime-local round-trip', () => {
  it('converts an ISO timestamp to a local input and back', () => {
    const iso = '2026-06-13T09:30:00.000Z'
    const local = isoToLocalInput(iso)
    expect(local).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
    // Round-trips to the same minute.
    expect(localInputToIso(local).slice(0, 16)).toBe(new Date(iso).toISOString().slice(0, 16))
  })
})

describe('national_id (local-only PII)', () => {
  it('persists national_id on create and never enqueues it for sync', async () => {
    const m = await createMember({
      study_id: 'AR-AAAAAA',
      chp_id: 'chp1',
      dob: '1980-01-01',
      sex: 'male',
      ward_id: null,
      name: 'Member 00100',
      phone: '0700000100',
      national_id: '12345678',
      consented: true,
    })
    expect((await db.memberPii.get(m.id))?.national_id).toBe('12345678')
    // The queued community_members payload must not carry any PII.
    const q = await db.syncQueue.filter((r) => r.row_id === m.id).toArray()
    const payload = JSON.parse(q[0].payload)
    expect(payload.national_id).toBeUndefined()
    expect(payload.name).toBeUndefined()
    expect(payload.phone).toBeUndefined()
  })

  it('updates national_id via updateMember', async () => {
    const m = await createMember({
      study_id: 'AR-BBBBBB',
      chp_id: 'chp1',
      dob: '1980-01-01',
      sex: 'female',
      ward_id: null,
      name: 'No ID',
      phone: null,
      consented: true,
    })
    await updateMember(m.id, { national_id: '99887766' })
    expect((await db.memberPii.get(m.id))?.national_id).toBe('99887766')
  })
})

describe('findMembers', () => {
  it('matches by cord, name, phone, and national ID; empty query returns all', async () => {
    await createMember({
      study_id: 'AR-CORD01',
      chp_id: 'chp1',
      dob: '1980-01-01',
      sex: 'male',
      ward_id: null,
      name: 'Member 00101',
      phone: '0700000101',
      national_id: '30303030',
      consented: true,
    })
    await createMember({
      study_id: 'AR-CORD02',
      chp_id: 'chp1',
      dob: '1990-01-01',
      sex: 'female',
      ward_id: null,
      name: 'Member 00102',
      phone: '0700000102',
      national_id: '40404040',
      consented: true,
    })

    expect((await findMembers('chp1', '')).length).toBe(2)
    expect((await findMembers('chp1', 'cord01')).map((h) => h.member.study_id)).toEqual(['AR-CORD01'])
    expect((await findMembers('chp1', 'member 00101')).length).toBe(1)
    expect((await findMembers('chp1', '0700000102')).map((h) => h.pii?.name)).toEqual(['Member 00102'])
    expect((await findMembers('chp1', '40404040')).length).toBe(1)
    expect((await findMembers('chp1', 'nomatch')).length).toBe(0)
  })

  it('scopes results to the requesting CHP', async () => {
    await createMember({
      study_id: 'AR-MINE',
      chp_id: 'chp1',
      dob: '1980-01-01',
      sex: 'male',
      ward_id: null,
      name: 'Mine',
      phone: null,
      consented: true,
    })
    await createMember({
      study_id: 'AR-THEIRS',
      chp_id: 'chp2',
      dob: '1980-01-01',
      sex: 'male',
      ward_id: null,
      name: 'Theirs',
      phone: null,
      consented: true,
    })
    const hits = await findMembers('chp1', '')
    expect(hits.map((h) => h.member.study_id)).toEqual(['AR-MINE'])
  })
})

describe('saveAssessment interview time', () => {
  it('stores a backdated interview time while keeping created_at as the save time', async () => {
    const m = await createMember({
      study_id: 'AR-TIME01',
      chp_id: 'chp1',
      dob: '1980-01-01',
      sex: 'male',
      ward_id: null,
      name: 'Backdated',
      phone: null,
      consented: true,
    })
    const backdated = '2026-01-15T08:00:00.000Z'
    const a = await saveAssessment({ ...baseAssessment(m.id), assessment_date: backdated })
    expect(a.assessment_date).toBe(backdated)
    expect(a.created_at).not.toBe(backdated)
  })

  it('defaults the interview time to now when omitted', async () => {
    const m = await createMember({
      study_id: 'AR-TIME02',
      chp_id: 'chp1',
      dob: '1980-01-01',
      sex: 'male',
      ward_id: null,
      name: 'Now',
      phone: null,
      consented: true,
    })
    const a = await saveAssessment(baseAssessment(m.id))
    expect(a.assessment_date).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })
})

describe('longitudinal repeat visits', () => {
  it('accumulates multiple dated assessments under one member, newest first', async () => {
    const m = await createMember({
      study_id: 'AR-LONG01',
      chp_id: 'chp1',
      dob: '1980-01-01',
      sex: 'male',
      ward_id: null,
      name: 'Repeat',
      phone: null,
      consented: true,
    })
    await saveAssessment({ ...baseAssessment(m.id), assessment_date: '2026-01-01T08:00:00.000Z' })
    await saveAssessment({ ...baseAssessment(m.id), assessment_date: '2026-03-01T08:00:00.000Z' })
    await saveAssessment({ ...baseAssessment(m.id), assessment_date: '2026-02-01T08:00:00.000Z' })

    const visits = await db.assessments
      .where('member_id')
      .equals(m.id)
      .reverse()
      .sortBy('assessment_date')
    expect(visits.length).toBe(3)
    expect(visits.map((v) => v.assessment_date.slice(0, 10))).toEqual([
      '2026-03-01',
      '2026-02-01',
      '2026-01-01',
    ])
  })
})
