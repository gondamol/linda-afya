// Africa's Talking inbound / delivery webhook — honours STOP/START replies.
// AT POSTs inbound SMS as form fields (from, text). We log it and toggle the
// sender's consent: STOP/ACHA → opt out, START/ANZA → opt back in.
//
// AT does not sign callbacks, so the callback URL registered with AT carries a
// shared secret: https://<host>/api/sms/inbound?token=<SMS_INBOUND_SECRET>.
// Requests without the right token are rejected before anything is read or
// written; with no secret configured the endpoint refuses all requests.
//
// Required server env: SUPABASE_URL (or VITE_), SUPABASE_SERVICE_ROLE_KEY,
// SMS_INBOUND_SECRET (at least 16 characters).

import { createClient } from '@supabase/supabase-js'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { parseSmsCommand } from '../../src/lib/smsCommands.js'
import { checkWebhookToken } from '../_lib/webhookAuth.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }
  const auth = checkWebhookToken(req, process.env.SMS_INBOUND_SECRET)
  if (auth !== 'ok') {
    res.status(auth === 'not_configured' ? 503 : 401).json({ error: auth })
    return
  }
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    res.status(503).json({ error: 'not_configured' })
    return
  }

  const body = (req.body ?? {}) as Record<string, unknown>
  const phone = String(body.from ?? body.phoneNumber ?? '').trim()
  const text = String(body.text ?? '').trim()
  if (!phone || !text) {
    res.status(400).json({ error: 'invalid_request' })
    return
  }

  const db = createClient(url, serviceKey, { auth: { persistSession: false } })
  await db.from('sms_inbound').insert({ phone, text })

  const command = parseSmsCommand(text)
  if (command === 'stop') {
    await db
      .from('sms_consents')
      .update({ stopped_at: new Date().toISOString(), opted_in: false })
      .eq('phone', phone)
  } else if (command === 'start') {
    await db
      .from('sms_consents')
      .update({ stopped_at: null, opted_in: true })
      .eq('phone', phone)
  }

  res.status(200).json({ ok: true, command })
}
