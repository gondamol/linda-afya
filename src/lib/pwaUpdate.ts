// Keep installed copies of the app current.
//
// With only the injected register script, a new service worker took over in
// the background but nothing reloaded the page, and an installed app on a
// phone usually resumes instead of reloading, so people kept seeing an old
// build for days. registerSW (autoUpdate) reloads once the new version is
// active. We also look for an update whenever the app comes back to the
// foreground and hourly while it stays open, and the profile screen has a
// "Check for updates" button (checkForUpdate).

import { registerSW } from 'virtual:pwa-register'

const HOUR_MS = 60 * 60 * 1000

export function startPwaAutoUpdate(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return
      const check = () => {
        if (navigator.onLine) void registration.update().catch(() => {})
      }
      setInterval(check, HOUR_MS)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check()
      })
    },
  })
}

export type UpdateCheck = 'updating' | 'current' | 'offline' | 'unsupported' | 'error'

/** The version this phone is running, e.g. "1.0.0 · 2026-12-06 · abc1234". */
export function appVersionLabel(): string {
  return `${__APP_VERSION__} · ${__APP_BUILD__}`
}

/**
 * Ask the server for a newer version now. 'updating' means one was found:
 * it installs in the background and the app reloads onto it by itself.
 */
export async function checkForUpdate(): Promise<UpdateCheck> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return 'unsupported'
  if (!navigator.onLine) return 'offline'
  try {
    const reg = await navigator.serviceWorker.getRegistration()
    if (!reg) return 'unsupported'
    await reg.update()
    return reg.installing || reg.waiting ? 'updating' : 'current'
  } catch {
    return 'error'
  }
}
