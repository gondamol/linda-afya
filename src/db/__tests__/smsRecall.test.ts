import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db'
import { normaliseKePhone, wasRecentlySent, SMS_COOLDOWN_DAYS } from '../smsRecall'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('normaliseKePhone', () => {
  it('keeps an already-E.164 number', () => {
    expect(normaliseKePhone('+254700000123')).toBe('+254700000123')
  })
  it('converts a leading-0 local number', () => {
    expect(normaliseKePhone('0700000123')).toBe('+254700000123')
    expect(normaliseKePhone('0112345678')).toBe('+254112345678')
  })
  it('prefixes a bare 254 and a bare 7/1 number', () => {
    expect(normaliseKePhone('254700000123')).toBe('+254700000123')
    expect(normaliseKePhone('700000123')).toBe('+254700000123')
  })
  it('strips spaces, dashes and parentheses', () => {
    expect(normaliseKePhone('0700 000-123')).toBe('+254700000123')
  })
  it('returns null for empty/garbage', () => {
    expect(normaliseKePhone(null)).toBeNull()
    expect(normaliseKePhone('')).toBeNull()
    expect(normaliseKePhone('abc')).toBeNull()
  })
})

describe('wasRecentlySent (cooldown/dedupe)', () => {
  const now = new Date('2026-06-14T00:00:00.000Z')

  it('is false when nothing was sent', async () => {
    expect(await wasRecentlySent('m1', 'rescreen', now)).toBe(false)
  })

  it('is true within the cooldown window, and per-kind', async () => {
    await db.smsLog.add({
      id: 'x',
      member_id: 'm1',
      kind: 'rescreen',
      sent_at: '2026-06-10T00:00:00.000Z', // 4 days ago
    })
    expect(await wasRecentlySent('m1', 'rescreen', now)).toBe(true)
    // A different kind is independent.
    expect(await wasRecentlySent('m1', 'clinic', now)).toBe(false)
    // A different member is independent.
    expect(await wasRecentlySent('m2', 'rescreen', now)).toBe(false)
  })

  it('is false once the cooldown has elapsed', async () => {
    const old = new Date(now.getTime() - (SMS_COOLDOWN_DAYS + 1) * 86_400_000).toISOString()
    await db.smsLog.add({ id: 'y', member_id: 'm1', kind: 'rescreen', sent_at: old })
    expect(await wasRecentlySent('m1', 'rescreen', now)).toBe(false)
  })
})
