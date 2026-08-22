import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db'
import { createMember, deleteMember, saveAssessment, updateMember } from '../repo'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

async function seedMemberWithAssessment() {
  const m = await createMember({
    study_id: 'DUP-001',
    chp_id: 'chp1',
    dob: '1980-01-01',
    sex: 'male',
    ward_id: null,
    name: 'Test Person',
    phone: '0712000000',
    consented: true,
  })
  await saveAssessment({
    member_id: m.id,
    chp_id: 'chp1',
    findrisc_score: 5,
    cvd_risk_colour: 'green',
    combined_risk_level: 'low',
    sbp: 120,
    dbp: 78,
    has_dm: false,
    is_smoker: false,
    bmi: 24,
    waist_cm: 80,
    age_at_assessment: 44,
    referral_made: false,
    referral_facility: null,
  })
  return m
}

describe('updateMember', () => {
  it('fixes a duplicate study id and queues an upsert', async () => {
    const m = await seedMemberWithAssessment()
    await updateMember(m.id, { study_id: 'FIXED-002', name: 'Renamed' })

    const updated = await db.members.get(m.id)
    expect(updated?.study_id).toBe('FIXED-002')
    expect((await db.memberPii.get(m.id))?.name).toBe('Renamed')

    const q = await db.syncQueue.filter((r) => r.row_id === m.id).toArray()
    const upsert = q.find((r) => r.op === 'upsert' && JSON.parse(r.payload).study_id === 'FIXED-002')
    expect(upsert).toBeTruthy()
  })
})

describe('deleteMember', () => {
  it('removes the member, PII, and assessments locally and queues deletes', async () => {
    const m = await seedMemberWithAssessment()
    const aId = (await db.assessments.where('member_id').equals(m.id).first())!.id

    await deleteMember(m.id)

    expect(await db.members.get(m.id)).toBeUndefined()
    expect(await db.memberPii.get(m.id)).toBeUndefined()
    expect(await db.assessments.where('member_id').equals(m.id).count()).toBe(0)

    // Delete ops queued for both the member and its assessment; no leftover
    // upsert for them (superseded).
    const memberQ = await db.syncQueue.filter((r) => r.row_id === m.id).toArray()
    expect(memberQ.some((r) => r.op === 'delete')).toBe(true)
    expect(memberQ.some((r) => r.op === 'upsert' && r.synced_at === null)).toBe(false)

    const assessQ = await db.syncQueue.filter((r) => r.row_id === aId).toArray()
    expect(assessQ.some((r) => r.op === 'delete')).toBe(true)
  })
})
