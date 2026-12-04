// Sync service — the outbox/queue that makes the app offline-first.
//
// Every cloud-bound write is recorded in `syncQueue` inside the same local
// transaction as the data write, so a record is never lost if the network is
// down or the app is killed. flushSyncQueue() pushes pending rows to Supabase
// (upsert) and marks them synced. It is a no-op when Supabase is unconfigured
// or the device is offline.

import { db } from './db'
import { newId, nowIso } from './ids'
import { isSupabaseConfigured, supabase } from './supabase'
import type { SyncQueueRow } from './types'

export type SyncTable = SyncQueueRow['table_name']

/** Queue a row for cloud sync. Call inside the same tx as the data write. */
export async function enqueue(
  table: SyncTable,
  rowId: string,
  row: unknown,
  op: 'upsert' | 'delete' = 'upsert',
): Promise<void> {
  await db.syncQueue.add({
    id: newId(),
    table_name: table,
    row_id: rowId,
    payload: JSON.stringify(row ?? {}),
    op,
    created_at: nowIso(),
    synced_at: null,
  })
}

/** Drop any unsynced queue entries for a row (e.g. pending upserts superseded
 *  by a delete). Returns how many were removed. */
export async function dropPending(rowId: string): Promise<number> {
  const stale = await db.syncQueue
    .filter((r) => r.row_id === rowId && r.synced_at === null)
    .primaryKeys()
  await db.syncQueue.bulkDelete(stale)
  return stale.length
}

export async function pendingCount(): Promise<number> {
  return db.syncQueue.filter((r) => r.synced_at === null).count()
}

export function isOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

/**
 * Enqueue all local rows for a CHP that aren't already in the outbox — so data
 * captured before cloud sync was set up (including the demo data and anything
 * created offline) gets pushed. Idempotent. PII is never enqueued.
 */
export async function backfillSyncQueue(chpId: string): Promise<number> {
  const existing = new Set((await db.syncQueue.toArray()).map((r) => r.row_id))
  let added = 0

  const user = await db.users.get(chpId)
  if (user && !existing.has(user.id)) {
    const { pin_hash: _omit, ...safe } = user
    void _omit
    await enqueue('users', user.id, safe)
    added++
  }

  const members = await db.members.where('chp_id').equals(chpId).toArray()
  for (const m of members) {
    if (!existing.has(m.id)) {
      await enqueue('community_members', m.id, m)
      added++
    }
  }

  const assessments = await db.assessments.where('chp_id').equals(chpId).toArray()
  for (const a of assessments) {
    if (!existing.has(a.id)) {
      await enqueue('assessments', a.id, a)
      added++
    }
  }

  const checks = await db.dangerChecks.where('chp_id').equals(chpId).toArray()
  for (const c of checks) {
    if (!existing.has(c.id)) {
      await enqueue('danger_sign_checks', c.id, c)
      added++
    }
  }
  return added
}

export interface FlushResult {
  pushed: number
  remaining: number
  skipped: boolean
  error?: string
}

/**
 * Remap a queued row to the cloud identity model: RLS keys on auth.uid(), so the
 * synced `chp_id` (and the user row's own id) must be the Supabase user id, not
 * our local id. Local data is untouched — only the outbound copy is rewritten.
 */
export function mapForCloud(
  table: SyncTable,
  row: Record<string, unknown>,
  cloudUserId: string,
): Record<string, unknown> {
  // ward_id references a per-device local wards table that isn't synced, so we
  // null it on cloud writes to avoid a dangling foreign key. (Canonical,
  // server-side ward sync is a separate follow-up.) The column is nullable.
  if (table === 'users') return { ...row, id: cloudUserId, ward_id: null }
  if (table === 'community_members') return { ...row, chp_id: cloudUserId, ward_id: null }
  if (table === 'assessments' || table === 'danger_sign_checks') return { ...row, chp_id: cloudUserId }
  return row
}

/** Push all pending queue rows to Supabase. Safe to call repeatedly. */
export async function flushSyncQueue(): Promise<FlushResult> {
  if (!isSupabaseConfigured || !supabase || !isOnline()) {
    return { pushed: 0, remaining: await pendingCount(), skipped: true }
  }

  // Sync requires a Supabase session (RLS); skip until the CHP is cloud-authed.
  const { currentCloudUserId } = await import('./supabaseAuth')
  const cloudUserId = await currentCloudUserId()
  if (!cloudUserId) {
    return { pushed: 0, remaining: await pendingCount(), skipped: true }
  }

  // Push in dependency order (users → members → assessments), then by time, so
  // parents exist before children even though each upsert is a separate request.
  const ORDER: Record<SyncTable, number> = {
    wards: 0,
    users: 1,
    community_members: 2,
    assessments: 3,
    danger_sign_checks: 4,
  }
  const pending = (await db.syncQueue.filter((r) => r.synced_at === null).toArray()).sort(
    (a, b) => ORDER[a.table_name] - ORDER[b.table_name] || a.created_at.localeCompare(b.created_at),
  )
  let pushed = 0

  for (const item of pending) {
    try {
      const { error } =
        item.op === 'delete'
          ? await supabase.from(item.table_name).delete().eq('id', item.row_id)
          : await supabase
              .from(item.table_name)
              .upsert(mapForCloud(item.table_name, JSON.parse(item.payload), cloudUserId))
      if (error) {
        return {
          pushed,
          remaining: pending.length - pushed,
          skipped: false,
          error: error.message,
        }
      }
      await db.syncQueue.update(item.id, { synced_at: nowIso() })
      pushed++
    } catch (e) {
      return {
        pushed,
        remaining: pending.length - pushed,
        skipped: false,
        error: e instanceof Error ? e.message : String(e),
      }
    }
  }

  return { pushed, remaining: await pendingCount(), skipped: false }
}

/** Register listeners so the queue drains automatically when connectivity returns. */
export function startAutoSync(onChange?: (r: FlushResult) => void): () => void {
  const run = () => {
    void flushSyncQueue().then((r) => onChange?.(r))
  }
  window.addEventListener('online', run)
  // Attempt an initial flush (e.g. app opened while already online).
  run()
  return () => window.removeEventListener('online', run)
}
