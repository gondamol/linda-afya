# 0001: Offline-first PWA with a local outbox

**Status:** accepted

## Context

CHPs work in villages with patchy or no mobile data, on low-cost Android phones with little storage and shared charging. A screening visit that fails because the network dropped is a visit lost, and a referral note that cannot be produced offline is a referral that may not happen. Public users of the self-screen face the same constraint.

## Decision

- A **Progressive Web App**: installable from the browser, no app store, one codebase. The service worker precaches the app shell and every screen needed for screening and referral.
- **IndexedDB (Dexie) is the primary store** on the phone. Every write that must reach the cloud is added to a `syncQueue` outbox **in the same transaction** as the data write (`src/db/sync.ts`), so a record survives the app being killed or the phone going offline.
- The outbox flushes to Supabase (upsert, RLS-protected) when the phone is online and the CHP is signed in. Sync is never on the critical path of a visit.
- All scoring, danger-sign rules, referral notes, guidance and emergency triage run **on the phone**. The network only adds optional extras: AI wording, SMS, push and cloud backup.

## Consequences

- The app is fully usable on day one with no server at all ("no-key mode"), which also keeps every test runnable without credentials.
- Conflicts are possible when two devices edit the same record. Today one CHP owns each member, so last-write-wins on upsert is acceptable. Shared caseloads would need a merge strategy.
- Late syncs are normal, not errors. The analytics pipeline treats sync lag as a timeliness indicator and loads incrementally on the server-set `updated_at` (migration 0014), not on phone clocks.
- Ward ids are generated per device, so per-ward cloud aggregates need a canonical server-side ward list. This is listed in the README's known gaps.

## Revisit when

Shared caseloads, multi-device CHPs, or a native app requirement (for example a Bluetooth BP cuff) appear.
