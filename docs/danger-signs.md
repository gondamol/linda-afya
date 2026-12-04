# Danger signs and referral notes

Adult danger-sign checks for people with, or at risk of, type 2 diabetes and
high blood pressure, and for anyone who may be pregnant or gave birth recently.
The check turns what a Community Health Promoter (CHP) or a member sees into
one of three referral levels and a printable referral note.

> **Scope.** Screening, education and referral. The app never diagnoses, never
> names a medicine or dose, and never gives a treatment regimen. Child illness
> (IMCI) is out of scope.

| Where | What |
|---|---|
| `src/scoring/dangerSigns.ts` | The rules (`evaluateDangerSigns`), thresholds and unit conversion |
| `src/scoring/dangerSignTypes.ts` | Signs, levels, reasons |
| `src/scoring/dangerSignSources.ts` | The guideline sources cited by each rule |
| `src/db/dangerChecks.ts` | Offline storage, sync, referral outcomes |
| `src/referral/note.ts` | The bilingual referral and handover note |
| `src/referral/summaryGuard.ts`, `api/_lib/referralSummary.ts` | Optional, guarded LLM rewording of the summary |
| `src/pages/DangerCheck.tsx`, `src/pages/ReferralNoteView.tsx` | CHP screens (`/danger-check/:memberId`, `/referral/:checkId`) |
| `src/pages/DangerSelfCheck.tsx` | Public self-check (`/screen/danger`), Swahili first |
| `supabase/migrations/0013_danger_sign_checks.sql` | Cloud table and RLS |

## Referral levels

| Level | Shown as | Meaning |
|---|---|---|
| `URGENT_REFERRAL` | "Refer urgently, now" / "Mpeleke hospitali haraka, sasa hivi" | Go to the nearest facility now; call 999 or 112 if the person cannot travel safely. |
| `REFER_24H` | "Refer within 24 hours" / "Mpeleke kituo cha afya ndani ya saa 24" | Be seen at a facility within 24 hours; go sooner if a danger sign appears. |
| `HOME_FOLLOW_UP` | "No danger signs found: follow up" | Routine follow-up. |

## Principles

1. **Any single danger sign gives at least `URGENT_REFERRAL`.**
2. **Missing data never lowers the level.** An unmeasured reading adds nothing
   and removes nothing. An unknown pregnancy status counts as "possibly
   pregnant" unless the person is male.
3. **Readings are optional.** Many CHPs have no glucometer; signs alone are
   enough to refer.
4. **The level is the maximum over all rules.** Tests check that adding a sign
   or reading never lowers it.
5. **No invented thresholds.** Every number below comes from a named source.
   Where sources disagree, the disputed number is left out and marked
   `TODO(clinical-review)` in the code and in the list at the end of this page.
6. **Deterministic first.** The model never decides a level. It may only
   reword the note's summary, may sound more urgent, and is checked so it can
   never soften, delay or contradict the referral (see
   [LLM rewording](#optional-llm-rewording)).

## Sources

Page numbers are the printed page numbers of the edition named. Quotes were
checked against the PDFs in December 2026.

| Id | Source |
|---|---|
| KE-DM-2018 | Kenya National Clinical Guidelines for the Management of Diabetes Mellitus, 2nd ed., 2018 |
| KE-CVD-2018 | Kenya National Guidelines for Cardiovascular Diseases Management, 2018 |
| KE-OB-2026 | Kenya Ministry of Health, Basic Obstetric Protocols, 1st ed., 2026 |
| WHO-PEN-2020 | WHO Package of Essential Noncommunicable (PEN) Disease Interventions for Primary Health Care, 2020 |
| WHO-HEARTS-D-2020 | WHO HEARTS-D: diagnosis and management of type 2 diabetes (WHO/UCN/NCD/20.1), 2020 |
| WHO-HEARTS-P-2018 | WHO HEARTS technical package: evidence-based treatment protocols (WHO/NMH/NVI/18.2), 2018 |
| WHO-MCPC-2017 | WHO Managing Complications in Pregnancy and Childbirth, 2nd ed., 2017 |

Links are in `src/scoring/dangerSignSources.ts`.

## Rules

### Possible low blood sugar

| Input | Level | Source |
|---|---|---|
| Any of: confused or behaving strangely; heavy (cold) sweating; shaking; fainted or hard to wake | URGENT | KE-DM-2018 p.82 (presentation: profuse sweating, cold clammy skin, confusion, sudden collapse…); WHO-HEARTS-D-2020 Table 4 p.18 (sweating, trembling, confusion…) |
| Reading **≤ 3.9 mmol/L (≤ 70 mg/dL)** | URGENT | KE-DM-2018 §3.2.4 p.82 ("< 4 mmol/L"); WHO-HEARTS-D-2020 p.18 ("≤ 3.9 mmol/L (70 mg/dL)"); p.26 refer if unresolved |

### Possible very high blood sugar

| Input | Level | Source |
|---|---|---|
| Any of: vomiting; extreme thirst with lots of urine; deep or fast breathing; very drowsy | URGENT | KE-DM-2018 p.77 (DKA features: vomiting, lethargy, deep breathing); WHO-HEARTS-D-2020 pp.19–20 (refer all suspected DKA/HHS) |
| Reading **> 18 mmol/L (> 325 mg/dL)** with any sign above | URGENT | WHO-HEARTS-D-2020 p.20; WHO-PEN-2020 p.25 |
| Reading > 18 mmol/L with no sign | REFER_24H | WHO-PEN-2020 pp.23, 25 and WHO-HEARTS-D-2020 p.16: above 18 mmol/L, test ketones and refer if ≥ 2+. A CHP cannot test ketones, so the person is sent where they can be tested. **The 24-hour timing is a product decision, not a guideline number.** |

### Diabetic foot

| Input | Level | Source |
|---|---|---|
| Any of: open sore (ulcer); wound not healing; red, hot, swollen or pus; toe or foot black, blue or cold | URGENT | WHO-HEARTS-D-2020 pp.26, 34 (same-day for infected ulcer, spreading infection, critical limb ischaemia, gangrene); KE-DM-2018 pp.91, 100–101; WHO-PEN-2020 p.25 (refer if ulcer) |

KE-DM-2018 p.101 refers a *new ulcer without infection* within 24 hours. The
rule still gives URGENT because of principle 1; see TODO list.

### Pregnancy or after delivery

Applies when pregnancy status is pregnant, gave birth recently, or unknown
(and the person is not male).

| Input | Level | Source |
|---|---|---|
| Any of: severe headache; blurred vision or spots; pain in the upper belly; swelling of face or hands; fits | URGENT | KE-OB-2026 pp.17, 19 (severe headache, visual disturbance, epigastric/RUQ pain, convulsions); KE-CVD-2018 p.190; WHO-MCPC-2017 |
| **SBP ≥ 160 or DBP ≥ 110** | URGENT | KE-OB-2026 p.17 ("Systolic BP ≥160mmHg or diastolic ≥110mmHg"); KE-CVD-2018 p.190; WHO-MCPC-2017 |
| **SBP ≥ 140 or DBP ≥ 90** | REFER_24H | KE-OB-2026 p.17; KE-CVD-2018 pp.189–190; WHO-MCPC-2017; WHO-HEARTS-P-2018 p.37 (non-emergency referral in pregnancy) |

### Heart, brain and eyes (anyone)

| Input | Level | Source |
|---|---|---|
| Any of: sudden loss of vision; sudden weakness or numbness on one side; slurred speech or face drooping; chest pain; short of breath at rest | URGENT | WHO-HEARTS-P-2018 p.36; WHO-HEARTS-D-2020 p.26 |
| Fits or convulsions (anyone) | URGENT | KE-OB-2026 p.17; WHO-HEARTS-P-2018 p.36 (seizures) |

### Blood pressure (not pregnant)

| Input | Level | Source |
|---|---|---|
| SBP > 180 or DBP > 120 | URGENT | The app's existing crisis rule (`triageBp`), KE-CVD-2018 p.39 |
| SBP > 180 or DBP > 110 **with** a symptom (severe headache, chest pain, breathless, blurred vision, sudden vision loss, confusion, vomiting, drowsy, fits, one-sided weakness, slurred speech) | URGENT | WHO-HEARTS-P-2018 p.36; WHO-HEARTS-D-2020 p.26 |
| DBP > 110 without symptoms | REFER_24H | KE-CVD-2018 p.41 ("BP > 180 mmHg systolic and/or 110 mmHg diastolic" should be referred) |

### Units and implausible values

- Glucose may be entered in mmol/L or mg/dL. mg/dL ÷ **18.0** = mmol/L (the
  factor the guidelines use: 3.9 = 70, 18 = 325). Comparisons use the
  unrounded value; the stored `glucose_mmol` is rounded to 1 decimal for
  display.
- **Data-validation ranges, not clinical thresholds** (an assumption):
  glucose 1.0–50 mmol/L, SBP 70–260, DBP 30–150. Values outside are flagged
  "check and measure again" (`glucose_out_of_range`, `bp_out_of_range`) and,
  to keep principle 2, still treated as the dangerous side: very low glucose
  counts as low, very high glucose and BP as high.

## Rules version

Every saved check stores `rules_version` (`RULES_VERSION` in
`dangerSigns.ts`). Bump it whenever a rule or threshold changes, so old checks
can be told apart in analysis.

## Referral note

`buildReferralNote()` builds the note on the device from the saved check: the
level and its action, the reasons, signs, readings (with mmol/L conversion),
the latest screening result, the facility, CHP id, times, rules version, cited
sources, a blank section for the receiving facility, and a disclaimer. English
and Swahili. It prints with a print stylesheet (`window.print()`) and can be
copied as text.

Privacy is layered:

1. `buildReferralNote()` uses the study id and CHP id, never name or phone.
2. `summaryRequest()` is the only thing that may leave the device: level,
   reason and sign codes, readings, pregnancy status and the template
   paragraph. No ids, dates, names, phones, facility or free text.
3. `withIdentity()` adds name and phone from the local-only `memberPii` table
   for the screen and the printed copy, after any LLM step.
   `polishSummary()` refuses to run on a note that already has identity.

## Optional LLM rewording

`POST /api/referral-summary` rewords the summary paragraph only. On Vercel it
is rewritten to `/api/guidance?task=referral-summary` (the Hobby plan allows 12
functions per deployment); the dev server mounts the same core. With no `ANTHROPIC_API_KEY` it
returns 503 and the template stays: no-key mode is the default.

The server rebuilds the request from a whitelist (`sanitizeSummaryRequest`), so
any stray field is dropped. Both server and client check the text
(`checkReferralSummary`) and keep the template if it:

- names a medicine, dose, tablet or injection (`mentionsMedicineOrDose`);
- softens or cancels the referral (`softensReferral`);
- gives a later time than the rules (an urgent note may not say "24 hours",
  "tomorrow", "next week"…; a 24-hour note may not say "next week",
  "routine"…);
- leaves out urgency words on an urgent note;
- contains a number that was not in the input;
- is in the wrong language, empty or longer than 600 characters.

The level, reasons, readings and sources are never taken from the model.

## Chat triage

`src/ai/triage.ts` now also recognises these danger signs in free text
(English and Swahili) and escalates the health navigator before any model
call. `finalTriageStatus()` lets the model's reply raise routine to emergency,
never the reverse.

## Data, cascade and reporting

- **Storage:** Dexie table `dangerChecks` (v4), synced to
  `public.danger_sign_checks` with RLS mirroring `assessments` (owner CHP full
  access; supervisors read and delete). Deleting a member deletes their checks.
- **Referral outcome:** `pending` → `reached_care` or `not_reached`, recorded
  by the CHP on the note screen. `HOME_FOLLOW_UP` is stored as `not_referred`.
- **Care cascade:** a danger-sign referral counts as *referred*; a confirmed
  "reached care" counts as *linked* (`careStage`, `cascadeCounts`). The
  Dashboard lists pending danger referrals first, urgent then oldest.
- **DHIS2:** ward counts gain `danger_urgent`, `danger_24h` and
  `danger_reached_care`: checks made in the reporting month. Map them in
  `DHIS2_MAPPING` (see `src/db/dhis2.mapping.example.json`).
- **FHIR R4:** each check exports Observations (a danger-sign check with its
  signs; BP panel LOINC 85354-9; capillary glucose LOINC 41653-7 for mg/dL or
  14743-9 for mmol/L; pregnancy status LOINC 82810-3) and, when referred, a
  ServiceRequest (SNOMED 3457005 *Patient referral*, priority `stat` for
  urgent and `urgent` for 24 h, status `completed` once care is reached). All
  resources carry the check id as an identifier. Subject is the study id only.

## Tests

- `src/scoring/__tests__/dangerSigns.test.ts`: every sign, unit conversion,
  boundaries (3.9/4.0 mmol/L, 70/71 mg/dL, 18.0/18.1 mmol/L, 324/325 mg/dL,
  139/140, 159/160, 109/110, 180/181, 110/111, 120/121), pregnancy unknown,
  missing data, combinations and monotonicity.
- `src/referral/__tests__/`: note snapshots (en/sw), no PII before
  `withIdentity`, label copy rules, guard cases, server core with a mocked
  model, client fallbacks.
- `src/ai/__tests__/triage.test.ts`: danger-sign phrases and no-downgrade.
- `src/db/__tests__/`: storage, cascade, DHIS2 and FHIR.
- `src/pages/__tests__/`: public self-check and the CHP check → note flow.
- `supabase/tests/rls.test.sql`: `danger_sign_checks` policies.

## TODO(clinical-review)

These need a clinician's decision before field use. None of the numbers below
is used by the rules.

1. **Low-sugar cut-off between 3.9 and 4.0 mmol/L.** KE-DM-2018 says "< 4",
   HEARTS-D "≤ 3.9 (70 mg/dL)". The rule uses ≤ 3.9, so 71 mg/dL (3.94 mmol/L)
   is not flagged.
2. **Very high sugar alone → 24 h.** No source gives a time for a reading
   above 18 mmol/L without symptoms when ketones cannot be tested.
3. **Foot: new uncomplicated ulcer.** KE-DM-2018 p.101 says refer within
   24 h; the app refers urgently because every danger sign is urgent.
   "Black, blue or cold" paraphrases the sources (gangrene, critical limb
   ischaemia, pallor/pulselessness); no source uses these words.
4. **Extreme thirst** is listed in the sources as a general diabetes symptom,
   not as a referral trigger on its own. As a danger sign it may over-refer.
5. **Swelling of face or hands** was not found as a danger sign in the sources
   reviewed. It is kept because it was in the product brief; it may over-refer.
6. **Pregnancy, diastolic 100–109.** KE-OB-2026 p.19 refers at "160/100",
   lower than its own severe definition (≥ 110). DBP 100–109 gives REFER_24H.
7. **"Gave birth recently" has no number on purpose.** Sources give different
   windows: up to 12 weeks (KE-OB-2026 p.17), 4–6 weeks (KE-CVD-2018
   pp.189–190), new hypertension within 48 h of birth (WHO-MCPC-2017).
8. **Unknown pregnancy status with BP ≥ 140/90 gives REFER_24H** for any
   woman, including older women who cannot be pregnant. This follows
   principle 2 and may over-refer.
9. **Asymptomatic very high BP.** Sources disagree on an urgent cut-off
   without symptoms (HEARTS-D > 200/> 110; HEARTS-P > 200/> 120; KE-CVD
   > 180/110 "refer"). The app uses the existing crisis rule (> 180/> 120 →
   urgent) and DBP > 110 → 24 h.
10. **No first-aid line for low sugar.** The guidelines give a sugary drink to
    a conscious person; the app does not, because of the no-treatment rule.
    Decide whether a non-dose first-aid line is acceptable.
11. **Sources.** The KE-DM-2018 PDF came from a mirror (arua-ncd.org); no
    health.go.ke copy was found. KE-OB-2026 is the MoH "shareable, DO NOT USE
    FOR PRINT" edition. The 2024 Kenya Quality Obstetrics guideline was not
    found.
