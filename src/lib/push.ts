// Client-side Web Push subscription for the public app. A signed-in consumer
// subscribes this device; the subscription is stored (RLS-scoped to them) and a
// scheduled server job (api/push/dispatch.ts) sends re-screen reminders even
// when the app is closed. Everything is guarded: with no VAPID key / Supabase /
// push support, this no-ops and the in-app reminder banner still works.

import { isSupabaseConfigured, supabase } from '../db/supabase'

const VAPID_PUBLIC = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

export function pushAvailable(): boolean {
  return (
    isSupabaseConfigured &&
    !!supabase &&
    !!VAPID_PUBLIC &&
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator &&
    typeof window !== 'undefined' &&
    'PushManager' in window
  )
}

/** Convert a base64url VAPID public key to the Uint8Array the Push API needs. */
export function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4)
  const b64 = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(b64)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

/**
 * Subscribe this device to push for the given user and store the subscription.
 * Returns true on success. Best-effort and non-throwing.
 */
export async function subscribeToPush(userId: string): Promise<boolean> {
  if (!pushAvailable() || !supabase || !VAPID_PUBLIC) return false
  try {
    const reg = await navigator.serviceWorker.ready
    const existing = await reg.pushManager.getSubscription()
    const sub =
      existing ??
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC) as BufferSource,
      }))
    const json = sub.toJSON()
    if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) return false
    const { error } = await supabase
      .from('push_subscriptions')
      .upsert(
        { user_id: userId, endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth },
        { onConflict: 'endpoint' },
      )
    return !error
  } catch {
    return false
  }
}
