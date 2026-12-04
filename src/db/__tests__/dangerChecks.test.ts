import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db'
import { createMember, deleteMember } from '../repo'
import {
  listDangerChecksByMember,
  pendingDangerReferrals,
  saveDangerCheck,
  setReferralOutcome,
} from '../dangerChecks'
import { RULES_VERSION } from '../../scoring/dangerSigns'
import { mapForCloud } from '../sync'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

async function member() {
  return createMember({
    study_id: 'LA-TEST-001',
    chp_id: 'chp1',
    dob: '1975-01-01',
    sex: 'female',
    ward_id: null,
    name: 'Synthetic Person',
    phone: '0700000000',
    consented: true,
  })
}

describe('saveDangerCheck', () => {
  it('computes the level from the rules and queues an upsert', async () => {
    const m = await member()
    const c = await saveDangerCheck({
      member_id: m.id,
      chp_id: 'chp1',
      input: {
        signs: { sweating: true, chest_pain: false },
        glucose: { value: 60, unit: 'mg/dL' },
        pregnancyStatus: 'not_pregnant',
        sex: 'female',
      },
    })
    expect(c.level).toBe('URGENT_REFERRAL')
    expect(c.signs).toEqual(['sweating'])
    expect(c.reasons).toEqual(['hypo_symptoms', 'hypo_reading'])
    expect(c.glucose_mmol).toBe(3.3)
    expect(c.rules_version).toBe(RULES_VERSION)
    expect(c.referral_outcome).toBe('pending')

    const q = await db.syncQueue.filter((r) => r.row_id === c.id).toArray()
    expect(q).toHaveLength(1)
    expect(q[0]).toMatchObject({ table_name: 'danger_sign_checks', op: 'upsert' })
  })

  it('stores no PII', async () => {
    const m = await member()
    const c = await saveDangerCheck({ member_id: m.id, chp_id: 'chp1', input: { signs: {} } })
    const json = JSON.stringify(c)
    expect(json).not.toContain('Synthetic Person')
    expect(json).not.toContain('0700000000')
  })

  it('home follow-up is not a referral', async () => {
    const m = await member()
    const c = await saveDangerCheck({
      member_id: m.id,
      chp_id: 'chp1',
      input: { signs: {}, pregnancyStatus: 'not_pregnant', sex: 'female', sbp: 120, dbp: 80 },
    })
    expect(c.level).toBe('HOME_FOLLOW_UP')
    expect(c.referral_outcome).toBe('not_referred')
    expect(c.glucose_value).toBeNull()
  })

  it('drops a non-numeric glucose reading', async () => {
    const m = await member()
    const c = await saveDangerCheck({
      member_id: m.id,
      chp_id: 'chp1',
      input: { signs: {}, glucose: { value: Number.NaN, unit: 'mmol/L' } },
    })
    expect(c.glucose_value).toBeNull()
    expect(c.glucose_unit).toBeNull()
  })
})

describe('referral follow-up', () => {
  it('lists pending referrals urgent-first, then oldest, and clears them on outcome', async () => {
    const m = await member()
    const later24h = await saveDangerCheck({
      member_id: m.id,
      chp_id: 'chp1',
      check_date: '2026-11-02T08:00:00.000Z',
      input: { signs: {}, glucose: { value: 20, unit: 'mmol/L' }, pregnancyStatus: 'not_pregnant', sex: 'female' },
    })
    const urgent = await saveDangerCheck({
      member_id: m.id,
      chp_id: 'chp1',
      check_date: '2026-11-03T08:00:00.000Z',
      input: { signs: { foot_ulcer: true } },
    })
    const early24h = await saveDangerCheck({
      member_id: m.id,
      chp_id: 'chp1',
      check_date: '2026-11-01T08:00:00.000Z',
      input: { signs: {}, glucose: { value: 19, unit: 'mmol/L' }, pregnancyStatus: 'not_pregnant', sex: 'female' },
    })
    await saveDangerCheck({ member_id: m.id, chp_id: 'chp2', input: { signs: { foot_ulcer: true } } })

    expect((await pendingDangerReferrals('chp1')).map((c) => c.id)).toEqual([urgent.id, early24h.id, later24h.id])

    await setReferralOutcome(urgent.id, 'reached_care')
    const after = await db.dangerChecks.get(urgent.id)
    expect(after?.referral_outcome).toBe('reached_care')
    expect(after?.outcome_at).toBeTruthy()
    expect((await pendingDangerReferrals('chp1')).map((c) => c.id)).toEqual([early24h.id, later24h.id])
  })

  it('lists a member’s checks newest first', async () => {
    const m = await member()
    await saveDangerCheck({ member_id: m.id, chp_id: 'chp1', check_date: '2026-10-01T00:00:00.000Z', input: { signs: {} } })
    await saveDangerCheck({ member_id: m.id, chp_id: 'chp1', check_date: '2026-11-01T00:00:00.000Z', input: { signs: {} } })
    const rows = await listDangerChecksByMember(m.id)
    expect(rows.map((r) => r.check_date)).toEqual(['2026-11-01T00:00:00.000Z', '2026-10-01T00:00:00.000Z'])
  })

  it('ignores an outcome for an unknown check', async () => {
    await expect(setReferralOutcome('nope', 'reached_care')).resolves.toBeUndefined()
  })
})

describe('deleteMember cascades to danger checks', () => {
  it('removes checks locally and queues deletes', async () => {
    const m = await member()
    const c = await saveDangerCheck({ member_id: m.id, chp_id: 'chp1', input: { signs: { chest_pain: true } } })
    await deleteMember(m.id)
    expect(await db.dangerChecks.get(c.id)).toBeUndefined()
    const q = await db.syncQueue.filter((r) => r.row_id === c.id).toArray()
    expect(q.map((r) => r.op)).toEqual(['delete'])
  })
})

describe('mapForCloud', () => {
  it('rewrites chp_id for danger checks', () => {
    expect(mapForCloud('danger_sign_checks', { id: 'x', chp_id: 'local' }, 'cloud')).toEqual({ id: 'x', chp_id: 'cloud' })
  })
})
