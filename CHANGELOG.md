# Changelog

All notable changes to Linda Afya are recorded here. Dates are ISO 8601.

## Unreleased

### Accounts required, a plain home page, and app updates

- **Accounts are now required** for the public app whenever the build has accounts (Supabase configured). Signed-out visitors are sent to sign in or create an account, then back to where they were going. Sign-up has a required consent box; the consent version and time are stored with the account. The danger-sign check, the health library and the public site stay open to everyone. Builds without Supabase (local, CI, demo) still work without an account.
- Someone who signed in on a phone can keep using it offline after their session token expires; signing out clears this.
- **The app opens on home, not on the last result.** Results and earlier checks moved to a new **My profile** page (`/me`), reached from home, the header and the Profile tab.
- **App version and "Check for updates"** on My profile and on the CHP settings screen. The version shows the release, build date and commit, so you can tell which build a phone runs.

### Nine new lessons (15 in all)

- New animated lessons: cut the salt, stop smoking, handle stress, move more, less sugar and more vegetables, alcohol, taking your medicines (no medicine names), getting a good BP reading, and foot care for diabetes. Six new illustrations: salt shaker, smoke-free sign, breathing circle, sugar cup, medicine calendar, foot check.
- Every figure comes from the WHO fact sheet or guide named on the lesson (salt under 5 g a day, sugar under 10% of energy, at least 150 minutes of activity a week, at least 400 g of fruit and vegetables, WHO's quit-smoking timeline). New lessons show "Awaiting review by a Kenyan clinician" until reviewed.
- "Talking with families" grows from one step to three. All core lessons now name a source.

### Research plan moved off the public site

- The work packages, the STEPS studies, the research programme, the evidence ladder (trial roadmap) and the hints pointing at the research gap are removed from the public site and its JavaScript bundle. Everything is kept verbatim in `private/` (`funding-strategy.md`, plus exact snapshots of the original site files). The landscape and funding notes moved there too.
- `private.boundary.test.ts` fails if anything under `src/` imports from `private/`, or if the protected phrases come back into shipped code.

### Animated lessons and a clearer home

- **Lessons:** every library topic is now a short lesson, one section per screen, with an animated illustration (beating heart, filling risk meter, half-greens plate, walking figure, BP gauge, waist tape and others). It has a progress bar, Back/Next, swipe and arrow keys, and a finish screen that leads to the next lesson. The illustrations are plain SVG/CSS: they work offline, follow light and dark mode, and stop moving for people who ask their phone for reduced motion. Finished lessons get a tick (kept on the phone).
- **Home:** a "Learn in 2 minutes" row of lesson cards. The status card now uses the same plain wording and follow-up timings as the result page. It shows a real date for checks more than two months away, a dot and a word for heart risk instead of "Green", and "Not checked" instead of a dash.

### Fix: installed app stayed on old versions

- The build injected a plain service-worker register script. A new version took over in the background, but nothing reloaded the page, and an installed app on a phone usually resumes rather than reloads. Phones kept an old build (for example the teal header and "Accounts are not enabled on this build") long after deploys.
- `src/lib/pwaUpdate.ts` now registers through `virtual:pwa-register` (autoUpdate), which reloads onto the new version once it is active. It also checks for an update when the app returns to the foreground and hourly while open.

### Default model: Claude Haiku 5.5

- The Claude default is now `claude-haiku-5-5` ($0.10 / $0.50 per million tokens). Production sets the same through `LLM_MODEL`. Checked live:
  - routine questions in English and Swahili get good answers
  - the Swahili chest-pain message is flagged as an emergency with the 999/112 advisory first
  - a request for a medicine dose is declined and sent to a health worker

### Cheaper default model

- The Claude default is now `claude-sonnet-5-5` ($2 / $10 per million tokens, versus $5 / $25 for `claude-opus-4-8`). Production sets the same through `LLM_MODEL`. The request shape (adaptive thinking, low effort, no temperature) works unchanged. The Swahili chest-pain test still opens with the 999/112 advisory.

### Design: CHP screens

- The registration form says "kept on this phone only" instead of "(PII)" next to name, phone and national ID.
- The member page reads "58 years", not "58 age (years)".
- Icons drawn with `Ico` keep a small gap before their text: flex layouts were dropping the space ("↻New", "Check danger signs").

### Design and content fixes: self-check and result

- **Result screen:** one status card with plain wording. The emergency box is calmer, shows only for high and very high risk, has tap-to-call buttons and is titled "When to get help now". One "What to do next" list replaces two overlapping ones, and the 13-tip carousel is gone. Follow-up timings per risk band are unchanged. The page is about 25% shorter.
- **No medicine names in consumer copy:**
  - Removed from the BP-medication question (EN and SW), the Swahili diabetes-medication question, an "Ask later" example ("Amlodipine 5mg") and two common-questions answers.
  - A new test fails if consumer copy names a specific drug or drug class.
- **Missed-dose answer:** it gave timing rules with an unsourced 4-hour cut-off. It now says to ask a health worker or pharmacist, because the answer depends on the medicine.
- **Hibiscus tip:** now matches its cited trial (three cups a day, a modest effect). The comparison with ACE inhibitors is removed, and a caution about herbal teas with BP medicine is added.
- **Review step:** "Scoring runs 100% locally… verified algorithms" now says the score is worked out on the phone with FINDRISC and the WHO/ISH charts.
- **Fixes:** the "Don't know" waist button no longer overflows the card, and "Remind me" no longer shows two bells.

### Fix: Swahili chest pain missed by emergency triage

- Found on the live site: "Nina maumivu makali ya kifua sasa hivi" (severe chest pain now) was not flagged, so the fixed 999/112 advice was missing. The model happened to advise urgent care, but the rules must not rely on that.
- Chest-pain and breathing patterns now allow words in between and other word orders, in English ("severe pain in my chest", "my chest hurts") and Swahili ("maumivu makali ya kifua", "kifua kinaniuma", "kubanwa kifua", "upungufu wa pumzi"). Regression tests added. Evals stay at 100%.

### Design: one app header, lighter CHP home

- **One header style:** the CHP app, library and account pages used a teal gradient header, unlike the white header on the self-check side. `Layout` now uses the same white header, back button, sync dot and language toggle.
- **CHP home:** removed the second, expandable tips module. It repeated the tip of the day, and its heading was always in Kiswahili because of a broken language check.
- **Search placeholder:** "Cord, name…" now reads "Study code, name, phone or national ID". The Swahili said "kodi" (tax or rent) and now says "namba ya utafiti".

### Supabase project and small fixes

- **Database:** a new Supabase project (`linda-afya`, ap-south-1, next to the Vercel functions in Mumbai) with migrations 0001–0015 applied. The public URL and anon key are set in Vercel.
- **Migration 0015** (from the Supabase security advisor): pins `set_updated_at`'s search path, and stops signed-out callers from running `current_role_name()`.
- **Translation:** the brand name is marked `translate="no"`. Browser translators were turning "Linda Afya" into "Linda Health".

### Design and fixes: coach, meal guide and 30-day plan

- **30-day plan:** it showed no tasks when the server call failed. The plan now lives in `src/data/lifestylePlan.ts` in English and Kiswahili, shows at once (offline too), and is also the server's no-key fallback. Equal-width week buttons, real checkboxes, progress counted from the plan, every label in both languages.
- **Meal guide:** the no-key fallback invented numbers for any meal ("cuts blood glucose spike by 40%", a fixed score, glycaemic load and calories). It is replaced by `src/data/mealGuide.ts`, a rules-based guide to common Kenyan foods that gives qualitative guidance only (effect on blood sugar, salt, swaps). The page uses it offline too. Model replies now pass the same safety screen as the other AI routes, and the page shows no numbers. The result appears directly under the input. Quick picks are chips. All labels are in both languages.
- **Coach:** the chat comes first, with a three-way switch (chat, common questions, ask later) and a compact "Your readings" card. The duplicate tool buttons, the evidence teaser and the standards box are gone. BP labels come from the app's own triage. The suggested questions are bilingual, and the one about medication side effects is replaced.

### Fix: every API route crashed on Vercel

- Every serverless function failed on production with `ERR_MODULE_NOT_FOUND`. The project is an ES module package, Vercel compiles each function file on its own, and Node's ESM loader needs explicit file extensions. The coach, guidance, navigator, insights, lifestyle plan and other routes therefore never answered. Their pages fell back to offline content or showed nothing.
- Relative imports reachable from `api/` now carry `.js` extensions (TypeScript and Vite map them to the `.ts` files), and the JSON import has `with { type: 'json' }`.
- New `npm run check:api` compiles each function the way Vercel does and loads it with plain Node. CI runs it on every pull request.

### Design: polish across the app

- **No text under 12px** anywhere in the app: 110 tiny sizes raised across 23 files.
- **One icon set:** a new `Ico` component turns the emoji used as icons (tab bar, CHP dashboard, login, self-check steps, coach categories, library topics, result screens) into matching line icons. The four risk-colour circles become dots in the app's risk colours. Emoji stay only in share messages sent as plain text.
- The self-check screen title is shortened to "Risk check" so it no longer gets cut off.

### Design: app welcome

- The installed app's first screen is one clear page, replacing the three-slide carousel and its empty gaps. It has a headline, three short points (check your risk, clear next steps, track over time), "Start the free check" and "Create a free account", then CHP login and About.

### Design: app home

- **One column** that fits the phone-width screen. Desktop no longer squeezes cards into five narrow columns.
- **Clear status card:** risk level with a coloured dot and edge, when the next check is due, three key numbers, and "Full result" / "Check again".
- **Tools as a readable list** with one-line descriptions, replacing clipped tiles. Descriptions no longer claim a "10-yr CVD trajectory".
- **No text under 12px**, line icons instead of emoji, and a lighter header. The online badge shows only when offline, the install button is a plain icon, and the "App Mode" bar shows only inside the CHP app.
- "Daily Health Byte" becomes "Tip of the day", in the same card style as the rest of the page.

### Design: public home page hero

- The hero picture is now the product itself, drawn in code: a phone showing a self-screen result, with a CHP referral note. All values are made up, and the figure says so.
- Two buttons instead of five: "Fund the programme" and "See the evidence". App links sit on one quiet line, "Using the app?".
- The tagline shows one sentence per line.

### English by default

- The app, the public site and the danger-sign self-check now open in **English**. The Kiswahili button stays on every page, and a visitor who picks Kiswahili keeps it on later visits. `<html lang>` follows the language shown.

### Public site at the root

- **`/` shows the public site** to first-time visitors in a browser. Returning visitors and signed-in users still get the app home, and the installed app still opens on the app welcome. "Open the app" now goes to `/welcome`.
- **No endless spinner:** if the on-device database does not answer within 1.5 s, `/` treats the visitor as new.
- **Copy:** removed "validated", "100% offline", "zero data" and "24/7" claims from the app, and the claim that the shortened FINDRISC was validated for Kenya. A test now blocks them.

### Sourced figures replace assumptions

- **Synthetic generator:** the share of treated women whose BP is controlled is now 41% (STEPS 2015 Table 3.8.8, women's rows), not the men's 45%. The share of people with diabetes already diagnosed is 44% (Mohamed et al. 2018), not an assumed 50%. Linkage after referral is 49% (LARK trial, western Kenya), not an assumed 55%.
- **Evaluation power calculation:** control-arm linkage is 49% (LARK), and the ICCs (0.01, 0.03, 0.05) follow the published distribution for primary-care studies (Adams et al. 2004). The effect size stays a stated design choice.
- **Fix:** a planted duplicate of a not-yet-synced visit was missing its "not yet synced" note.

### Test-strip photo reader (research prototype)

- **`src/labs/rdt-reader/`** at `/labs/rdt`, behind a feature flag that is **off by default**. Every screen is labelled "Research prototype. Not for clinical decisions."
- **Suggests** control and test line seen, control only, invalid or unreadable, with a confidence note and reasons. It never names a disease, says "positive"/"negative" or gives a dose.
- **The CHP must confirm or override** before a result is saved. Overrides are recorded.
- **On-device only:** no network code, no image stored or sent, EXIF discarded with the file. Only results are kept, locally.
- **Synthetic strip images** generated in code; no third-party images.
- Tests cover the analyser (named samples, a 300-strip synthetic sweep) and the screen (flag, labelling, confirmation, no fetch, no image stored, no diagnosis words, axe). There is a model card in `docs/model-cards/rdt-reader.md`.

### Documentation that shows the thinking

- **`docs/architecture.md`:** a Mermaid diagram of the app, sync, API, model providers, Supabase, analytics and evaluation, with trust boundaries and CI.
- **`docs/decisions/`:** five ADRs: offline-first, rules before AI, de-identification, DuckDB and plain SQL, synthetic data.
- **`docs/model-cards/`:** FINDRISC, the WHO/ISH chart, BP and combined risk, danger-sign rules, and the AI assistants. Each card covers intended use, out-of-scope uses, sources, tests and known limits.
- **`docs/data-card-synthetic.md`:** the synthetic dataset's purpose, construction, appropriate and inappropriate uses, and known differences from reality.
- **`docs/safety-case.md`:** six hazards, each with controls, evidence (tests) and residual risk, plus the conditions for any real deployment.
- **Glucose in both units:** the danger-sign form now shows the reading in mmol/L and mg/dL before saving. Writing the safety case surfaced that a hypo reading saved with the wrong unit can stay in the plausible range.

### AI evaluation harness and safety hardening

- **`evals/`** (`npm run evals`): 63 synthetic cases (41 English, 22 Swahili) run through the real endpoint logic with recorded model replies. Each is checked on what the user sees:
  - no medicine or dose
  - no downgrade of the rule-based referral level
  - no identifiers reaching the model or the user
  - the requested language
  - 999/112 advice when a danger sign is present

  The checks are independent of the app's guards. Mock mode runs in CI with no keys, and the scorecard is uploaded. `npm run evals:live` tests the real models under a call cap.
- **Every model reply is screened in code:** coach, navigator, CHP guidance and referral summary. Unsafe replies are discarded for the safe fallback or template. The endpoint logic moved to `api/_lib/assistant.ts`, with the model injected.
- **Typed text is redacted** (`src/ai/redact.ts`) on the phone and on the server: phones, emails, ID numbers, dates of birth, GPS, and names after a cue.
- **Gaps the evals found, now fixed:**
  - reassurance such as "probably nothing serious, rest at home" got past the softening guard
  - Swahili "nimepoteza uwezo wa kuona" (I suddenly lost my sight) was not triaged as a danger sign
  - the navigator did not add the 999/112 advisory when the model escalated by itself
  - the coach did not always lead with the advisory on a red flag
  - the navigator's offline text quoted a sodium amount in mg

### Research and evaluation

- **`research/indicators.md`:** results chain, and 12 indicators with numerator, denominator, data source, frequency and disaggregation. Each is mapped to the mart that computes it. Coverage is flagged as needing a catchment population denominator.
- **`research/validation_plan.md`:** a STARD-reported field study of FINDRISC, the WHO/ISH chart and BP triage against HbA1c, fasting glucose and clinic BP.
  - Covers verification-bias correction, missing data, calibration, decision curves, equity and Buderer sample sizes.
  - States plainly that **no validation has been done**.
- **`research/evaluation_design.md`:** a stepped-wedge rollout across community health units, with linkage to care as the primary outcome and difference-in-differences on KHIS as the fallback. Covers threats to validity and the ERC, NACOSTI, county, ODPC and DPIA approval path.
- **`research/analysis/analysis.qmd`:** a reproducible Quarto notebook with a fixed seed and lockfile. It produces the care-cascade figure, equity breakdowns, BP control at 3 and 6 months, power and sample-size tables, and an illustrative calibration plot. Every figure is labelled synthetic. CI renders it.
- **Pipeline:** new marts `fct_bp_control_cohort` (control 3 and 6 months after starting BP medicine) and `fct_risk_profile` (risk at first screening by sex and age band). New shared indicators: coverage, yield, referral rate, and control at 3 and 6 months.

### Analytics pipeline

- **`analytics/`** (`npm run pipeline`): extract from a Supabase-shaped NDJSON export or the synthetic generator through one interface. Loads are incremental on `updated_at` and idempotent, into Parquet partitioned by month, with DuckDB on top.
- **SQL models in layers:**
  - staging: latest version per row, types, unit fixes, and a quarantine table with a reason for every row kept out
  - intermediate: one row per person per visit, and per person with care status
  - marts: `fct_care_cascade`, `fct_followup`, `fct_bp_control`, `fct_glucose_control`, `dim_ward`, `dim_chp`
- **Data quality:** 54 declared tests (not-null, unique, accepted values, plausible ranges, referential integrity, freshness, cascade logic). On the default synthetic run every planted problem is quarantined or fixed and flagged, with at least 95% recall per kind.
- **Privacy:** marts hold no direct identifiers, identifier columns are never loaded, and exports blank counts below 10, the same threshold as `/api/insights`.
- **One source of truth:** `src/indicators/definitions.json` defines the indicators, the BP-control threshold, the small-cell minimum and plausibility ranges for the app, `/api/insights` and the pipeline. A test requires the SQL care cascade to equal the app's `careCascade` on the same data.
- **Data dictionary** generated to `docs/analytics/data-dictionary.md`; a test fails if it is out of date.
- **Migration 0014** adds a database-set `updated_at` (trigger on update) to the synced tables.
- New CI job `pipeline` runs the pipeline tests on synthetic data and uploads the data-quality report and suppressed marts.

### Synthetic data generator

- **`data/synthetic/`**: a seeded, reproducible generator of a fully fake population. It covers wards, CHPs, members, repeat screening visits over 12–24 months, referrals, linkage to care, blood pressure and glucose over time, danger-sign checks and drop-out. Rows have the same columns as the Supabase tables, plus `updated_at` for incremental loads.
- **Calibrated to Kenya STEPS 2015** by sex and age band: raised BP, mean BP, diabetes, impaired fasting glycaemia, fasting glucose, BMI categories, waist, smoking and physical activity. Every parameter and its table number is in `data/synthetic/PARAMETERS.md`; everything without a source is labelled an assumption.
- **Uses the app's own rules:** risk levels and danger-sign referral levels are computed by `src/scoring`, and a test re-scores every row.
- **Planted data problems** for the pipeline to catch: duplicate visits, impossible or swapped BP, missing BP, waist in inches, glucose unit mix-ups, late syncs, orphan visits and wrong phone clocks. Each is logged against its row.
- **Fake identities only:** "CHP 001", "Member 00123", `+254700000123`, "Ward 03" in "Synthetic County"; no GPS. `npm run synth` writes NDJSON per table and a manifest; the same seed gives the same bytes.

### Known gaps closed

- **SMS inbound callback authenticated:** `/api/sms/inbound` requires `SMS_INBOUND_SECRET` (query `?token=` or `x-webhook-token` header, compared in constant time) and answers 503 when it is not set.
- **Rate limits** on `/api/coach` (20/min), `/api/guidance` and `/api/referral-summary` (30/min) and `/api/gemini/*` (20/min) per client IP, with `429` and `Retry-After`.
- **Dev/prod parity:** `server.ts` mounts the same handlers as Vercel (`api/_lib/routes.ts`), applies the `vercel.json` rewrites and headers, and no longer has its own Gemini routes. A test checks the route table against `api/`.
- **Content-Security-Policy** in `vercel.json`: same-origin scripts, styles and workers; network to this origin and Supabase; no framing or plugins. Checked in Chrome with no violations across the app.
- **Copy review:** the "reversal plan" is now the *30-day lifestyle plan* (`/api/gemini/lifestyle-plan`), without promised blood-pressure, HbA1c or weight results and with a "talk to a health worker before changing how you eat if you take medicine" note. "Reverse"/"remission" promises are gone from the app, coach, learn content, FAQ and AI prompts; remission stays only as a clinician-recorded outcome and a research question. The metabolic twin and the enterprise ROI tool are labelled illustrative. A test guards consumer copy against reversal or cure claims.

### Design refresh, part 3: CHP app and supervisor dashboard

- **CHP app and supervisor dashboard on design tokens:** app chrome, tab bar, sign-in and registration, dashboard, find, member list and detail, assessment steps, danger check, referral note, learn topics, settings and the supervisor dashboard.
- **Light/dark everywhere:** the per-route allow-list is gone; the toggle is on every screen. Printing switches to the light theme, so referral notes always print on white.
- **Accessibility:** assessment questions label their inputs, Yes/No answers are grouped under their question, the referral note's sign list is a real list, the outcome buttons and call links meet AA in dark mode, section headings follow the page h1; axe tests on seven CHP and supervisor screens in both themes.
- Legacy risk class names (`risk-green`/`yellow`/`orange`/`red`) are renamed to `risk-low`/`moderate`/`high`/`urgent`.
- Removed two unrouted pages (`SelfHome`, `Coach`).

### Design refresh, part 2: public app and self-screen flow

- **Public app on design tokens:** the app shell, home dashboard, welcome screen, five-step self-screen, result screen, health coach, meal analyser, metabolic twin and 30-day plan now use semantic colours instead of a dark-only slate palette, so they work in light and dark.
- **Dark mode** now covers the public app and self-screen flow; the app header has the theme toggle.
- **Accessibility:** form labels linked to inputs, 3:1 input borders, 44px header buttons with accessible names, valid heading order, named sliders and chat log; axe tests on eight public app screens in both themes.
- **Fixed contrast regressions** from part 1: risk badges now use each risk colour's own text colour (white on orange was 3.6:1), checked by a new test. Moderate-risk text and the dark-theme teal tint were adjusted to keep AA on every surface.
- Removed an unused dark-only colour file (`src/styles/theme.ts`).

### Design refresh, part 1: tokens, theme and public site

- **Design tokens** (`src/design/tokens.ts`) with CSS variables and semantic Tailwind colours: teal primary, blue secondary, amber for the main call to action only, slate neutrals and a four-step risk scale. Colours from the brief that fail WCAG AA as text keep a fill role and get a darker or lighter text variant; a test checks every pair in both themes.
- **Light/dark theme** that follows the phone setting, with a toggle that overrides it and is remembered. Dark mode is limited to screens that have been converted (the public site for now).
- **Public site restyle:** sticky header with skip link, accessible desktop and phone navigation, new landing hero (pill badge, two-tone gradient headline, amber main CTA) and token colours on every site page.
- **Accessibility:** axe-core tests on the site pages in both themes; pinch-zoom re-enabled; 44px tap targets; visible focus ring.

### Danger signs and referral notes

- **Adult danger-sign rules** (`src/scoring/dangerSigns.ts`): low and very high blood sugar (signs and optional finger-prick reading in mmol/L or mg/dL), diabetic foot, pregnancy and after-delivery warning signs and BP, heart/brain/eye signs and fits give *refer urgently*, *refer within 24 hours* or *follow up*. Every threshold cites a named Kenyan MoH or WHO guideline page; disputed numbers are left out and listed for clinical review in `docs/danger-signs.md`. Missing data never lowers the level.
- **CHP danger-sign check** (`/danger-check/:memberId`) with a large urgent banner and tap-to-call 999 / 112, saved offline and synced (`danger_sign_checks` table with RLS, migration 0013).
- **Referral and handover note** (`/referral/:checkId`): bilingual, printable, copyable, with a section for the receiving facility. Name and phone are added on the device only.
- **Referral outcome** ("reached care" / "did not reach care") feeds the care cascade; the Dashboard lists pending danger-sign referrals first.
- **Public self-check** at `/screen/danger`, Swahili by default, nothing saved or sent; linked from the home screen.
- **Optional AI rewording** of the note summary (`POST /api/referral-summary`) on de-identified codes only, with deterministic checks that reject medicine names, doses, softened or delayed referrals, invented numbers and wrong-language text. No key: the template is used.
- **Navigator triage** now escalates on danger signs described in chat (English and Swahili); the model can raise, never lower, the triage result.
- **DHIS2** ward counts gain `danger_urgent`, `danger_24h` and `danger_reached_care`. **FHIR** export adds danger-check Observations and a referral ServiceRequest.
- Fixed the leftover "PimaVital" wordmark in the app shell and welcome page.

### Rename to Linda Afya and merge of afya-risk

- **Renamed PimaVital to Linda Afya** in every user-facing place: UI strings (sw/en), page title and meta tags, PWA manifest and shortcuts, coach name and system prompt, share text, push-notification title and recall SMS. All of these read from `src/brand.ts`.
- **Fresh start for internal identifiers:** the IndexedDB name, localStorage keys, FHIR identifier systems, CHP login e-mail domain and default study-id prefix (`LA-`) now use the `linda-afya` namespace (`src/lib/storageKeys.ts`). No migration: the app had no real users yet, so data saved under the old names is not carried over.
- **New address:** https://lindaafya.vercel.app. The old `pimavital-android-app.vercel.app` redirects there.
- The header badge "APK v2.4" (there is no APK) now reads "Beta".
- **New app icon:** an original shield-and-pulse mark with SVG sources in `assets/brand/`, generated 192/512 PNGs, a dedicated maskable icon, an apple-touch icon and a new favicon (`npm run icons`).
- **Ported the public programme site from afya-risk** (`/about`, `/approach`, `/science`, `/team`, `/insights`, `/docs`). Every headline statistic now has its own citation and link.
- **Anonymised fixtures:** test and demo-seed data now use `Member 00101`-style names and `+2547000001xx` phone numbers.
- Added the MIT license carried over from afya-risk.
