import { beforeEach, describe, expect, it } from 'vitest'
import { clientKey, LIMITS, resetRateLimits, takeToken } from '../../../api/_lib/rateLimit'
import roi from '../../../api/gemini/enterprise-roi'

function fakeRes() {
  return {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: undefined as unknown,
    setHeader(k: string, v: string) {
      this.headers[k] = v
      return this
    },
    status(code: number) {
      this.statusCode = code
      return this
    },
    json(b: unknown) {
      this.body = b
      return this
    },
  }
}

describe('rate limiter', () => {
  beforeEach(() => resetRateLimits())

  it('allows up to the limit in a window, then refuses until it resets', () => {
    const limit = { max: 3, windowMs: 1000 }
    const t0 = 1_000_000
    expect([1, 2, 3].map(() => takeToken('k', limit, t0).allowed)).toEqual([true, true, true])
    const blocked = takeToken('k', limit, t0 + 10)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfter).toBe(1)
    expect(takeToken('k', limit, t0 + 1000).allowed).toBe(true)
  })

  it('counts clients separately', () => {
    const limit = { max: 1, windowMs: 60_000 }
    expect(takeToken('a', limit).allowed).toBe(true)
    expect(takeToken('b', limit).allowed).toBe(true)
    expect(takeToken('a', limit).allowed).toBe(false)
  })

  it('reads the client address from the forwarding headers', () => {
    expect(clientKey({ headers: { 'x-forwarded-for': '198.51.100.7, 10.0.0.1' } })).toBe('198.51.100.7')
    expect(clientKey({ headers: { 'x-vercel-forwarded-for': '203.0.113.9' } })).toBe('203.0.113.9')
    expect(clientKey({ socket: { remoteAddress: '192.0.2.1' } })).toBe('192.0.2.1')
    expect(clientKey({})).toBe('unknown')
  })

  it('an endpoint answers 429 with Retry-After once the client exceeds its quota', async () => {
    const req = { method: 'POST', body: {}, headers: { 'x-forwarded-for': '198.51.100.20' }, query: {} }
    const call = async () => {
      const res = fakeRes()
      await (roi as unknown as (q: unknown, r: unknown) => Promise<void>)(req, res)
      return res
    }
    for (let i = 0; i < LIMITS.gemini.max; i++) expect((await call()).statusCode).toBe(200)
    const res = await call()
    expect(res.statusCode).toBe(429)
    expect(res.body).toMatchObject({ error: 'rate_limited' })
    expect(Number(res.headers['Retry-After'])).toBeGreaterThan(0)
  })
})
