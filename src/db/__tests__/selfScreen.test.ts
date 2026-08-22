import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db'
import { addMonthsIso } from '../longitudinal'
import {
  deleteSelfScreen,
  latestSelfScreen,
  listSelfScreens,
  nextScreenDate,
  saveSelfScreen,
  type NewSelfScreen,
} from '../selfScreen'
import type { RiskBand } from '../../scoring/perCondition'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

function input(worst: RiskBand): NewSelfScreen {
  return {
    dob: '1980-01-01',
    sex: 'female',
    weight: 70,
    height: 165,
    waist: 88,
    is_smoker: false,
    has_diabetes: false,
    on_antihypertensives: false,
    history_high_glucose: false,
    sbp: null,
    dbp: null,
    findrisc_score: 8,
    cvd_colour: 'yellow',
    diabetes_band: 'borderline',
    bp_band: null,
    cvd_band: 'borderline',
    worst_band: worst,
  }
}

describe('nextScreenDate cadence', () => {
  it('is sooner for higher risk bands', () => {
    const from = '2026-01-01T00:00:00.000Z'
    expect(nextScreenDate('low', from)).toBe(addMonthsIso(from, 12))
    expect(nextScreenDate('borderline', from)).toBe(addMonthsIso(from, 6))
    expect(nextScreenDate('raised', from)).toBe(addMonthsIso(from, 3))
    expect(nextScreenDate('high', from)).toBe(addMonthsIso(from, 1))
    expect(nextScreenDate('very_high', from)).toBe(addMonthsIso(from, 1))
  })
})

describe('self-screen storage (local only)', () => {
  it('saves with a derived next_screen_at and lists newest-first', async () => {
    const a = await saveSelfScreen(input('borderline'))
    expect(a.id).toBeTruthy()
    expect(a.next_screen_at).toBe(addMonthsIso(a.created_at, 6))

    const b = await saveSelfScreen(input('high'))
    const list = await listSelfScreens()
    expect(list).toHaveLength(2)
    // Newest first (b saved after a).
    expect(list[0].id).toBe(b.id)
    expect((await latestSelfScreen())?.id).toBe(b.id)
  })

  it('never touches the synced tables (self-screens are device-only)', async () => {
    await saveSelfScreen(input('low'))
    expect(await db.syncQueue.count()).toBe(0)
    expect(await db.assessments.count()).toBe(0)
    expect(await db.members.count()).toBe(0)
  })

  it('deletes a self-screen', async () => {
    const a = await saveSelfScreen(input('raised'))
    await deleteSelfScreen(a.id)
    expect(await listSelfScreens()).toHaveLength(0)
  })
})
