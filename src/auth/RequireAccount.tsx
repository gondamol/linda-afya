import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { usePublicSession } from './usePublicSession'
import { accountsRequired, hasRememberedAccount } from './accountGate'

/**
 * The public app needs an account. Signed-out visitors go to sign in or
 * create one, then come back to where they were going. A CHP who is signed
 * in passes. So does someone who signed in on this phone before and is now
 * offline with an expired session token: they can't sync until they're back
 * online, but they can keep using the app.
 */
export function RequireAccount({ children }: { children: ReactNode }) {
  const { user: chpUser } = useAuth()
  const { user, ready } = usePublicSession()
  const location = useLocation()

  if (!accountsRequired() || chpUser || user) return <>{children}</>
  if (!ready) {
    return (
      <div role="status" className="flex min-h-screen items-center justify-center text-sm text-muted">
        Loading…
      </div>
    )
  }
  if (hasRememberedAccount()) return <>{children}</>
  return <Navigate to="/screen/account" replace state={{ from: location.pathname }} />
}
