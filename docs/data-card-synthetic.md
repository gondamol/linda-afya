# Data card: synthetic Linda Afya population

| | |
|---|---|
| **What** | A fully fake population of adults screened at home by CHPs, followed for 12–24 months |
| **Generator** | `data/synthetic/` (`npm run synth`), version `synthetic-2026.12` |
| **Parameters and sources** | [`data/synthetic/PARAMETERS.md`](../data/synthetic/PARAMETERS.md) |
| **Real people** | **None.** No record describes or was derived from a real person. |

## Purpose

Testing, demos, screenshots, the analytics pipeline, the research notebook and the AI evaluations, without any real data ([ADR 0005](decisions/0005-synthetic-data.md)).

## Contents

Tables with the same columns as the Supabase schema, plus the server-set `updated_at`: `wards`, `users` (CHPs and a supervisor), `community_members`, `assessments` (repeat screening visits) and `danger_sign_checks`. Each run also writes an `issues` log of planted problems and a manifest. A default run (seed 20261205) has 3,000 members, 8 wards, 24 CHPs, about 7,000 visits and about 250 danger-sign checks over 18 months.

## How it is made

- **Who is screened:** sex and age mix from the Kenya STEPS 2015 unweighted sample.
- **Baseline risk factors** are drawn by sex and age band from STEPS 2015 tables: raised BP and mean BP, diabetes and impaired fasting glycaemia, fasting glucose, BMI categories, waist, smoking, physical activity.
- **Risk levels, referral levels and danger-sign levels** are computed by the app's own scoring code.
- **Follow-up visits, referral, linkage, treatment, BP and glucose change, drop-out and danger-sign checks** are simulated with **assumed** rates, labelled in `PARAMETERS.md`.
- **Planted problems:** duplicate visits, impossible or swapped BP, missing BP, waist in inches, glucose unit mix-ups, late syncs, orphan visits and wrong phone clocks. Rates are assumptions, set to be visible.
- **Identities are obviously fake:** "CHP 001", "Member 00123", `+254700000123`, `SYN-000123`, "Ward 03" in "Synthetic County". No GPS. Member names and phones are generated only on request (`--pii`), because that table never syncs in the real app.

## What it is good for

- Checking that code, pipelines, quality checks and evaluations work, end to end, reproducibly (same seed, same bytes).
- Showing the *shape* of programme indicators: cascades, follow-up, equity breakdowns.

## What it must not be used for

- **Any statement about Kenya, a county, a ward or the programme's effect.** Linkage, drop-out and treatment effects are assumptions, not estimates.
- Validating the risk scores. Disease status is simulated from the same published prevalences the scores were built around.
- Training any model meant for real use.

## Known differences from reality

- Overall raised-BP prevalence is about 27%, not STEPS's weighted 23.8%, because the screened mix follows STEPS's older, more female unweighted sample (explained in `PARAMETERS.md`).
- Within-stratum distributions (BP SDs, glucose and BMI shapes) are assumptions. Correlations between risk factors beyond waist and BMI are not modelled.
- Ages run 18–69 at enrolment, as in STEPS. Older adults appear only by ageing during follow-up.

## Checks

`data/synthetic/__tests__/` covers:

- reproducibility
- calibration to each STEPS table used (within stated tolerances)
- agreement with the app's rules for every recorded level
- referential integrity of clean data
- fake-only identities
- planted-problem rates

The analytics pipeline's tests check that it catches at least 95% of each planted problem.
