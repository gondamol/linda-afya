// CHP-side SMS recall (Path A). Community-member phone numbers live ONLY on the
// device; this module reads the number locally, calls the stateless serverless
// relay (which holds only the Africa's Talking secret and never stores numbers),
// and logs the send locally for cooldown/dedupe. SMS therefore never causes a
// phone number to be persisted in the cloud.

import { db } from './db'
import { supabase } from './supabase'
import type { SmsKind } from './types'

/** Don't re-send the same kind of reminder to the same person within this window. */
export const SMS_COOLDOWN_DAYS = 14
const DAY_MS = 86_400_000

export type SmsSendResult =
  | { ok: true; recipients: number }
  | { ok: false; reason: 'offline' | 'not_configured' | 'unauthorized' | 'cooldown' | 'no_phone' | 'error'; message?: string }

/**
 * Normalise a Kenyan phone number toward E.164 (+2547XXXXXXXX). Forgiving — the
 * relay/Africa's Talking will reject anything still malformed. Returns null when
 * there is nothing usable.
 */
export function normaliseKePhone(raw: string | null | undefined): string | null {
  if (!raw) return null
  const digits = raw.replace(/[^\d+]/g, '')
  if (!digits) return null
  if (digits.startsWith('+')) return digits
  if (digits.startsWith('254')) return `+${digits}`
  if (digits.startsWith('0')) return `+254${digits.slice(1)}`
  if (digits.startsWith('7') || digits.startsWith('1')) return `+254${digits}`
  return `+${digits}`
}

/** True if a reminder of this kind was sent to this member within the cooldown. */
export async function wasRecentlySent(
  memberId: string,
  kind: SmsKind,
  now: Date = new Date(),
): Promise<boolean> {
  const cutoff = now.getTime() - SMS_COOLDOWN_DAYS * DAY_MS
  const rows = await db.smsLog.where('member_id').equals(memberId).toArray()
  return rows.some((r) => r.kind === kind && new Date(r.sent_at).getTime() >= cutoff)
}

async function recordSent(memberId: string, kind: SmsKind, nowIso: string): Promise<void> {
  await db.smsLog.add({ id: `${memberId}:${kind}:${nowIso}`, member_id: memberId, kind, sent_at: nowIso })
}

/** The current Supabase access token, or null if not signed in / unconfigured. */
async function accessToken(): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}

/**
 * Send one SMS reminder of `kind` to a member, respecting opt-in (checked by the
 * caller) and the cooldown. Records the send locally on success.
 */
export async function sendMemberSms(params: {
  memberId: string
  phone: string | null
  kind: SmsKind
  message: string
  now?: Date
}): Promise<SmsSendResult> {
  const { memberId, phone, kind, message } = params
  const now = params.now ?? new Date()

  const to = normaliseKePhone(phone)
  if (!to) return { ok: false, reason: 'no_phone' }
  if (await wasRecentlySent(memberId, kind, now)) return { ok: false, reason: 'cooldown' }
  if (typeof navigator !== 'undefined' && !navigator.onLine) return { ok: false, reason: 'offline' }

  const token = await accessToken()
  if (!token) return { ok: false, reason: 'unauthorized' }

  let resp: Response
  try {
    resp = await fetch('/api/sms/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ to: [to], message, idempotencyKey: `${memberId}:${kind}` }),
    })
  } catch (e) {
    return { ok: false, reason: 'error', message: e instanceof Error ? e.message : String(e) }
  }
  if (resp.status === 503) return { ok: false, reason: 'not_configured' }
  if (resp.status === 401) return { ok: false, reason: 'unauthorized' }
  if (!resp.ok) return { ok: false, reason: 'error', message: `HTTP ${resp.status}` }

  await recordSent(memberId, kind, now.toISOString())
  return { ok: true, recipients: 1 }
}
