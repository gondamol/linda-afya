# 0004: DuckDB + Parquet with plain-SQL models, not dbt (for now)

**Status:** accepted

## Context

The programme needs indicators (care cascade, linkage, control, data quality) built reproducibly from app data. It needs quality checks and a data dictionary, and it must run on a laptop and in CI with no cloud credentials. The team is small, and the data is small: thousands to hundreds of thousands of visits.

## Decision

- **DuckDB** as the engine, with **Parquet files partitioned by month** as the raw store. Both are embedded, single-file and fast, with nothing to host, and Parquet is readable by any later tool.
- **Plain SQL models** in `analytics/models/{staging,intermediate,marts}`, run in order by a small Python runner. Each model's documentation, column units and quality tests are declared in one registry (`linda_pipeline/registry.py`), which generates the data dictionary and the test suite.
- **Incremental, idempotent loads** on the server-set `updated_at`, with batch files named by a hash of their rows.
- **Thresholds come from `src/indicators/definitions.json`**, shared with the app, through templating. A test fails if a model hard-codes one.

## Why not dbt (yet)

dbt-duckdb would provide the same layering, tests and docs. It also brings a heavier dependency tree, a project structure and Jinja for a dozen models. The registry gives the parts we need (tests, docs, quarantine, one source of thresholds) in a few hundred lines that are easy to read. The models are ordinary SQL with `{{ var }}` placeholders, so moving them to dbt later is mechanical.

## Consequences

- One command (`npm run pipeline`) and one CI job, with no credentials and about a second per run on synthetic data.
- We maintain a small runner instead of using a framework. If the model count grows past a few dozen, or several analysts work on it, switch to dbt.
- DuckDB is single-writer. That is fine for batch runs, but not for a live multi-user warehouse.

## Revisit when

More than about 30 models, several contributors, or a need for scheduled cloud runs with lineage UI.
