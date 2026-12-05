// Scheduled SMS reminder dispatcher (Vercel Cron) — Path B, CONSUMERS ONLY.
// Finds public self-screens whose re-screen date is due, and texts the owner IF
// they consented and gave a phone (sms_consents). Uses the Supabase SERVICE ROLE
// to read across users; protected by CRON_SECRET. Community-member (CHP) numbers
// are never here — they stay on the device (Path A).
//
// Required server env (never VITE_ prefixed):
//   SUPABASE_URL (or VITE_SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET,
//   AT_API_KEY, AT_USERNAME, optional AT_SENDER_ID / AT_BASE_URL.
// Returns 503 when SMS/Supabase is unconfigured. Schedule: see vercel.json.

import { createClient } from '@supabase/supabase-js'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { BRAND } from '../../src/brand.js'

const BATCH = 500
const MSG = {
  sw: `Habari kutoka ${BRAND.name}. Ni wakati wa kupima afya yako tena. Fungua programu. Jibu ACHA kuacha.`,
  en: `Hello from ${BRAND.name}. It is time to re-check your health. Open the app. Reply STOP to opt out.`,
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const atKey = process.env.AT_API_KEY
  const atUser = process.env.AT_USERNAME
  if (!url || !serviceKey || !atKey || !atUser) {
    res.status(503).json({ error: 'sms_not_configured' })
    return
  }

  const db = createClient(url, serviceKey, { auth: { persistSession: false } })
  const nowIso = new Date().toISOString()
  const baseUrl = process.env.AT_BASE_URL || 'https://api.africastalking.com/version1'
  const senderId = process.env.AT_SENDER_ID

  const { data: due, error } = await db
    .from('self_screens')
    .select('id, user_id, next_screen_at, sms_reminded_at')
    .lte('next_screen_at', nowIso)
    .or('sms_reminded_at.is.null,sms_reminded_at.lt.next_screen_at')
    .limit(BATCH)
  if (error) {
    res.status(502).json({ error: 'query_failed', message: error.message })
    return
  }

  let sent = 0
  let skipped = 0
  for (const row of due ?? []) {
    const { data: consent } = await db
      .from('sms_consents')
      .select('phone, lang, opted_in, stopped_at')
      .eq('user_id', row.user_id)
      .maybeSingle()
    // No consent / opted out → skip WITHOUT marking, so they can opt in later.
    if (!consent || !consent.opted_in || consent.stopped_at) {
      skipped++
      continue
    }

    const message = consent.lang === 'en' ? MSG.en : MSG.sw
    const params = new URLSearchParams()
    params.set('username', atUser)
    params.set('to', consent.phone)
    params.set('message', message)
    if (senderId) params.set('from', senderId)
    try {
      const r = await fetch(`${baseUrl}/messaging`, {
        method: 'POST',
        headers: { apiKey: atKey, 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: params.toString(),
      })
      if (r.ok) sent++
    } catch {
      // Swallow — leave unmarked so the next run retries.
    }
    // Mark reminded for this due date (dedupe), mirroring the push dispatcher.
    await db.from('self_screens').update({ sms_reminded_at: nowIso }).eq('id', row.id)
  }

  res.status(200).json({ due: due?.length ?? 0, sent, skipped })
}
