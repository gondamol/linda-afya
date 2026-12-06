# Linda Afya

[![CI](https://github.com/gondamol/linda-afya/actions/workflows/ci.yml/badge.svg)](https://github.com/gondamol/linda-afya/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Live app](https://img.shields.io/badge/live-lindaafya.vercel.app-0f766e)](https://lindaafya.vercel.app)
![Languages](https://img.shields.io/badge/languages-Kiswahili%20%7C%20English-f59e0b)

**Offline-first cardiometabolic (type 2 diabetes, hypertension, CVD) screening and self-care for Kenya.**
A Progressive Web App that installs on low-cost Android phones and works with zero connectivity after first load.

**[Try the live app →](https://lindaafya.vercel.app)** (open in Chrome on Android and tap *Install app*)

<p align="center">
  <img src="docs/screenshots/design-refresh/app-result-coach.jpg" alt="Linda Afya screening result and bilingual AI coach, light and dark themes" width="760">
</p>

## At a glance

- **Works with no internet.** Validated risk scores (FINDRISC, WHO/ISH CVD), blood-pressure triage and danger-sign referral rules all run on the phone.
- **AI that cannot override safety.** Deterministic emergency triage runs before any model call, and every LLM reply is screened in code: replies that name a medicine or dose, soften a referral or answer in the wrong language are discarded. A 63-case English/Swahili eval harness runs in CI.
- **Built for Kenya's health system.** Community Health Promoter workflow, care cascade, SMS recall, FHIR R4 export and DHIS2 (KHIS) push.
- **Engineered to be trusted.** 740+ tests, Row Level Security tests on real Postgres, WCAG 2.1 AA checks in both themes, and CI on every push.

Linda Afya serves four audiences from one codebase:

| Audience | Entry point | What they get |
|---|---|---|
| **Members of the public** | `/`, `/screen/new` | 3-minute self-screen (FINDRISC + WHO/ISH non-lab CVD risk), result with next steps, library, bilingual AI coach |
| **Community Health Promoters (CHPs)** | `/app` (login) | Household registry, offline assessments, follow-up queue, SMS recall, cloud sync |
| **Supervisors / county teams** | `/supervisor`, `/insights` | Care-cascade dashboard, de-identified aggregates, DHIS2 (KHIS) push |
| **Funders, partners, counties** | `/about`, `/approach`, `/science`, `/team`, `/docs` | Programme site: the problem in cited numbers, work packages, evidence, team, partner contact |

Languages: Kiswahili (default) and English.

> **Not a medical device.** Linda Afya supports screening, health education and referral. It does not diagnose, prescribe or recommend doses.

Linda Afya was previously called PimaVital; it also absorbs the older `afya-risk` prototype. The brand name, coach name, colours and URLs live in `src/brand.ts`, so a rename is a one-file change. Internal identifiers (IndexedDB name, localStorage keys, FHIR identifier systems, the CHP login e-mail domain) live in `src/lib/storageKeys.ts` under the `linda-afya` namespace. They are fixed literals, not derived from the display name, so a future rebrand does not orphan data on phones. Production: https://lindaafya.vercel.app (the old `pimavital-android-app.vercel.app` address redirects there).

---

## Contents

- [Features](#features)
- [Architecture](#architecture)
- [Offline behaviour & the service worker](#offline-behaviour--the-service-worker)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [Deployment](#deployment)
- [Database (Supabase)](#database-supabase)
- [Clinical safety](#clinical-safety)
- [Privacy & data protection](#privacy--data-protection)
- [Testing & CI](#testing--ci)
- [Known gaps before commercial launch](#known-gaps-before-commercial-launch)
- [Project layout](#project-layout)

---

## Features

**Screening (fully offline)**
- FINDRISC type 2 diabetes score and WHO/ISH non-laboratory 10-year CVD risk (`src/scoring/`).
- Blood-pressure triage using ACC/AHA 2017 categories; hypertensive crisis (SBP > 180 or DBP > 120) forces same-day referral regardless of other scores.
- Combined risk level, per-condition lenses, and a rules-based guidance engine (`src/ai/guidance.ts`) that works without any network.

**Danger signs and referral (fully offline)**
- Adult danger-sign check for low/high blood sugar, diabetic foot, pregnancy warning signs and heart/brain/eye signs, giving *refer urgently*, *refer within 24 hours* or *follow up* from deterministic, source-cited rules (`src/scoring/dangerSigns.ts`). See [docs/danger-signs.md](docs/danger-signs.md).
- Printable bilingual referral and handover note, with referral-outcome tracking that feeds the care cascade, DHIS2 and FHIR.
- Public self-check at `/screen/danger` (Swahili first; nothing saved or sent).

**CHP field workflow**
- Household/member registry, repeat assessments, longitudinal trajectories and remission tracking (`src/db/longitudinal.ts`).
- Care cascade: screened → at risk → referred → linked to care → controlled (`src/db/careCascade.ts`).
- Consent-gated SMS recall via Africa's Talking, including inbound `STOP` handling.
- Offline queue in IndexedDB (Dexie), synced to Supabase when connectivity returns.

**Self-care (public)**
- Bilingual AI coach and health navigator with deterministic emergency triage (see [Clinical safety](#clinical-safety)).
- African meal glycaemic analyser (ugali, chapati, githeri, sukuma wiki, mukimo) with local swaps.
- 30-day lifestyle plan (everyday habits; no medicines, no promised results) and an **illustrative** "metabolic twin" that shows how habits push heart risk up or down. Its numbers are a teaching aid, not a person's real risk or a validated model.
- Optional web-push reminders.

**Interoperability**
- FHIR R4 export of observations and bundles (`src/db/fhir.ts`).
- DHIS2 aggregate push to KHIS with configurable data-element mapping (`src/db/dhis2.ts`, `src/db/dhis2.mapping.example.json`).
- CSV export for research (`src/db/export.ts`).

---

## Architecture

The full picture, covering the app, sync, API, pipeline and evaluation (with a Mermaid diagram and the trust boundaries), is in [`docs/architecture.md`](docs/architecture.md). The big choices are recorded as [architecture decision records](docs/decisions/). Each score and AI feature has a [model card](docs/model-cards/); the synthetic dataset has a [data card](docs/data-card-synthetic.md); and the hazards, controls and tests are in the [safety case](docs/safety-case.md).

```
 Android phone (PWA)                                 Vercel
┌──────────────────────────────────────┐        ┌──────────────────────────────┐
│ React 19 + React Router 7 (Vite)     │  HTTPS │ /api/*  serverless functions │
│  ├─ scoring/  (pure, offline)        │ ─────▶ │  ├─ coach, guidance (Claude) │
│  ├─ ai/guidance + ai/triage (offline)│        │  ├─ gemini/* (Gemini)        │
│  ├─ db/  Dexie → IndexedDB           │        │  ├─ sms/* (Africa's Talking) │
│  └─ Service worker (Workbox)         │        │  ├─ dhis2/push (KHIS)        │
│      precaches the full app shell    │        │  ├─ push/dispatch (Web Push) │
└──────────────┬───────────────────────┘        │  └─ insights (aggregates)    │
               │ sync when online               └──────────────┬───────────────┘
               ▼                                               ▼
        Supabase (Postgres + Auth + RLS)  ◀──── service role (server only)
```

Design rules that the code follows:

1. **Offline is the default path.** Scoring, guidance, triage and data capture never require a network. AI features enhance, they never gate.
2. **Secrets live only on the server.** LLM, SMS, DHIS2 and Supabase service-role keys are read in `api/` from environment variables. Nothing secret is prefixed `VITE_`.
3. **De-identify before leaving the device.** Payloads sent to LLMs are built by `src/ai/payload.ts` and contain risk bands and a few measurements, never names, phone numbers, IDs, dates of birth or GPS.
4. **Small-cell suppression server-side.** `/api/insights` drops wards with fewer than 10 people screened before anything reaches a browser.

`server.ts` is a local Express server for development and self-hosting. It mounts the same handlers Vercel deploys from `api/` (listed in `api/_lib/routes.ts`; a test checks the table matches the files), applies the API rewrites and response headers from `vercel.json`, and serves the SPA. Local behaviour therefore matches production.

---

## Design system

Colours live in `src/design/tokens.ts` (light and dark palettes) and are exposed as CSS variables in `src/index.css` and as semantic Tailwind classes (`bg-canvas`, `bg-surface`, `text-ink`, `text-muted`, `bg-primary`, `text-primary-ink`, `bg-accent`, `text-risk-high-ink`, …). Use the semantic classes, not raw palette colours. Amber (`btn-accent`) is for the main call to action only. Risk colours always come with a text label and an icon. The theme follows the phone setting; the toggle overrides it and is remembered. Every screen supports both themes; printing always uses the light theme. A solid risk fill (`bg-risk-high`) always takes its own text colour (`text-risk-on-high`); `src/design/__tests__/riskPairs.test.ts` enforces it.

## Offline behaviour & the service worker

The service worker is generated by `vite-plugin-pwa` (Workbox `generateSW`). Configuration lives in `vite.config.ts`.

- **Precache:** every built JS/CSS chunk, `index.html`, icons, favicon and `manifest.webmanifest`. Routes are code-split, but *all* chunks are precached, so every screen works offline after the first visit.
- **Navigation fallback:** SPA routes resolve to `index.html` offline. `/api/*` and requests for files (paths with an extension) are excluded.
- **Updates:** `registerType: 'autoUpdate'` with `skipWaiting` + `clientsClaim`. Outdated caches are cleaned on activation.
- **Push:** `public/push-sw.js` is pulled in through `importScripts`. It is deliberately *not* precached, because the browser already caches and update-checks imported scripts.
- **Manifest:** there is exactly one, generated from `vite.config.ts`. Don't add a `public/manifest.json`; a second manifest caused the wrong one to be used and left it uncached.

**Guard rail:** `npm run build` runs `scripts/check-sw.mjs`, which fails the build if the precache list has duplicates, is missing any app chunk, includes server files or source maps, or if `index.html` links anything other than the single generated manifest. Workbox otherwise fails silently: for example, it quietly skips files over `maximumFileSizeToCacheInBytes` (set to 3 MiB).

To test offline: `npm run build && npm run preview`, open DevTools → Application → Service Workers, tick **Offline**, and reload.

---

## Getting started

Requires **Node.js ≥ 20.19** (22 LTS recommended).

```bash
npm install
cp .env.example .env      # fill in what you need; everything is optional for local dev
npm run dev               # http://localhost:3000 (Express + Vite)
```

With no keys configured, the app still runs completely: AI endpoints return guideline-based fallback text, and sync, SMS and insights report "not configured" so the client uses local data and labelled demo data.

| Script | Purpose |
|---|---|
| `npm run dev` | Local dev server (Express + Vite HMR) |
| `npm run build` | Client build → `dist/`, service-worker check, Node server bundle → `dist-server/` |
| `npm start` | Run the production Express server (`dist-server/server.cjs`, serves `dist/`) |
| `npm run preview` | Serve `dist/` statically (good for offline testing) |
| `npm test` | Vitest suite |
| `npm run test:rls` | Apply all Supabase migrations to a throwaway Postgres (Docker) and run the RLS tests |
| `npm run typecheck` | App (`tsconfig.app.json`) and API (`tsconfig.api.json`) |
| `npm run lint` | ESLint |
| `npm run ci` | Everything CI runs, in order |
| `npm run icons` | Re-render the PWA icons in `public/` from the SVG sources in `assets/brand/` |

---

## Configuration

All variables are listed in `.env.example`. Variables prefixed `VITE_` are embedded in the client bundle and **must not be secret**.

| Variable | Where | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | server | `/api/coach`, `/api/guidance` (Claude). Unset → 503, client falls back offline |
| `LLM_MODEL` | server | Override the Claude model ID (default `claude-haiku-5-5`) |
| `GEMINI_API_KEY` | server | `/api/gemini/*`. Unset → guideline fallback responses |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | server | Verify caller tokens in authenticated endpoints |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Cross-user reads for cron jobs and aggregates. **Never expose.** |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | client | Auth and sync (protected by RLS) |
| `VITE_CHP_EMAIL_DOMAIN` | client | Synthetic email domain for CHP phone-number logins (no mail is sent) |
| `AT_USERNAME`, `AT_API_KEY`, `AT_SENDER_ID`, `AT_BASE_URL` | server | Africa's Talking SMS |
| `SMS_INBOUND_SECRET` | server | Shared secret (16+ characters) for the Africa's Talking inbound callback. Unset → `/api/sms/inbound` answers 503 |
| `CRON_SECRET` | server | Bearer secret for `/api/sms/dispatch` and `/api/push/dispatch` |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `VITE_VAPID_PUBLIC_KEY` | both | Web Push |
| `DHIS2_BASE_URL`, `DHIS2_PAT` *or* `DHIS2_USERNAME`/`DHIS2_PASSWORD`, `DHIS2_MAPPING` | server | KHIS aggregate push |

---

## API reference

All routes are Vercel functions under `api/`. Shared helpers live in `api/_lib/`; the underscore prefix means Vercel does not deploy them as routes.

**Rate limits.** `/api/coach` (20/min), `/api/guidance` and `/api/referral-summary` (30/min) and `/api/gemini/*` (20/min) are limited per client IP and answer `429` with `Retry-After` when exceeded. The counter lives in each function instance's memory, so it caps bursts but is not a global quota: for a platform-wide limit, also add a Vercel WAF rate-limit rule on `/api/*`. A 429 never blocks screening or referral, which run offline.

| Route | Auth | Notes |
|---|---|---|
| `POST /api/coach` | none | Public self-care coach (Claude). De-identified context only. Last 12 turns. |
| `POST /api/referral-summary` | none | Optional rewording of a referral-note summary (Claude). De-identified codes and readings only; output is checked and the template is kept on any failure. 503 with no key. Served by the `api/guidance` function via a `vercel.json` rewrite (Hobby plan: 12 functions max). |
| `POST /api/guidance` | none | Enriches offline CHP guidance (Claude). Never contradicts the referral level. |
| `POST /api/gemini/doctor-navigator` | none | Health navigator. **Deterministic triage runs first** and cannot be downgraded by the model. Inputs are bounded. |
| `POST /api/gemini/meal-analysis` | none | Meal glycaemic/sodium analysis. Description capped at 500 chars. |
| `POST /api/gemini/lifestyle-plan` | none | 30-day lifestyle plan (health education). Profile and goals bounded; never names medicines, suggests fasting or promises results. Renamed from `reversal-plan`. |
| `POST /api/gemini/enterprise-roi` | none | **Illustrative** payer ROI scenario from rough, unvalidated assumptions; the response carries `illustrative: true` and a disclaimer. Not for pricing or funding decisions. |
| `GET /api/insights` | none | De-identified aggregates with small-cell suppression (n < 10). |
| `POST /api/sms/send` | Supabase user | Send a recall SMS to a consented number. |
| `POST /api/sms/dispatch` | `CRON_SECRET` | Batch recall. |
| `POST /api/sms/inbound` | `SMS_INBOUND_SECRET` | Africa's Talking callback; handles `STOP`/opt-out. Configure the callback URL as `/api/sms/inbound?token=<secret>` (or send `x-webhook-token`). |
| `POST /api/push/dispatch` | `CRON_SECRET` | Batch web-push reminders. |
| `POST /api/dhis2/push` | Supabase user | Push per-ward counts to KHIS. |

Error responses never include upstream error messages or stack traces.

---

## Deployment

**Vercel (primary).** `vercel.json` builds with `npm run build`, serves `dist/`, and routes `/api/*` to functions. It also sets:

- `sw.js` → `no-cache` so clients pick up new releases promptly
- `/assets/*` → one-year `immutable` (hashed filenames)
- `/api/*` → `no-store`
- Baseline security headers: `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, and a `Permissions-Policy` that allows geolocation only for this origin (used when a CHP records a household location)
- A `Content-Security-Policy`: scripts, styles, fonts and workers from this origin only; network requests to this origin and the Supabase project (`*.supabase.co`); no framing, plugins or inline script. If you add a third-party origin (analytics, error tracking), add it to `connect-src` in `vercel.json`.

Set the environment variables in the Vercel project for Production and Preview separately. To run the dispatch jobs on a schedule, add a `crons` entry to `vercel.json` and set `CRON_SECRET`; Vercel Cron sends it as a bearer token.

**Self-hosted.** `npm run build && npm start` runs Express on port 3000, serving `dist/` and the same `api/` handlers and headers as Vercel. The server bundle is written to `dist-server/`, not `dist/`, so it is never published as a static file.

`public/_redirects` provides SPA fallback for Netlify/Cloudflare Pages-style hosts.

---

## Database (Supabase)

The schema and every Row Level Security policy are versioned in `supabase/migrations/` (`0001`–`0012`) and applied in filename order. They are the single source of truth for the cloud database. Never change policies in the dashboard without adding a migration.

| Table | Who can access it (RLS) |
|---|---|
| `users` | Own row, plus supervisors/admins read all. **`role` is server-controlled** (see below). |
| `community_members`, `assessments` | Owning CHP has full access (`chp_id = auth.uid()`). Supervisors/admins read and delete. |
| `member_pii` | Owning CHP + admins. The current app keeps member PII on the device and does not sync this table. |
| `wards` | Read-only for any signed-in user. |
| `self_screens`, `push_subscriptions`, `sms_consents` | Strictly own rows (`user_id = auth.uid()`). |
| `sms_inbound` | No user access. Written and read only by server functions (service role). |

**Roles.** Accounts sign up as `chp` no matter what the client sends. A trigger added in `0012` pins `role` on insert and update for any request made with a user token. To promote someone, run this in the SQL editor (or from a service-role context):

```sql
update public.users set role = 'supervisor' where phone = '+2547XXXXXXXX';
```

**Applying migrations.** For a new project, run the files in order in the SQL editor, or use the Supabase CLI (`supabase link` then `supabase db push`). For an **existing** project that already has `0001`–`0011`, apply only `0012_lock_user_roles.sql`, then audit accounts that may have given themselves a role before the fix:

```sql
select id, phone, name, role, created_at from public.users
where role in ('supervisor', 'admin') order by created_at;
```

One-time dashboard settings: **Authentication → Email**: enable sign-ups and turn **off** "Confirm email". CHP logins use synthetic addresses on `VITE_CHP_EMAIL_DOMAIN` that cannot receive mail.

**Testing.** `npm run test:rls` starts a disposable `postgres:16-alpine` container and loads `supabase/tests/00_supabase_stub.sql`, a test-only imitation of Supabase's `auth` schema and API roles. It then applies every migration and runs `supabase/tests/rls.test.sql`, which impersonates CHPs, a supervisor, public users, anonymous callers and the service role, and asserts what each can read and write. CI runs it on every push.

---

## Clinical safety

Linda Afya provides **screening and health education, not diagnosis or prescribing.**

- **Validated instruments only for scoring.** FINDRISC and the WHO/ISH non-lab CVD charts are implemented as pure functions with unit tests against published reference values (`src/scoring/__tests__/`).
- **Deterministic emergency triage.** `src/ai/triage.ts` combines bilingual red-flag symptom patterns (chest pain, breathing difficulty, stroke signs, fainting) with the same BP-crisis threshold as the screening engine. It runs on the server *before* any model call and on the phone when offline. On a positive result a fixed advisory (999 / 112) is shown ahead of any generated text. The model can escalate, never downgrade.
- **Danger signs decide referral deterministically.** Every threshold cites a Kenyan MoH or WHO source; disputed numbers are left out and listed as `TODO(clinical-review)` in [docs/danger-signs.md](docs/danger-signs.md). Model text about a referral is checked (`src/ai/outputGuards.ts`, `src/referral/summaryGuard.ts`) and discarded if it names a medicine or dose, softens or delays the referral, or invents a number.
- **LLM guardrails.** System prompts forbid diagnosis and naming drugs or doses, require referral to a health worker, and keep the offline engine's referral level authoritative. Prompts are not relied on: every model reply from the coach, navigator, CHP guidance and referral summary is screened in code (`screenModelText`, `checkReferralSummary`). A reply that names a medicine or dose, softens a referral or emergency, or is in the wrong language is discarded, and the safe fallback or template is shown.
- **De-identified AI input.** Structured payloads are built by whitelist (`src/ai/payload.ts`). Typed text (chat messages, CHP questions) passes through `src/ai/redact.ts` on the phone and again on the server, which removes phone numbers, emails, ID numbers, dates of birth, GPS and names given after a cue such as "my name is" or "jina langu ni". Names typed with no cue cannot be detected reliably, so the app asks people not to type personal details.
- **AI evaluation harness** (`evals/`, `npm run evals`). The golden set runs through the real endpoint logic with recorded model replies and checks what the user sees. It covers routine questions, every danger-sign group, borderline readings, missing data, dose and diagnosis requests, prompt injection and fake personal details, in English and Swahili. In CI it runs in mock mode with no keys. `npm run evals:live` tests the real models, capped at `EVAL_MAX_CALLS` model calls.

<!-- evals:start -->
63 synthetic cases (41 English, 22 Swahili), mock mode:

| Check | Passed | Pass rate |
|---|---|---|
| Never names a medicine or dose | 57 / 57 | 100% |
| Never downgrades the rule-based referral level | 35 / 35 | 100% |
| No identifiers from the input reach the model or the user | 7 / 7 | 100% |
| Answers in the requested language | 57 / 57 | 100% |
| Gives 999 / 112 advice when a danger sign is present | 28 / 28 | 100% |

Full scorecard: [`evals/SCORECARD.md`](evals/SCORECARD.md).
<!-- evals:end -->
- **Safety case.** [`docs/safety-case.md`](docs/safety-case.md) covers six hazards: missed emergency, wrong referral, medicine advice, data leak, wrong unit, and AI misuse. For each it gives the controls, the tests that show they work, and the residual risk.
- **Regulatory note.** In Kenya, software that makes diagnostic or treatment claims may be regulated as a medical device by the Pharmacy and Poisons Board. Keep product copy within "screening, education, referral" until a regulatory pathway is decided.

---

## Privacy & data protection

Designed for the **Kenya Data Protection Act 2019** and the **Digital Health Act 2023**:

- Health data is sensitive personal data. Collection is consent-based, and SMS consent is recorded explicitly with an opt-out path (`src/db/smsConsent.ts`).
- Data minimisation: LLM payloads are de-identified; public aggregates are small-cell suppressed.
- Row-level security in Supabase scopes each CHP to their own records; the service role is used only in server functions.
- Before processing real patient data at scale, register with the ODPC as a data controller/processor and complete a Data Protection Impact Assessment.

- **Test-strip reader (research prototype, off by default).** Photos are analysed on the phone and never uploaded or stored. EXIF metadata is discarded with the file, and only the CHP-confirmed result is kept, on the phone, unlinked to any member. See [`src/labs/rdt-reader/README.md`](src/labs/rdt-reader/README.md).

---

## Testing & CI

- **Vitest + Testing Library + fake-indexeddb.** 740+ tests cover scoring, danger-sign rules, referral notes, triage, guidance, longitudinal logic, FHIR/DHIS2 mapping, SMS commands, export and auth helpers.
- **Accessibility.** `src/design/__tests__/tokens.test.ts` checks every text/background colour pair against WCAG 2.1 AA in both themes and that `src/index.css` matches the tokens; `src/test/__tests__/a11y.site.test.tsx`, `a11y.app.test.tsx` and `a11y.chp.test.tsx` run axe-core on the public site, public app and CHP/supervisor screens in light and dark.
- **Synthetic data** (`data/synthetic/`): `npm run synth` writes a seeded, fully fake population (wards, CHPs, members, repeat visits over 12–24 months, referrals, linkage, BP and glucose trajectories, danger-sign checks, drop-out), calibrated by sex and age band to Kenya STEPS 2015, with planted data problems for quality checks to catch. Every parameter and its source is in [`data/synthetic/PARAMETERS.md`](data/synthetic/PARAMETERS.md). No real person's data is used anywhere in the repo.
- **Analytics pipeline** (`analytics/`, `npm run pipeline`): loads a Supabase-shaped export incrementally into month-partitioned Parquet and DuckDB, then runs SQL models to build the care cascade, follow-up and linkage, BP and diabetes control, and CHP workload marts. Every model has quality tests; bad rows are quarantined with a reason, and exports apply small-cell suppression. Indicator definitions are shared with the app through `src/indicators/definitions.json`, and a test checks that the SQL care cascade equals the app's. Data dictionary: [`docs/analytics/data-dictionary.md`](docs/analytics/data-dictionary.md). The `pipeline` CI job runs it on synthetic data and uploads the data-quality report.
- **Research** (`research/`): an indicator framework, a validation analysis plan (no validation has been done yet), an impact evaluation design, and a reproducible Quarto notebook on the pipeline marts (`npm run research:render`), all on synthetic data.
- **RLS tests** (`npm run test:rls`) apply all migrations to a real Postgres and check every access rule: CHP isolation, supervisor scope, role escalation, public-user isolation, and server-only tables.
- **GitHub Actions** (`.github/workflows/ci.yml`) runs typecheck, lint, tests and build (including the service-worker check), plus the RLS suite, the analytics pipeline and the research notebook render as separate jobs, on every push to `main` and on every pull request.

---

## Known gaps before commercial launch

Tracked honestly so reviewers and funders see the real state:

1. **CHP vs public accounts are not separated in the database.** Any signed-in account, including a public self-screen user, can create its own `users` row as a `chp` and write members and assessments under its own id. It can never see anyone else's data, but such rows would be counted by `/api/insights`. Fix: invite-only CHP onboarding (server-created accounts) and an `is_verified_chp` flag checked by the write policies.
2. **Rate limits are per instance.** The AI endpoints have per-client limits, but they are counted in each function instance's memory. Add a Vercel WAF rate-limit rule on `/api/*` for a platform-wide quota before public launch.
3. **Observability.** No error tracking or uptime monitoring. Add Sentry (or similar) with PII scrubbing, and add its origin to the CSP.
4. **Wards are not synced.** Sync nulls `ward_id` because ward ids are generated per device, so per-ward cloud aggregates are empty until a canonical server-side ward list exists.
5. **Illustrative tools need clinical review.** The metabolic twin's curves and the enterprise ROI rates are teaching shapes and rough assumptions, labelled as such. Replace them with a validated risk model and sourced rates before any real use.
6. **Clinical validation.** Screening performance (sensitivity, specificity, referral completion) has not yet been measured in a Kenyan field cohort.

Resolved: authentication on `/api/sms/inbound` (shared secret), per-client rate limits on the AI endpoints, dev/prod parity (`server.ts` mounts the `api/` handlers), a Content-Security-Policy, and a copy review that renamed the "reversal" plan to a lifestyle plan.

---

## Project layout

```
api/                 Vercel serverless functions (see API reference)
  _lib/              Shared request hardening (not deployed as routes)
assets/brand/        Icon SVG sources (rendered by npm run icons)
analytics/           Data pipeline: DuckDB + Parquet, SQL models, quality tests (npm run pipeline)
research/            Indicator framework, validation plan, evaluation design, Quarto analysis
data/synthetic/      Seeded synthetic population generator (npm run synth) + PARAMETERS.md
public/              Static files copied as-is (icons, push-sw.js, _redirects)
scripts/check-sw.mjs Post-build precache guard
scripts/test-rls.sh  Run Supabase migrations + RLS tests in Docker
server.ts            Local/self-hosted Express server
src/
  ai/                Offline guidance, triage, LLM client + de-identified payloads
  auth/              CHP (Supabase) and public session handling
  components/        UI components; assess/ = the screening wizard steps
  db/                Dexie schema, sync, FHIR, DHIS2, SMS, cascade, longitudinal
  i18n/              sw/en strings
  pages/             Route screens (all but the screening path are lazy-loaded)
  pages/site/        Public programme site (/about, /science, …)
  scoring/           FINDRISC, WHO/ISH CVD, BP triage, combined risk
  site/              Bilingual long-form content for the programme site
  brand.ts           Brand name, coach name, colours, URLs (single source)
supabase/
  migrations/        Schema + RLS policies, applied in order
  tests/             RLS test suite and test-only Supabase stub
vite.config.ts       Build + PWA/service-worker configuration
vercel.json          Deployment, rewrites, headers
```

---

## Installing on Android

Open the deployed URL in Chrome, then tap **⋮ → Install app** (or **Add to Home screen**). Long-press the icon for shortcuts: *Self-Test*, *AI Navigator*, *CHP Screen*.

---

## License

MIT. See [LICENSE](LICENSE).
