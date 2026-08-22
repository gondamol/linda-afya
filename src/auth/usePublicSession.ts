import { useEffect, useState } from 'react'
import { supabase } from '../db/supabase'
import { getPublicUser, type PublicUser } from './publicAuth'

/**
 * Track the public (consumer) Supabase session. Returns the signed-in user (or
 * null) and a `ready` flag once the initial session check completes. No-ops
 * gracefully when Supabase is unconfigured.
 */
export function usePublicSession(): { user: PublicUser | null; ready: boolean } {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [ready, setReady] = useState(!supabase)

  useEffect(() => {
    if (!supabase) return
    let active = true
    void getPublicUser().then((u) => {
      if (active) {
        setUser(u)
        setReady(true)
      }
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const u = session?.user
      setUser(u ? { id: u.id, email: u.email ?? null } : null)
      setReady(true)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  return { user, ready }
}
