# Architecture decision records

Short records of the decisions that shape Linda Afya. Each one gives the context, the decision, the consequences and what would make us revisit it.

| # | Decision | Status |
|---|---|---|
| [0001](0001-offline-first.md) | Offline-first PWA with a local outbox | Accepted |
| [0002](0002-rules-before-ai.md) | Deterministic rules decide; the model may only rephrase or escalate | Accepted |
| [0003](0003-de-identification.md) | De-identify everything that leaves the phone; identifiers never sync | Accepted |
| [0004](0004-duckdb-plain-sql.md) | DuckDB + Parquet with plain-SQL models, not dbt (for now) | Accepted |
| [0005](0005-synthetic-data.md) | Synthetic data for every fixture, test, demo and analysis | Accepted |
