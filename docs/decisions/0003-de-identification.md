# 0003: De-identify everything that leaves the phone; identifiers never sync

**Status:** accepted

## Context

The app holds health data about named people in poor and rural communities. Under the Kenya Data Protection Act 2019, health data is sensitive personal data. A leak, whether to a model provider, a cloud database, a funder dashboard or a researcher, could do real harm and cannot be undone.

## Decision

- **Identifiers live only on the phone.** Name, phone number and national ID are in `member_pii`, which is never synced and never exported. Clinical records carry an internal member id and a study id only.
- **Structured AI payloads are built by whitelist** (`src/ai/payload.ts`). An identifier on the input cannot reach the output because it is never read. Tests check that forbidden keys never appear.
- **Free text is redacted** (`src/ai/redact.ts`) on the phone before sending and again on the server: phone numbers, emails, ID numbers, dates of birth, GPS coordinates and names given after a cue ("my name is", "jina langu ni"). The server also strips identifier-like keys from any object it forwards.
- **Analytics never loads identifier columns.** Marts carry no direct identifiers. CHPs appear as `CHP-001`-style surrogates. Exports and the public insights feed blank every count below 10 (`src/indicators/definitions.json`).
- **Only synthetic data in the repository** (see [0005](0005-synthetic-data.md)).

## Consequences

- AI answers cannot be personalised by name. That is fine: they should not be.
- **Limit:** a name typed with no cue ("Mama Akinyi says…") cannot be detected reliably by patterns. The app asks people not to type personal details, and model providers should be used under zero-retention terms. A named-entity model could be added later, on the phone.
- **Limit:** cell suppression alone can leak through totals (complementary disclosure). Public releases should report totals at a coarser level than cells.
- A DPIA and ODPC registration are needed before any real deployment (`research/evaluation_design.md`).

## Revisit when

The app needs to message people by name from the server (for example personalised SMS). That would move identifiers to the server and needs a new decision and DPIA.
