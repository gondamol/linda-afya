import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { flushSyncQueue, isOnline } from '../db/sync'
import { isSupabaseConfigured } from '../db/supabase'

/** Live sync state for the status indicator: connectivity + outbox depth. */
export function useSync() {
  const [online, setOnline] = useState(isOnline())
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const pending = useLiveQuery(
    () => db.syncQueue.filter((r) => r.synced_at === null).count(),
    [],
    0,
  )

  useEffect(() => {
    const on = () => {
      setOnline(true)
      void triggerSync()
    }
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function triggerSync() {
    if (syncing) return
    setSyncing(true)
    setError(undefined)
    const r = await flushSyncQueue()
    if (r.error) setError(r.error)
    setSyncing(false)
  }

  return {
    online,
    pending: pending ?? 0,
    syncing,
    error,
    cloudEnabled: isSupabaseConfigured,
    triggerSync,
  }
}
