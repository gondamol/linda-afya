# Linda Afya analytics pipeline

A small, production-shaped pipeline that runs locally and in CI with no cloud credentials. It turns raw app records into the indicators a county or funder needs (care cascade, follow-up and linkage, BP and diabetes control, CHP workload and data quality), with quality checks at every step.

```bash
npm run pipeline                 # synthetic data (3,000 members, 18 months) → analytics/warehouse/
npm run pipeline -- --members 500 --seed 7 --clean
npm run pipeline -- --source path/to/export   # a folder of <table>.ndjson files
npm run pipeline:test            # end-to-end tests (pytest)
npm run pipeline:docs            # regenerate docs/analytics/data-dictionary.md
```

You need [uv](https://docs.astral.sh/uv/) and Node. `uv.lock` pins DuckDB and pytest, and nothing else is installed.

## Flow

```
source (Supabase export | synthetic generator)
  → extract: one interface, incremental on updated_at
  → raw: Parquet, partitioned by month of updated_at   warehouse/raw/<table>/month=YYYY-MM/
  → staging: latest version per row, typed, units fixed; bad rows → staging.quarantine (with reason)
  → intermediate: one row per person per visit; one row per person with care status
  → marts: fct_care_cascade, fct_followup, fct_bp_control, fct_bp_control_cohort, fct_glucose_control, fct_risk_profile, dim_ward, dim_chp
  → data-quality tests on every model → warehouse/dq_report.md (+ .json)
  → export with small-cell suppression → warehouse/export/<mart>.parquet / .csv
```

- **Extract.** A source is a folder with one newline-delimited JSON file per table, in the shape of the Supabase tables plus `updated_at` (added by migration `0014_updated_at.sql`; set by the database, never the phone). The synthetic generator (`data/synthetic/`) writes the same shape. To export from Supabase, run this for each of `wards`, `users`, `community_members`, `assessments` and `danger_sign_checks`:

  ```bash
  psql "$DATABASE_URL" -c "\copy (select row_to_json(t) from assessments t) to 'export/assessments.ndjson'"
  ```

  Columns holding direct identifiers (member study ID, date of birth, GPS, CHP name and phone) are **never read**.
- **Incremental and idempotent.** Each run reads rows with `updated_at` at or after the table's watermark (`meta.load_state`). It skips any `(id, updated_at)` already landed and writes the rest as one Parquet file per month partition. The file is named by a hash of its rows. Running twice writes nothing. Loading in several steps ends where one full load does. Both properties are tested.
- **Transform.** Plain SQL in `models/`, run in order by `linda_pipeline/transform.py`. Thresholds come from `src/indicators/definitions.json`, the same file the app and `/api/insights` read, through `{{ var }}` templating. A test fails if a model hard-codes them.
- **Data quality.** Each model's tests are declared in `linda_pipeline/registry.py`: not-null, unique, accepted values, plausible ranges (SBP 70–260 and others), referential integrity, freshness, and cascade logic. Bad source rows are not dropped silently:
  - These go to `staging.quarantine` with a reason: duplicates, implausible values, orphans and wrong clocks.
  - These are fixed and flagged: swapped SBP/DBP, waist entered in inches, glucose in mg/dL saved as mmol/L.
- **Privacy.**
  - Marts hold no direct identifiers. CHPs appear only as `CHP-001`-style surrogates.
  - Exports blank every count below 10 (the same threshold as `/api/insights`), along with the medians and means computed from it.
  - Cell suppression alone can leak through totals (complementary disclosure). Publish totals at a coarser level, or add complementary suppression, before any public release.
- **One source of truth.** `fct_care_cascade` applies the rules of `careStage()` in `src/db/careCascade.ts`. A test runs both on the same synthetic data (`npm run synth:reference`) and requires identical totals.

## Data-quality results on the default synthetic run

Seed 20261205, 3,000 members, 18 months. Every planted problem is caught: tests check at least 95% recall for each kind against the generator's own log.

| Kept out (quarantine) | Rows | Fixed and flagged | Rows |
|---|---|---|---|
| duplicate visit | 124 | swapped SBP/DBP | 35 |
| implausible BP | 24 | waist in inches | 65 |
| orphan visit (member never synced) | 24 | glucose unit mix-up | 5 |
| visit dated after it reached the server | 8 | BP missing (kept, counted in completeness) | 272 |

All 59 quality tests pass. The full run takes about a second.

The data dictionary, with every table, column, unit and indicator definition, is in [`docs/analytics/data-dictionary.md`](../docs/analytics/data-dictionary.md).

## Not yet done

- The supervisor dashboard and `/api/insights` already share the indicator *definitions* with this pipeline (BP control threshold, small-cell minimum), and their care-cascade logic is checked against the SQL. They still compute in TypeScript from Supabase rather than reading the marts.
- The plan: once a server-side schedule runs this pipeline on the Supabase export, `/api/insights` reads the suppressed `fct_care_cascade` export instead of aggregating rows itself, and the dashboard follows.
