// Keep installed copies of the app current.
//
// With only the injected register script, a new service worker took over in
// the background but nothing reloaded the page, and an installed app on a
// phone usually resumes instead of reloading, so people kept seeing an old
// build for days. registerSW (autoUpdate) reloads once the new version is
// active. We also look for an update whenever the app comes back to the
// foreground and hourly while it stays open.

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
