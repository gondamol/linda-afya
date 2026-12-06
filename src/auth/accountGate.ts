// Accounts are required for the public app whenever this build has accounts
// (Supabase configured). Without that config (local development, CI, the
// no-key demo) the app still runs as before, fully on the phone.

import { STORAGE_KEYS } from '../lib/storageKeys'
import { publicAuthAvailable } from './publicAuth'

export function accountsRequired(): boolean {
  return publicAuthAvailable()
}

/** Remember that someone signed in on this phone (so it works offline later). */
export function rememberAccount(userId: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.publicAccount, userId)
  } catch {
    // storage unavailable: the online session still works
  }
}

export function forgetAccount(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.publicAccount)
  } catch {
    // ignore
  }
}

export function hasRememberedAccount(): boolean {
  try {
    return Boolean(localStorage.getItem(STORAGE_KEYS.publicAccount))
  } catch {
    return false
  }
}
