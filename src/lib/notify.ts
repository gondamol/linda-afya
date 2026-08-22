// Lightweight local notifications for the public self-screening experience.
// Uses the browser Notifications API for an immediate, on-device confirmation
// and stores the re-screen due date locally so the app can surface a reminder
// banner whenever it is next opened. True scheduled/background push (waking the
// device when the app is closed) needs a service-worker push backend (VAPID +
// server) and is a deliberate follow-up — see the public-app roadmap.

export type NotifyPermission = 'granted' | 'denied' | 'unsupported' | 'default'

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function notificationPermission(): NotifyPermission {
  if (!notificationsSupported()) return 'unsupported'
  return Notification.permission as NotifyPermission
}

/** Ask the user to allow notifications. Returns the resulting permission. */
export async function requestNotifications(): Promise<NotifyPermission> {
  if (!notificationsSupported()) return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  try {
    const result = await Notification.requestPermission()
    return result as NotifyPermission
  } catch {
    return 'denied'
  }
}

/** Show an immediate local notification (no-op if not permitted). */
export function showNotification(title: string, body: string): void {
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  try {
    new Notification(title, { body, icon: '/pwa-192.png', badge: '/pwa-192.png' })
  } catch {
    // Some browsers require notifications to be shown via the service worker;
    // failing silently is acceptable for this best-effort confirmation.
  }
}
