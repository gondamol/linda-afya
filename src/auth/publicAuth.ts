// Public (consumer) account auth for the self-screening app.
//
// Distinct from the CHP phone+PIN model: members of the public sign up with a
// real email + password via Supabase Auth, which lets them sync their own
// self-screens across devices and receive re-screen reminders. RLS on the
// self_screens table keys on auth.uid(), so a user only ever touches their own
// rows. Everything degrades gracefully: with no Supabase config (or offline),
// the self-screen app still works fully local-only.

import { isSupabaseConfigured, supabase } from '../db/supabase'

export type PublicAuthResult =
  | { ok: true; needsConfirm?: boolean }
  | { ok: false; error: string }

/** True when cloud accounts are available in this build. */
export function publicAuthAvailable(): boolean {
  return isSupabaseConfigured && !!supabase
}

/** Version of the sign-up consent text, stored with the account. Bump it when
 *  the wording in SelfAccount changes. */
export const CONSENT_VERSION = '2026-12-06'

export async function signUpPublic(email: string, password: string): Promise<PublicAuthResult> {
  if (!supabase) return { ok: false, error: 'unconfigured' }
  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { consent_version: CONSENT_VERSION, consented_at: new Date().toISOString() } },
    })
    if (error) return { ok: false, error: error.message }
    // No session means email confirmation is enabled — user must confirm first.
    return { ok: true, needsConfirm: !data.session }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'error' }
  }
}

export async function signInPublic(email: string, password: string): Promise<PublicAuthResult> {
  if (!supabase) return { ok: false, error: 'unconfigured' }
  try {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'error' }
  }
}

export async function signOutPublic(): Promise<void> {
  if (!supabase) return
  try {
    await supabase.auth.signOut()
  } catch {
    // ignore
  }
}

export interface PublicUser {
  id: string
  email: string | null
}

/** Current signed-in public user (from the cached session), or null. */
export async function getPublicUser(): Promise<PublicUser | null> {
  if (!supabase) return null
  try {
    const { data } = await supabase.auth.getSession()
    const u = data.session?.user
    return u ? { id: u.id, email: u.email ?? null } : null
  } catch {
    return null
  }
}
