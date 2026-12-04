import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { db } from '../db/db'
import { hashPin, newId, nowIso } from '../db/ids'
import { backfillSyncQueue, enqueue, flushSyncQueue } from '../db/sync'
import { ensureCloudSession, signOutCloud } from '../db/supabaseAuth'
import type { Role, User } from '../db/types'
import { STORAGE_KEYS } from '../lib/storageKeys'

// Establish the Supabase session (when online/configured) and, on success,
// backfill existing local data into the outbox and drain it. Fire-and-forget:
// never blocks the local login.
function bridgeCloud(
  localUserId: string,
  params: { phone: string; pin: string; role: Role; name: string },
) {
  void ensureCloudSession(params).then(async (uid) => {
    if (!uid) return
    await backfillSyncQueue(localUserId)
    await flushSyncQueue()
  })
}

interface AuthValue {
  user: User | null
  ready: boolean
  login: (phone: string, pin: string) => Promise<boolean>
  register: (input: RegisterInput) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
}

export interface RegisterInput {
  name: string
  phone: string
  pin: string
  role: Role
  ward_id: string | null
}

const AuthContext = createContext<AuthValue | null>(null)
const SESSION_KEY = STORAGE_KEYS.sessionUid

function normalisePhone(phone: string): string {
  return phone.replace(/\s+/g, '')
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)

  // Restore session on load.
  useEffect(() => {
    let active = true
    const uid = localStorage.getItem(SESSION_KEY)
    if (!uid) {
      Promise.resolve().then(() => {
        if (active) setReady(true)
      })
      return () => {
        active = false
      }
    }
    db.users
      .get(uid)
      .then((u) => {
        if (active) setUser(u ?? null)
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])

  const value = useMemo<AuthValue>(() => {
    async function login(phone: string, pin: string): Promise<boolean> {
      const u = await db.users.where('phone').equals(normalisePhone(phone)).first()
      if (!u) return false
      const hash = await hashPin(pin, u.id)
      if (hash !== u.pin_hash) return false
      localStorage.setItem(SESSION_KEY, u.id)
      setUser(u)
      bridgeCloud(u.id, { phone, pin, role: u.role, name: u.name })
      return true
    }

    async function register(input: RegisterInput) {
      const phone = normalisePhone(input.phone)
      const existing = await db.users.where('phone').equals(phone).first()
      if (existing) return { ok: false, error: 'phone_taken' }

      const id = newId()
      const u: User = {
        id,
        phone,
        role: input.role,
        name: input.name,
        ward_id: input.ward_id,
        pin_hash: await hashPin(input.pin, id),
        created_at: nowIso(),
      }
      await db.transaction('rw', db.users, db.syncQueue, async () => {
        await db.users.add(u)
        // Sync the user record WITHOUT the pin hash (auth handled server-side in Phase 2).
        const { pin_hash: _omit, ...safe } = u
        void _omit
        await enqueue('users', id, safe)
      })
      localStorage.setItem(SESSION_KEY, id)
      setUser(u)
      bridgeCloud(id, { phone, pin: input.pin, role: input.role, name: input.name })
      return { ok: true }
    }

    function logout() {
      localStorage.removeItem(SESSION_KEY)
      setUser(null)
      void signOutCloud()
    }

    return { user, ready, login, register, logout }
  }, [user, ready])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
