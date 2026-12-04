// Per-client request quota for the public AI endpoints.
//
// A fixed-window counter keyed by client IP and route group. It lives in the
// function instance's memory: Fluid Compute reuses instances, so this caps
// bursts from one client on a warm instance, but it is not a global quota
// (separate instances and regions count separately). Pair it with a Vercel
// WAF rate-limit rule on /api/* for a platform-wide limit; see README.
//
// The limits only bound cost and abuse. Every endpoint already works without
// a model (offline fallback), so a 429 never blocks screening or referral.

export interface Limit {
  /** Requests allowed per window. */
  max: number
  /** Window length in milliseconds. */
  windowMs: number
}

/** Requests per client per minute, by route group. */
export const LIMITS: Record<string, Limit> = {
  coach: { max: 20, windowMs: 60_000 },
  guidance: { max: 30, windowMs: 60_000 },
  gemini: { max: 20, windowMs: 60_000 },
}

interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()
/** Upper bound on tracked clients so the map cannot grow without limit. */
const MAX_KEYS = 10_000

interface ReqLike {
  headers?: Record<string, string | string[] | undefined>
  socket?: { remoteAddress?: string }
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

/** Client IP as Vercel reports it (left-most forwarded address). */
export function clientKey(req: ReqLike): string {
  const h = req.headers ?? {}
  const fwd = first(h['x-vercel-forwarded-for']) || first(h['x-forwarded-for']) || first(h['x-real-ip'])
  return fwd.split(',')[0].trim() || req.socket?.remoteAddress || 'unknown'
}

export interface RateResult {
  allowed: boolean
  remaining: number
  /** Seconds until the window resets. */
  retryAfter: number
}

export function takeToken(key: string, limit: Limit, now = Date.now()): RateResult {
  let b = buckets.get(key)
  if (!b || now >= b.resetAt) {
    if (!b && buckets.size >= MAX_KEYS) {
      for (const [k, v] of buckets) if (now >= v.resetAt) buckets.delete(k)
      if (buckets.size >= MAX_KEYS) buckets.delete(buckets.keys().next().value as string)
    }
    b = { count: 0, resetAt: now + limit.windowMs }
    buckets.set(key, b)
  }
  b.count += 1
  return {
    allowed: b.count <= limit.max,
    remaining: Math.max(0, limit.max - b.count),
    retryAfter: Math.max(1, Math.ceil((b.resetAt - now) / 1000)),
  }
}

interface ResLike {
  setHeader(name: string, value: string): unknown
  status(code: number): { json(body: unknown): unknown }
}

/** Applies the group's quota. Returns false after sending a 429. */
export function enforceRateLimit(req: ReqLike, res: ResLike, group: keyof typeof LIMITS): boolean {
  const limit = LIMITS[group]
  const r = takeToken(`${group}:${clientKey(req)}`, limit)
  res.setHeader('X-RateLimit-Limit', String(limit.max))
  res.setHeader('X-RateLimit-Remaining', String(r.remaining))
  if (r.allowed) return true
  res.setHeader('Retry-After', String(r.retryAfter))
  res.status(429).json({ error: 'rate_limited', retryAfter: r.retryAfter })
  return false
}

/** Test hook. */
export function resetRateLimits() {
  buckets.clear()
}
