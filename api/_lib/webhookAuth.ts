// Shared-secret check for inbound webhooks (Africa's Talking SMS callbacks).
//
// Africa's Talking does not sign its callbacks, so the callback URL registered
// in the AT dashboard carries a secret token: /api/sms/inbound?token=<secret>.
// The token may also arrive in an `x-webhook-token` header (for proxies or
// tests). The comparison is constant-time. With no secret configured the
// endpoint refuses every request (fail closed) instead of running open.

import { createHash, timingSafeEqual } from 'node:crypto'

export type WebhookAuth = 'ok' | 'not_configured' | 'unauthorized'

const digest = (s: string) => createHash('sha256').update(s, 'utf8').digest()

/** Constant-time string equality (hashing first makes lengths equal). */
export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(digest(a), digest(b))
}

interface ReqLike {
  query?: Record<string, string | string[] | undefined>
  headers?: Record<string, string | string[] | undefined>
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export function checkWebhookToken(req: ReqLike, secret: string | undefined): WebhookAuth {
  if (!secret || secret.length < 16) return 'not_configured'
  const token = first(req.query?.token) || first(req.headers?.['x-webhook-token'])
  if (!token) return 'unauthorized'
  return safeEqual(token, secret) ? 'ok' : 'unauthorized'
}
