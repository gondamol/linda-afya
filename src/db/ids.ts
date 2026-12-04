import { DEFAULT_STUDY_ID_PREFIX } from '../lib/storageKeys'

// Small id/time/crypto helpers used across the data layer.

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  // Fallback for older WebViews.
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function nowIso(): string {
  return new Date().toISOString()
}

/**
 * Generate a readable, collision-resistant study id ("cord") the CHP can hand
 * to a community member. Shape: `<PREFIX>-<6 alnum>` (e.g. `KAR-7F3K9Q`). The
 * prefix is derived from the ward name (first 3 letters) or defaults to `LA` (Linda Afya).
 * 6 base-32 chars ≈ 1 in a billion, so per-CHP roster collisions are unlikely;
 * the field stays editable so a CHP can type a pre-printed card number instead.
 */
export function generateStudyId(wardName?: string): string {
  const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no I/O/0/1 (read-alike)
  const prefix =
    (wardName ?? '')
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 3)
      .toUpperCase() || DEFAULT_STUDY_ID_PREFIX
  let body = ''
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(6)
    crypto.getRandomValues(bytes)
    for (const b of bytes) body += ALPHABET[b % ALPHABET.length]
  } else {
    for (let i = 0; i < 6; i++) body += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  }
  return `${prefix}-${body}`
}

/** Format an ISO timestamp for a `datetime-local` input (local wall-clock). */
export function isoToLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Current local time formatted for a `datetime-local` input default. */
export function nowLocalInput(): string {
  return isoToLocalInput(new Date().toISOString())
}

/** Convert a `datetime-local` value (local wall-clock) back to an ISO string. */
export function localInputToIso(local: string): string {
  return new Date(local).toISOString()
}

/** Whole-years age from an ISO date of birth, as of `at` (default now). */
export function ageFromDob(dob: string, at: Date = new Date()): number {
  const birth = new Date(dob)
  let age = at.getFullYear() - birth.getFullYear()
  const m = at.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && at.getDate() < birth.getDate())) age--
  return age
}

/**
 * Derive a PIN hash using PBKDF2 (Web Crypto). The member/user id is used as
 * the salt so identical PINs across users produce different hashes. Returns a
 * hex string. Never store or log the raw PIN.
 */
export async function hashPin(pin: string, salt: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations: 100_000, hash: 'SHA-256' },
    key,
    256,
  )
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
