# 0005: Synthetic data for every fixture, test, demo and analysis

**Status:** accepted

## Context

Tests, demos, screenshots, the analytics pipeline, the research notebook and the AI evaluations all need realistic data. Real patient data cannot be used for any of these: it would breach consent and the Data Protection Act, and it could leak through a public repository, a screenshot or a CI log. Hand-made fixtures are too small and too clean to test a pipeline's quality checks.

## Decision

- A **seeded synthetic generator** (`data/synthetic/`) produces a fully fake population: wards, CHPs, members, repeat visits over 12–24 months, referrals, linkage, BP and glucose over time, danger-sign checks and drop-out.
- **Calibrated to published sources:** prevalences and distributions by sex and age band come from Kenya STEPS 2015, with every parameter and table number in `data/synthetic/PARAMETERS.md`. Anything without a source is labelled an assumption.
- **Uses the app's own rules:** risk and referral levels come from `src/scoring`, so synthetic referrals follow the real logic.
- **Realistic messiness on purpose:** duplicate visits, impossible BP, unit mix-ups, late syncs, orphans, missing fields and wrong clocks. Each is logged row by row, so the pipeline's catch rate is measured.
- **Obviously fake identities:** "Member 00123", `+254700000123`, "Ward 03" in "Synthetic County". No GPS.
- Every figure and table built on it says "synthetic data".

## Consequences

- Everything runs in CI with no data agreements, and the same seed gives the same bytes.
- Synthetic results say nothing about the real world. The research documents say so on every page. Programme behaviour (linkage, drop-out, treatment effects) is assumed, not estimated.
- The generator must be updated when the schema changes. Its export shape is tested against the pipeline on every PR.

## Revisit when

A governed real-data environment exists (ethics approval, DPIA, secure enclave). Real data would then be analysed there, never in this repository.
