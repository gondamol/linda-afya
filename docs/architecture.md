# Architecture

Linda Afya has five parts:

- an offline-first web app on the phone
- a thin set of server functions on Vercel
- Supabase (Postgres with row-level security) as the synced store
- an analytics pipeline that turns exports into indicators
- an evaluation harness that tests the AI features

The design rules behind it are recorded as decisions in [`docs/decisions/`](decisions/).

```mermaid
flowchart LR
  subgraph Phone["Phone (PWA, works offline)"]
    UI["Screens<br/>CHP app · public self-screen · site"]
    Rules["Deterministic rules<br/>src/scoring: FINDRISC, WHO/ISH, BP triage,<br/>combined risk, danger signs"]
    Triage["Emergency triage<br/>src/ai/triage.ts"]
    Dexie[("IndexedDB (Dexie)<br/>members, visits, checks<br/>member_pii stays here")]
    Outbox["Sync outbox<br/>src/db/sync.ts"]
    Redact["De-identify<br/>payload.ts whitelist<br/>redact.ts free text"]
    UI --> Rules --> UI
    UI --> Triage
    UI --> Dexie --> Outbox
    UI --> Redact
  end

  subgraph Vercel["Vercel functions (api/)"]
    AI["AI endpoints<br/>coach · navigator · guidance · referral-summary<br/>api/_lib/assistant.ts"]
    Guards["Re-redact → triage → model → screen reply<br/>outputGuards.ts · summaryGuard.ts"]
    Other["sms · push · dhis2 · insights<br/>rate limits, webhook secret"]
    AI --> Guards
  end

  subgraph Models["Model providers (optional)"]
    Claude["Anthropic Claude"]
    Gemini["Google Gemini"]
  end

  subgraph Supabase["Supabase (Postgres + RLS)"]
    Tables[("wards, users, community_members,<br/>assessments, danger_sign_checks<br/>updated_at set by the database")]
  end

  subgraph Analytics["Analytics (analytics/)"]
    Extract["Extract NDJSON export<br/>incremental on updated_at"]
    Raw[("Parquet by month<br/>+ DuckDB")]
    Models2["SQL models<br/>staging → intermediate → marts<br/>quality tests · quarantine"]
    Export["Suppressed marts (n &lt; 10 blanked)<br/>data dictionary"]
    Extract --> Raw --> Models2 --> Export
  end

  subgraph Eval["Evaluation (evals/, research/)"]
    Synth["Synthetic generator<br/>data/synthetic"]
    Golden["Golden AI cases<br/>evals/"]
    Notebook["Quarto analysis<br/>research/analysis"]
  end

  Redact -- "de-identified JSON only" --> AI
  Guards -- "no key: 503 / offline fallback" --> Claude
  Guards --> Gemini
  Outbox -- "upsert when online (RLS)" --> Tables
  Other --> Tables
  Tables -- "export" --> Extract
  Synth -- "same shape as the export" --> Extract
  Golden -- "recorded replies" --> AI
  Export --> Notebook
  Defs["src/indicators/definitions.json<br/>one source of indicator definitions"] -.-> Rules
  Defs -.-> Other
  Defs -.-> Models2
```

## Phone

- **Offline-first** ([ADR 0001](decisions/0001-offline-first.md)):
  - Every screen works with no network after the first load.
  - Records are written to IndexedDB, and every cloud-bound write goes into a sync outbox in the same transaction (`src/db/sync.ts`).
  - The outbox flushes to Supabase when the phone is online and the user is signed in.
- **Rules decide** ([ADR 0002](decisions/0002-rules-before-ai.md)):
  - Risk levels, referral levels and emergency triage are pure functions in `src/scoring/` and `src/ai/triage.ts`, unit-tested against their sources.
  - Nothing the model says can lower them.
- **Identifiers stay on the phone** ([ADR 0003](decisions/0003-de-identification.md)):
  - Names, phone numbers and national IDs live in `member_pii`, which never syncs.
  - Clinical records carry a member id only.
  - Anything sent to a model is either a whitelisted structured payload (`src/ai/payload.ts`) or free text passed through `src/ai/redact.ts`.

## Server functions (`api/`)

Vercel's Hobby plan allows twelve functions. `api/_lib/routes.ts` lists them, and `server.ts` mounts the same handlers for local development, so local and production behave alike. Every AI endpoint does the same four things (`api/_lib/assistant.ts`, `api/_lib/referralSummary.ts`):

1. **De-identify:** re-run the redactor and rebuild structured input from a whitelist.
2. **Triage:** deterministic triage runs before the model. With a red flag or danger sign, the fixed 999/112 advisory always leads the reply.
3. **Call the model:** with no key, answer 503 (the phone then shows its offline content) or serve the guideline fallback.
4. **Screen the reply:** check for medicine names or doses, softening of a referral or emergency, the wrong language and invented numbers. A failed reply is discarded.

Other routes handle SMS recall (Africa's Talking; the inbound webhook needs a shared secret), web push, the DHIS2/KHIS aggregate push and the public insights feed, which applies small-cell suppression server-side. The AI routes are rate-limited per client. `vercel.json` sets a Content-Security-Policy that allows scripts only from the app's own origin.

## Supabase

- Postgres with **row-level security on every table**. A CHP sees only their own members and visits; supervisors read across CHPs and never edit. `npm run test:rls` checks every rule against a real Postgres.
- Migrations are versioned in `supabase/migrations/`. `updated_at` is set by the database (migration 0014), so the analytics load is incremental and a phone's clock cannot move it.

## Analytics (`analytics/`)

- **Load:** an NDJSON export (or the synthetic generator, which writes the same shape) is loaded incrementally and idempotently into Parquet, partitioned by month, with DuckDB on top ([ADR 0004](decisions/0004-duckdb-plain-sql.md)).
- **Transform:** plain-SQL models in three layers produce the care cascade, follow-up, BP and diabetes control, risk profile, ward and CHP marts.
- **Quality:** every model has declared tests. Bad rows go to a quarantine table with a reason.
- **Export:** applies the same small-cell rule as `/api/insights`.
- **Shared definitions:** thresholds and indicator definitions come from `src/indicators/definitions.json`, which the app also reads. A test requires the SQL care cascade to equal the app's own computation.

## Evaluation

- **`data/synthetic/`:** a seeded, fully fake population calibrated to Kenya STEPS 2015, with planted data problems ([ADR 0005](decisions/0005-synthetic-data.md)).
- **`evals/`:** 63 golden cases run through the real AI endpoint logic with recorded replies. They check what the user sees: no medicine or dose, no downgrade, no identifiers, the right language, 999/112 when needed.
- **`research/`:** the indicator framework, validation plan, evaluation design and a reproducible Quarto notebook on the marts.

## Trust boundaries

| Boundary | What crosses | Control |
|---|---|---|
| Phone → Supabase | De-identified clinical rows (no names, phones, IDs) | RLS per CHP; `member_pii` never syncs |
| Phone → AI endpoints | Whitelisted profile fields; redacted free text | `payload.ts`, `redact.ts`; re-done on the server |
| Server → model provider | The same, plus fixed system prompts | Rate limits; no key means no call |
| Model → user | Generated text | Deterministic triage first; reply screening; fallback |
| Supabase → analytics | Export without identifier columns | Identifier columns never read; marts carry none; suppressed exports |

## CI

`.github/workflows/ci.yml` runs on every pull request:

| Job | What it runs |
|---|---|
| verify | Typecheck, lint, vitest, build |
| rls | The RLS suite against a real Postgres |
| pipeline | Pipeline tests on synthetic data, data-quality report uploaded |
| research | Renders the Quarto notebook |
| evals | The AI scorecard |

None of these needs a secret.
