# Synthetic data: parameters and sources

The generator in `data/synthetic/src/` builds a fake population of adults screened at home by Community Health Promoters (CHPs). It covers wards, CHPs, members, repeat screening visits over 12–24 months, referrals, linkage to care, blood pressure and glucose over time, danger-sign checks and drop-out. Every value lives in `src/params.ts`. This file records where each one comes from.

**Nothing here describes real people.** Names, phone numbers, study IDs, wards and the county are obviously fake ("Member 00123", `+254700000123`, "Ward 03", "Synthetic County"). No GPS is generated. Results computed on this data say nothing about Kenya or any programme. They only show that the code works.

## Running it

```bash
npm run synth                                   # 3,000 members, 18 months, seed 20261205
npm run synth -- --seed 7 --members 500 --months 24 --clean --out /tmp/synth
```

| Flag | Meaning |
|---|---|
| `--seed N` | Random seed. The same arguments always give the same files, byte for byte. |
| `--members N`, `--wards N`, `--months N` | Population size, number of wards (3 CHPs each), follow-up length (12–24). |
| `--clean` | Do not plant data problems. |
| `--pii` | Also write `member_pii.ndjson` with fake names and phones. In the real app this table never leaves the phone, so it is not part of an export. |
| `--out DIR` | Output folder. The default is `data/synthetic/out/`, which is git-ignored. |

The output has one newline-delimited JSON file per Supabase table (`wards`, `users`, `community_members`, `assessments`, `danger_sign_checks`), with the same columns as the database. Three extras:

- `updated_at` on every row: when the row reached the server. The current schema has no such column; the analytics pipeline uses it for incremental loads.
- `issues.ndjson`: every planted problem, with the affected row.
- `manifest.json`: seed, configuration, row counts, problems by kind, and rows not yet synced at export time.

Risk levels and danger-sign referral levels are computed by the app's own code (`src/scoring`), so synthetic referrals follow the app's rules exactly. A test re-scores every row to check this.

## Source

**STEPS-2015**: Ministry of Health, Kenya National Bureau of Statistics and WHO. *Kenya STEPwise Survey for Non Communicable Diseases Risk Factors 2015 Report.* National household survey of adults aged 18–69, with 4,500 interviewed. Table numbers below refer to that report. All prevalences are used **by sex and age band** (18–29, 30–44, 45–59, 60–69).

## Parameters taken from STEPS-2015

| Parameter | Value | Source |
|---|---|---|
| Share of men among people screened | 40.0% (1,797 of 4,496) | Table 3.3.3, unweighted sample n |
| Age-band mix of people screened | 1,496 / 1,712 / 874 / 414 | Table 3.3.3, unweighted sample n |
| Raised BP (≥140/90 or on medication) | e.g. men 18–29: 15.4%, women 60–69: 57.7% | Table 3.8.6 |
| Mean systolic BP | e.g. men 18–69: 126.9 mmHg, women 18–69: 122.1 mmHg | Appendix Table B20 |
| Mean diastolic BP | e.g. men 18–69: 80.3 mmHg, women 18–69: 81.0 mmHg | Appendix Table B21 |
| On BP medicine, among people with raised BP | men 4.9%, women 12% | Table 3.8.8 (men: 2.2% + 2.7%); text: "88 percent [of women] not on treatment" |
| Controlled, among treated | men 45% (2.2 / 4.9); women 41% (4.8 / 11.7) | Table 3.8.8, ages 18–69 |
| Diabetes already diagnosed | 44% of people with diabetes | Mohamed et al. 2018, *BMC Public Health* 18:1215 (same STEPS data): "Only 43.7% were aware of their glycemic condition" |
| Linkage after referral | 49% reach a facility | LARK cluster trial of CHW referral in western Kenya, all arms (Vedanthan et al. 2019, *J Am Coll Cardiol* 74:1897). Facility record or self-report, so possibly high |
| Raised fasting glucose (≥7.0 mmol/L) or on diabetes medicine | e.g. women 45–59: 6.0% | Table 3.9.2 |
| Impaired fasting glycaemia | e.g. women 60–69: 8.1% | Table 3.9.1 |
| Mean fasting glucose (no diabetes or IFG) | e.g. men 18–29: 4.3 mmol/L | Appendix Table B22 |
| BMI category shares (<18.5, 18.5–24.9, 25–29.9, ≥30) | by sex and age | Table 3.8.2 (rows normalised to sum to 1) |
| Mean waist circumference | e.g. men 18–69: 78.6 cm, women 18–69: 79.1 cm | Table 3.8.4 |
| Current smokers | e.g. men 30–44: 23.6%, women 18–29: 0.7% | Table 3.3.3 |
| Low total physical activity | e.g. women 60–69: 22.3% | Table 3.3.55 |

**Why the generated totals differ from the report's headlines.** The report's national figures (raised BP 23.8%, diabetes 1.9%, overweight or obese 27.9%) are *weighted* to the population. The generator applies the age- and sex-specific rates to the people a CHP screens. That mix is modelled on the survey's *unweighted* sample, which is older and has more women than the population. So the generated overall raised-BP prevalence comes out at about 27% rather than 23.8%. The tests check each figure against the value expected for the screened mix, and check that it sits within 5 percentage points of the published headline.

## Assumptions (no source used)

These shape realism. They are not estimates of real-world effects. Where a published Kenyan figure exists, it should replace the assumption. Each one is marked `assumption` in `src/params.ts`.

| Parameter | Value | Why it is an assumption |
|---|---|---|
| SD of SBP / DBP within a stratum; their correlation | 16 / 10 mmHg; 0.6 | The report gives means and CIs only. These SDs are typical of population surveys. |
| Visit-to-visit BP noise | SBP 6, DBP 4 mmHg | Not reported. Applied from the second visit on; the first visit records the baseline drawn from the survey's measured distribution. |
| Glucose shape | normal SD 0.5; IFG uniform 6.1–6.9; diabetes 7.0 + exponential (mean 2.5), cap 25 mmol/L; reading noise 0.5 | Shape only; the prevalences above are sourced. |
| Earlier "high sugar" history among people with IFG | 20% | Feeds one FINDRISC item. |
| BMI within a category | uniform within the category; obese 30 + exponential (mean 3.5), cap 50 | Shape only; category shares are sourced. |
| Waist rises with BMI | 2.0 cm per BMI unit around the stratum mean, residual SD 5 cm | Shape only; stratum means are sourced. |
| Enrolment | first visits spread over the first 6 months | Programme design. |
| Follow-up timing | due date from the app's `FOLLOWUP_MONTHS` (12 / 3 / 1 months by risk level); mean 20 days late; 10% of due visits missed | Programme behaviour. |
| Drop-out | 2% per month | Programme behaviour. |
| Time to linkage | median 21 days (log-normal, SD of log 0.8) | The share who link is sourced (above); the timing is not. |
| After linkage | 75% start BP medicine, 80% start diabetes medicine; 70% good adherence | Programme behaviour. |
| Treatment effect, for realism only | SBP −14 / DBP −7 mmHg and glucose −2.0 mmol/L, reached over 3 months, halved with poor adherence | A mechanism to make trajectories move, **not an effect estimate**. |
| BP drift without medicine | +1 mmHg SBP per year | Shape only. |
| CHP records the outcomes section / risk factors | 70% / 60% of visits | Creates realistic missing data. |
| Danger-sign checks | 60% of visits by people with known diabetes or SBP ≥ 160; glucometer at 50%; 10% of readings in mg/dL; a sign present in 3%; 3% of women under 50 pregnant | Programme behaviour. |
| Danger-sign referral reaches care | 70% (urgent), 60% (within 24 h), within 1–7 days | Programme behaviour. |
| Sync delay | 85% within hours (exponential, mean 6 h), the rest 1–7 days | Device behaviour. |

## Planted data problems

Rates are assumptions, set high enough to be visible. Each planted problem is logged in `issues.ndjson`.

| Problem | Rate | What it looks like |
|---|---|---|
| Duplicate visit | 2% of visits | Same visit saved again 1–10 minutes later, with a new id |
| Impossible BP | 0.4% | SBP ×10 or ÷10 (extra or missing digit) |
| Swapped BP | 0.4% | SBP and DBP entered the wrong way round |
| Missing BP | 4% | SBP and DBP empty |
| Waist in inches | 1% | Waist saved in inches in the cm field |
| Glucose unit mix-up | 5% of mmol/L readings | mg/dL number saved with unit mmol/L |
| Late sync | 5% | Reached the server 30–120 days after the visit; some are not in the export yet |
| Orphan visit | 0.3% | Visit whose member record never synced |
| Wrong phone clock | 0.2% | Visit dated 30–365 days after it reached the server |

Each row gets at most one value problem (impossible, swapped or missing BP, waist in inches, or wrong clock). Orphan, late-sync and duplicate problems can stack on top of it.

## Reproducibility

- Every draw comes from a seeded generator (`src/rng.ts`, mulberry32), never from `Math.random` or the clock. Dates come from the configured start date, and month arithmetic is done in UTC, so output does not depend on the machine's time zone.
- Planted problems use a separate random stream, so `--clean` output equals the messy output minus the planted changes.
- Tests in `data/synthetic/__tests__/` check:
  - identical output for the same seed
  - calibration to each source table above
  - that the app's own rules give every recorded risk and referral level
  - referential integrity of clean data
  - fake-only identities
  - the planted-problem rates
