import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { checkWebhookToken, safeEqual } from '../../../api/_lib/webhookAuth'

const db = vi.hoisted(() => ({ calls: [] as string[] }))
vi.mock('@supabase/supabase-js', () => {
  const chain = (table: string) => ({
    insert: async () => {
      db.calls.push(`insert:${table}`)
      return { error: null }
    },
    update: () => ({
      eq: async () => {
        db.calls.push(`update:${table}`)
        return { error: null }
      },
    }),
  })
  return { createClient: () => ({ from: chain }) }
})

const { default: inbound } = await import('../../../api/sms/inbound')

const SECRET = 'synthetic-secret-0123456789'

function call(req: { method?: string; query?: Record<string, string>; headers?: Record<string, string>; body?: unknown }) {
  const res = {
    statusCode: 0,
    payload: undefined as unknown,
    status(code: number) {
      this.statusCode = code
      return this
    },
    json(p: unknown) {
      this.payload = p
      return this
    },
  }
  return (inbound as unknown as (q: unknown, r: typeof res) => Promise<void>)(
    { method: 'POST', query: {}, headers: {}, ...req },
    res,
  ).then(() => res)
}

describe('webhook token check', () => {
  it('compares in constant time and handles different lengths', () => {
    expect(safeEqual('abc', 'abc')).toBe(true)
    expect(safeEqual('abc', 'abcd')).toBe(false)
    expect(safeEqual('', 'x')).toBe(false)
  })

  it('fails closed without a (long enough) secret', () => {
    expect(checkWebhookToken({ query: { token: 'x' } }, undefined)).toBe('not_configured')
    expect(checkWebhookToken({ query: { token: 'short' } }, 'short')).toBe('not_configured')
  })

  it('accepts the token from the query or the header', () => {
    expect(checkWebhookToken({ query: { token: SECRET } }, SECRET)).toBe('ok')
    expect(checkWebhookToken({ headers: { 'x-webhook-token': SECRET } }, SECRET)).toBe('ok')
    expect(checkWebhookToken({ query: { token: SECRET + 'x' } }, SECRET)).toBe('unauthorized')
    expect(checkWebhookToken({}, SECRET)).toBe('unauthorized')
  })
})

describe('/api/sms/inbound', () => {
  beforeEach(() => {
    db.calls = []
    vi.stubEnv('SUPABASE_URL', 'https://example.invalid')
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'synthetic-service-key')
    vi.stubEnv('SMS_INBOUND_SECRET', SECRET)
  })
  afterEach(() => vi.unstubAllEnvs())

  const body = { from: '+254700000101', text: 'STOP' }

  it('rejects a missing or wrong token without touching the database', async () => {
    expect((await call({ body })).statusCode).toBe(401)
    expect((await call({ body, query: { token: 'wrong-token-0000000000' } })).statusCode).toBe(401)
    expect(db.calls).toEqual([])
  })

  it('refuses everything when no secret is configured', async () => {
    vi.stubEnv('SMS_INBOUND_SECRET', '')
    const res = await call({ body, query: { token: SECRET } })
    expect(res.statusCode).toBe(503)
    expect(db.calls).toEqual([])
  })

  it('processes STOP with the right token', async () => {
    const res = await call({ body, query: { token: SECRET } })
    expect(res.statusCode).toBe(200)
    expect(res.payload).toEqual({ ok: true, command: 'stop' })
    expect(db.calls).toEqual(['insert:sms_inbound', 'update:sms_consents'])
  })

  it('still rejects non-POST requests', async () => {
    expect((await call({ method: 'GET', query: { token: SECRET } })).statusCode).toBe(405)
  })
})
