/* Web Push handlers, imported into the generated Workbox service worker via
 * workbox.importScripts (see vite.config.ts). Kept separate and tiny so the
 * app-shell precaching that powers offline use is left exactly as-is. */
/* global self, clients */

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = {}
  }
  // Fallback only; the server sends BRAND.name (src/brand.ts) as the title.
  const title = data.title || 'Linda Afya'
  const body = data.body || ''
  const url = data.url || '/screen'
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/pwa-192.png',
      badge: '/pwa-192.png',
      data: { url },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = (event.notification.data && event.notification.data.url) || '/screen'
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const c of wins) {
        if ('focus' in c) {
          if ('navigate' in c) {
            try {
              await c.navigate(url)
            } catch {
              /* ignore */
            }
          }
          return c.focus()
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(url)
    })(),
  )
})
