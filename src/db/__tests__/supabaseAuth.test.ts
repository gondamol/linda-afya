import { describe, expect, it } from 'vitest'
import { derivedPassword, syntheticEmail } from '../supabaseAuth'
import { mapForCloud } from '../sync'

const DOMAIN = (import.meta.env.VITE_CHP_EMAIL_DOMAIN as string | undefined) || 'chp.linda-afya.app'

describe('supabaseAuth — synthetic credentials', () => {
  it('builds a stable, valid synthetic email from the phone digits', () => {
    expect(syntheticEmail('0700 000 001')).toBe(`0700000001@${DOMAIN}`)
    expect(syntheticEmail('+254700000001')).toBe(`254700000001@${DOMAIN}`)
  })

  it('derives a deterministic password of adequate length', () => {
    const a = derivedPassword('0700000001', '1234')
    const b = derivedPassword('0700000001', '1234')
    expect(a).toBe(b)
    expect(a.length).toBeGreaterThanOrEqual(6)
    expect(derivedPassword('0700000001', '1234')).not.toBe(derivedPassword('0700000001', '9999'))
  })
})

describe('mapForCloud — identity mapping for RLS', () => {
  const uid = 'auth-uid-123'

  it('rewrites the users row id to the Supabase uid and nulls ward_id', () => {
    expect(
      mapForCloud('users', { id: 'local-1', phone: '0700000001', role: 'chp', ward_id: 'w-local' }, uid),
    ).toEqual({ id: uid, phone: '0700000001', role: 'chp', ward_id: null })
  })

  it('rewrites chp_id (and nulls member ward_id) to the Supabase uid', () => {
    const m = mapForCloud('community_members', { id: 'm1', chp_id: 'local-1', ward_id: 'w-local' }, uid)
    expect(m.chp_id).toBe(uid)
    expect(m.ward_id).toBeNull()
    expect(mapForCloud('assessments', { id: 'a1', chp_id: 'local-1', member_id: 'm1' }, uid)).toEqual({
      id: 'a1',
      chp_id: uid,
      member_id: 'm1',
    })
  })

  it('leaves other tables untouched', () => {
    const ward = { id: 'w1', name: 'Siaya Township' }
    expect(mapForCloud('wards', ward, uid)).toEqual(ward)
  })
})
