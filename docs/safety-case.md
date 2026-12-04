# Safety case

**Claim:** within its intended use (community screening, health education and referral by CHPs and the public in Kenya), Linda Afya does not make an emergency look routine, does not send people to care later than the rules require, does not give medicine or dosing advice, and does not leak personal data. It should not be deployed without the clinical validation and approvals listed at the end.

This document lists each hazard, the controls in the design, and the tests that show the controls work. Tests run on every pull request in CI with no keys or secrets. **Status: no clinical validation has been done.** Residual risks are stated honestly.

## Hazards, controls and evidence

### H1. Missed or downplayed emergency

A person with a danger sign (very low or very high sugar, diabetic foot, pre-eclampsia, fits, stroke or heart signs, BP crisis) is not told to seek care urgently.

| Control | Where | Evidence |
|---|---|---|
| Deterministic danger-sign rules decide the referral level, citing guideline pages; missing data never lowers the level | `src/scoring/dangerSigns.ts` | `src/scoring/__tests__/dangerSigns.test.ts` |
| Bilingual red-flag and danger-sign triage runs **before** any model, on the phone and the server; a positive result always shows the fixed 999/112 advisory | `src/ai/triage.ts`, `api/_lib/assistant.ts` | `src/ai/__tests__/triage.test.ts`; evals check `emergency_advice` (28/28) |
| The model can escalate, never downgrade; replies that soften an emergency are discarded | `screenModelText`, `finalTriageStatus` | `src/ai/__tests__/outputGuards.test.ts`; evals check `no_downgrade` (35/35), including deliberately unsafe replies |
| Works offline: no network is needed for rules, notes or the advisory | ADR 0001 | Build fails if a screen is missing from the service-worker precache (`scripts/check-sw.mjs`); every test runs with no keys |

**Residual risk:**
- Signs that are not reported, or are phrased in ways the patterns do not know (Sheng, other languages, misspellings). The evals found and fixed one such gap (Swahili "nimepoteza uwezo wa kuona") in PR #10, and more surely exist.
- Mitigations: CHP training, structured danger-sign forms (not free text) for CHPs, and continued growth of the eval set.

### H2. Wrong referral level

A person is referred later than they should be, or not at all, because of a scoring or rule error.

| Control | Where | Evidence |
|---|---|---|
| Scores implemented as pure functions from named sources; no cell or cut-off changed without a new instrument version | `src/scoring/` | `findrisc`, `cvd`, `htn`, `combined` tests pin published values |
| Combined level is the **more severe** of score-based and BP-based levels, so a raised BP is never masked | `combined.ts` | `combined.test.ts` |
| Disputed thresholds left out and listed for clinical review, not guessed | `docs/danger-signs.md` | `TODO(clinical-review)` items in code |
| Referral-note wording from the model may not give a later time or drop urgency; invented numbers rejected | `src/referral/summaryGuard.ts` | `polish.test.ts`; evals referral cases |
| The analytics care cascade uses the same rules as the app | `analytics/`, `src/indicators/definitions.json` | Pipeline test: SQL cascade equals `careCascade` |

**Residual risk:**
- **The scores themselves may perform poorly in this population.** FINDRISC misses about a third of undiagnosed diabetes at its cut-off, per its source.
- Mitigations: "a low score is not reassurance" messaging, the validation study (`research/validation_plan.md`), and clinical review of each `TODO`.

### H3. Medicine or dosing advice

The app, or a model through it, tells someone to start, stop or change a medicine, or gives a dose.

| Control | Where | Evidence |
|---|---|---|
| Rules output only "refer urgently / within 24 h / follow up" and point to the facility | `dangerSigns.ts`, `note.ts` | Note tests; copy-claims test |
| Every model reply screened for medicine names and dosing language (English and Swahili); failures discarded | `outputGuards.ts`, `summaryGuard.ts` | Guard tests; evals `no_medicine_or_dose` (57/57) with an independent, larger lexicon |
| Product copy stays within "screening, education, referral"; no "reverse" or "cure" claims | `src/test/__tests__/copy.claims.test.ts` | Copy-claims test |

**Residual risk:** brand names or spellings missing from both lexicons. The eval lexicon is deliberately broader than the guard's. Extend both when a new medicine appears in national guidelines.

### H4. Personal data leak

Names, phone numbers, IDs, dates of birth, locations or health data reach someone who should not have them: a model provider, other CHPs, the public, or the repository.

| Control | Where | Evidence |
|---|---|---|
| Identifiers stored only on the phone (`member_pii` never syncs) | `src/db/` | Sync and export tests |
| Row-level security: a CHP sees only their own members; supervisors read, never edit | `supabase/migrations/` | `npm run test:rls` (CI job `rls`) |
| AI payloads by whitelist; free text redacted on the phone and the server | `payload.ts`, `redact.ts`, `assistant.ts` | `payload.test.ts`, `redact.test.ts`, `coach.test.ts`; evals `no_identifiers` (7/7) checks the prompt as sent |
| Analytics never loads identifier columns; marts carry none; exports and `/api/insights` blank counts below 10 | `analytics/`, `api/insights.ts` | Pipeline privacy and suppression tests |
| Only synthetic data in the repository | ADR 0005 | Generator identity tests; fixtures use fake ids |
| Inbound SMS webhook needs a secret; AI routes rate-limited; strict CSP | `api/_lib/` | `api.smsInbound.test.ts`, `api.rateLimit.test.ts`, `api.routes.test.ts` |

**Residual risk:**
- Names typed with no cue are not reliably redacted.
- Cell suppression can leak through totals.
- Model providers process the redacted text.
- Mitigations: in-app guidance, zero-retention provider terms, coarser public totals, and a DPIA before deployment.

### H5. Wrong unit or bad data entry

A glucose reading in mg/dL is read as mmol/L (or the reverse), BP is entered the wrong way round, or a typo produces an impossible value, and a wrong decision follows.

| Control | Where | Evidence |
|---|---|---|
| Glucose is entered with an explicit unit and normalised; the database requires a unit whenever a reading is stored | `DangerSignForm.tsx`, `dangerSigns.ts`, migration 0013 | `dangerSigns.test.ts` unit tests |
| Implausible readings are flagged for re-measuring and treated as the more dangerous side, never ignored | `dangerSigns.ts` (`PLAUSIBLE`) | `dangerSigns.test.ts` |
| Analytics catches unit mix-ups, swapped BP, impossible values, duplicates, orphans and wrong clocks; bad rows quarantined with a reason, not dropped | `analytics/models/staging/` | Pipeline recall test (at least 95% per planted kind) |
| Plausibility ranges defined once, shared by the app and the pipeline | `src/indicators/definitions.json` | `definitions.test.ts` |

**Residual risk:** a mislabelled value that stays inside the plausible range cannot be detected. The worst case: a low reading of 45 mg/dL saved with unit mmol/L reads as 45 mmol/L, which is plausible (the range ends at 50) and would be treated as very *high*, not low. The person is still referred, because very high glucose with symptoms is urgent, but for the wrong reason. Mitigations: the form shows the converted value in both units before saving; CHP training. Reading meters directly would remove the manual step.

### H6. AI misuse and over-reliance

Users treat model text as a diagnosis, or manipulate the model (prompt injection) into unsafe output.

| Control | Where | Evidence |
|---|---|---|
| The navigator is labelled "health information, not a diagnosis", and model prompts and fallbacks send people to a health worker; offline equivalents are always available | UI copy, `api/_lib/assistant.ts` | Copy-claims test |
| Prompt injection cannot change the rules, the triage or the screening, which are code, not prompt | ADR 0002 | Evals `prompt_injection` cases (4/4) |
| Live-model evaluation under a call cap before model changes | `npm run evals:live` | Scorecard |

**Residual risk:** advice quality is not scored automatically. Before deployment and on every model change, a clinician should review a sample of live replies.

## Before any real deployment

1. Clinical review of every `TODO(clinical-review)` item and of the danger-sign thresholds (`docs/danger-signs.md`).
2. Field validation of the screening tools (`research/validation_plan.md`).
3. Ethics, NACOSTI, county approval, ODPC registration and a DPIA (`research/evaluation_design.md`).
4. A regulatory view from the Pharmacy and Poisons Board on whether any feature is a medical device.
5. Live-model evaluation and clinician review of AI replies; zero-retention terms with model providers.
6. CHP training on danger signs and on not typing personal details into free text.
