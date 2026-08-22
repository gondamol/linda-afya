// Consumer SMS consent (Path B). A signed-in public self-screen user can opt in
// to re-screen reminders by SMS and store their phone — their own Supabase row,
// RLS-scoped to auth.uid(). The CHP/community-member SMS path (Path A) is
// entirely separate and keeps numbers on the device.

import { supabase } from './supabase'
import type { Lang } from '../i18n/strings'

export interface SmsConsent {
  phone: string
  lang: Lang
  opted_in: boolean
}

/** The signed-in user's SMS consent, or null if none / unconfigured / signed out. */
export async function getSmsConsent(): Promise<SmsConsent | null> {
  if (!supabase) return null
  const { data } = await supabase
    .from('sms_consents')
    .select('phone, lang, opted_in, stopped_at')
    .maybeSingle()
  if (!data) return null
  return {
    phone: data.phone as string,
    lang: data.lang === 'en' ? 'en' : 'sw',
    opted_in: !!data.opted_in && !data.stopped_at,
  }
}

/** Upsert the user's consent. optedIn=false records an opt-out (stopped_at set). */
export async function saveSmsConsent(phone: string, lang: Lang, optedIn: boolean): Promise<boolean> {
  if (!supabase) return false
  const { data: u } = await supabase.auth.getUser()
  const uid = u.user?.id
  if (!uid) return false
  const nowIso = new Date().toISOString()
  const row = {
    user_id: uid,
    phone,
    lang,
    opted_in: optedIn,
    opted_in_at: nowIso,
    stopped_at: optedIn ? null : nowIso,
  }
  const { error } = await supabase.from('sms_consents').upsert(row, { onConflict: 'user_id' })
  return !error
}
