// Vercel serverless function — CHP-side SMS relay (Africa's Talking).
//
// PRIVACY-CRITICAL: community-member phone numbers live ONLY on the CHP's device
// (the local-only `memberPii` table — never synced, never exported). This relay
// is a STATELESS pass-through that holds only the Africa's Talking secret: the
// device passes the recipient number(s) in the request body, we forward to AT,
// and we NEVER log or persist the number. So no community-member PII is ever
// stored server-side. The caller must be an authenticated Supabase user (a CHP).
//
// Required server env (Vercel project settings — never VITE_ prefixed):
//   AT_API_KEY        Africa's Talking API key
//   AT_USERNAME       AT username ("sandbox" for testing)
//   AT_SENDER_ID      (optional) registered alphanumeric sender ID / short code
//   AT_BASE_URL       (optional) default https://api.africastalking.com/version1
//   SUPABASE_URL (or VITE_SUPABASE_URL) + SUPABASE_ANON_KEY (or VITE_SUPABASE_ANON_KEY)
// Returns 503 when AT is unconfigured so the client degrades gracefully.

import { createClient } from '@supabase/supabase-js'
import type { VercelRequest, VercelResponse } from '@vercel/node'

const MAX_RECIPIENTS = 50
const MAX_MESSAGE = 320 // up to two GSM-7 segments

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }

  const apiKey = process.env.AT_API_KEY
  const username = process.env.AT_USERNAME
  if (!apiKey || !username) {
    res.status(503).json({ error: 'sms_not_configured' })
    return
  }

  // Caller must be an authenticated Supabase user (a CHP). Verify the bearer
  // token with the anon key (a getUser round-trip) — no service role needed.
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!url || !anonKey || !token) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }
  const sb = createClient(url, anonKey, { auth: { persistSession: false } })
  const { data: userData, error: authErr } = await sb.auth.getUser(token)
  if (authErr || !userData?.user) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }

  const body = (req.body ?? {}) as { to?: unknown; message?: unknown }
  const to = Array.isArray(body.to)
    ? body.to.filter((x): x is string => typeof x === 'string' && /^\+?\d{7,15}$/.test(x.trim()))
    : []
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  if (to.length === 0 || to.length > MAX_RECIPIENTS || !message || message.length > MAX_MESSAGE) {
    res.status(400).json({ error: 'invalid_request' })
    return
  }

  const baseUrl = process.env.AT_BASE_URL || 'https://api.africastalking.com/version1'
  const senderId = process.env.AT_SENDER_ID
  const params = new URLSearchParams()
  params.set('username', username)
  params.set('to', to.join(','))
  params.set('message', message)
  if (senderId) params.set('from', senderId)

  try {
    const atResp = await fetch(`${baseUrl}/messaging`, {
      method: 'POST',
      headers: {
        apiKey,
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: params.toString(),
    })
    const data = await atResp.json().catch(() => ({}))
    // Return AT's recipient summary to the SAME caller that supplied the numbers
    // (nothing is logged or stored here).
    res.status(atResp.ok ? 200 : 502).json({ ok: atResp.ok, recipients: to.length, at: data })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown_error'
    res.status(502).json({ error: 'sms_error', message: msg })
  }
}
