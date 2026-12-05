// Scheduled reminder dispatcher (Vercel Cron). Finds public self-screens whose
// re-screen date is due, sends a Web Push to that user's devices, and marks the
// row reminded so it is not repeated. Uses the Supabase SERVICE ROLE key
// (server-only) to read across users; protected by CRON_SECRET.
//
// Required server env (Vercel project settings — never VITE_ prefixed):
//   SUPABASE_URL                (or reuses VITE_SUPABASE_URL)
//   SUPABASE_SERVICE_ROLE_KEY   (service role — bypasses RLS; keep secret)
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (e.g. mailto:you@org)
//   CRON_SECRET                 (matched against the Authorization header)
//
// Schedule: see vercel.json crons (daily). Generate VAPID keys once with
//   npx web-push generate-vapid-keys

import { createClient } from '@supabase/supabase-js'
import webpush from 'web-push'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { BRAND } from '../../src/brand.js'

const BATCH = 500

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const secret = process.env.CRON_SECRET
  const auth = req.headers.authorization
  // Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` when configured.
  if (!secret || auth !== `Bearer ${secret}`) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const vapidPublic = process.env.VAPID_PUBLIC_KEY
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY
  const vapidSubject = process.env.VAPID_SUBJECT || `mailto:${BRAND.contactEmail}`
  if (!url || !serviceKey || !vapidPublic || !vapidPrivate) {
    res.status(503).json({ error: 'push_not_configured' })
    return
  }

  webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate)
  const db = createClient(url, serviceKey, { auth: { persistSession: false } })
  const nowIso = new Date().toISOString()

  // Due = next_screen_at has passed AND we have not already reminded for it.
  const { data: due, error } = await db
    .from('self_screens')
    .select('id, user_id, next_screen_at, reminded_at')
    .lte('next_screen_at', nowIso)
    .or(`reminded_at.is.null,reminded_at.lt.next_screen_at`)
    .limit(BATCH)
  if (error) {
    res.status(502).json({ error: 'query_failed', message: error.message })
    return
  }

  let sent = 0
  let cleaned = 0
  for (const row of due ?? []) {
    const { data: subs } = await db
      .from('push_subscriptions')
      .select('endpoint, p256dh, auth')
      .eq('user_id', row.user_id)

    const payload = JSON.stringify({
      title: BRAND.name,
      body: 'Time for your health re-check. Open to screen again.',
      url: '/screen',
    })

    for (const s of subs ?? []) {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload,
        )
        sent++
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode
        // 404/410 = subscription gone; remove it.
        if (status === 404 || status === 410) {
          await db.from('push_subscriptions').delete().eq('endpoint', s.endpoint)
          cleaned++
        }
      }
    }
    await db.from('self_screens').update({ reminded_at: nowIso }).eq('id', row.id)
  }

  res.status(200).json({ due: due?.length ?? 0, sent, cleaned })
}
