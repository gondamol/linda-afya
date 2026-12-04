// Supabase Auth bridge.
//
// Our primary login is local phone+PIN (offline-first). To make cloud sync work
// under Row Level Security (which keys on auth.uid()), each CHP is ALSO signed
// into Supabase — transparently, when online — using a synthetic email derived
// from their phone and a deterministic password derived from phone+PIN. The
// returned Supabase user id becomes the cloud `chp_id` (see sync.ts mapForCloud),
// so RLS `chp_id = auth.uid()` passes. The local store remains the source of
// truth; this only governs the cloud boundary.
//
// Requires (one-time, in the Supabase dashboard):
//   • Authentication → Email provider → turn OFF "Confirm email" (synthetic
//     addresses can't receive mail), and
//   • apply supabase/migrations (0003 makes pin_hash nullable + adds users
//     self-policies; 0012 makes `role` server-controlled).

import { isSupabaseConfigured, supabase } from './supabase'
import { isOnline } from './sync'
import type { Role } from './types'
import { DEFAULT_CHP_EMAIL_DOMAIN } from '../lib/storageKeys'

// Supabase's signup validator rejects domains without valid MX records, so the
// synthetic-identity domain must be a REAL domain you control. Configure it via
// VITE_CHP_EMAIL_DOMAIN. No mail is ever sent to these addresses (email
// confirmation must be disabled), so a catch-all/real domain is enough.
const EMAIL_DOMAIN =
  (import.meta.env.VITE_CHP_EMAIL_DOMAIN as string | undefined) || DEFAULT_CHP_EMAIL_DOMAIN

export function syntheticEmail(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return `${digits}@${EMAIL_DOMAIN}`
}

/** Deterministic, reproducible password from phone+PIN (>= 6 chars). */
export function derivedPassword(phone: string, pin: string): string {
  return `av1_${phone.replace(/\s+/g, '')}_${pin}`
}

export interface CloudSignInParams {
  phone: string
  pin: string
  role: Role
  name: string
}

/**
 * Ensure a Supabase session for this CHP, creating the account on first use.
 * Returns the Supabase user id, or null if cloud is unconfigured/offline/blocked
 * (e.g. email confirmation still enabled). Never throws.
 */
export async function ensureCloudSession(p: CloudSignInParams): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase || !isOnline()) return null
  const email = syntheticEmail(p.phone)
  const password = derivedPassword(p.phone, p.pin)

  try {
    let signIn = await supabase.auth.signInWithPassword({ email, password })
    if (signIn.error) {
      const signUp = await supabase.auth.signUp({ email, password })
      if (signUp.error) return null
      if (!signUp.data.session) {
        // Email confirmation may be off but no session returned — retry sign-in.
        signIn = await supabase.auth.signInWithPassword({ email, password })
        if (signIn.error) return null
      }
    }
    const uid =
      (await supabase.auth.getSession()).data.session?.user?.id ?? null
    if (uid) {
      // Upsert the cloud profile so supervisor RLS role checks resolve. The
      // server ignores `role` from clients (migration 0012): new rows are
      // always 'chp' and supervisors/admins are promoted server-side.
      await supabase.from('users').upsert({
        id: uid,
        phone: p.phone.replace(/\s+/g, ''),
        role: p.role,
        name: p.name,
      })
    }
    return uid
  } catch {
    return null
  }
}

/** Current Supabase user id from the cached session, or null. */
export async function currentCloudUserId(): Promise<string | null> {
  if (!supabase) return null
  try {
    const { data } = await supabase.auth.getSession()
    return data.session?.user?.id ?? null
  } catch {
    return null
  }
}

export async function signOutCloud(): Promise<void> {
  if (!supabase) return
  try {
    await supabase.auth.signOut()
  } catch {
    // ignore
  }
}
