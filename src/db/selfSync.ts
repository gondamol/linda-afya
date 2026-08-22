// Cloud sync for the public self-screening history. Best-effort and optional:
// it runs only when Supabase is configured, the device is online, and the user
// is signed in. The local Dexie store stays the source of truth; this mirrors
// the user's OWN rows to/from the cloud (RLS: user_id = auth.uid()) so they can
// back up and move between devices.

import { db } from './db'
import { isOnline } from './sync'
import { isSupabaseConfigured, supabase } from './supabase'
import type { SelfScreen } from './selfScreen'

function ready(): boolean {
  return isSupabaseConfigured && !!supabase && isOnline()
}

/** Push one local self-screen to the cloud under this user. Best-effort. */
export async function pushSelfScreen(userId: string, s: SelfScreen): Promise<void> {
  if (!ready() || !supabase) return
  try {
    await supabase.from('self_screens').upsert({
      id: s.id,
      user_id: userId,
      created_at: s.created_at,
      next_screen_at: s.next_screen_at,
      payload: s,
    })
  } catch {
    // ignore — local remains the source of truth
  }
}

/** Push every local self-screen (e.g. right after first sign-in). */
export async function pushAllSelfScreens(userId: string): Promise<void> {
  if (!ready()) return
  const all = await db.selfScreens.toArray()
  for (const s of all) await pushSelfScreen(userId, s)
}

/** Pull this user's cloud self-screens into the local store (merge by id). */
export async function pullSelfScreens(userId: string): Promise<number> {
  if (!ready() || !supabase) return 0
  try {
    const { data, error } = await supabase
      .from('self_screens')
      .select('payload')
      .eq('user_id', userId)
    if (error || !data) return 0
    let merged = 0
    for (const row of data as { payload: SelfScreen }[]) {
      if (row.payload?.id) {
        await db.selfScreens.put(row.payload)
        merged++
      }
    }
    return merged
  } catch {
    return 0
  }
}

/** Two-way reconcile on sign-in: pull cloud rows, then push any local-only ones. */
export async function syncSelfScreens(userId: string): Promise<void> {
  if (!ready()) return
  await pullSelfScreens(userId)
  await pushAllSelfScreens(userId)
}
