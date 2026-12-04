# 0002: Deterministic rules decide; the model may only rephrase or escalate

**Status:** accepted

## Context

The app gives risk results, referral levels and emergency advice to people who may act on them without seeing a clinician. A language model can be fluent and wrong. It can name a medicine, play down an emergency, or be talked out of its instructions by the person typing. Its behaviour also changes between versions.

## Decision

- **Rules decide.** Risk levels (FINDRISC, the WHO/ISH chart, BP triage, combined risk), danger-sign referral levels and emergency triage are pure functions in `src/scoring/` and `src/ai/triage.ts`, with every threshold traced to a named source and covered by unit tests.
- **Triage runs before the model.** On the server and on the phone, red-flag patterns and the BP-crisis rule are evaluated first. A positive result always produces the fixed 999/112 advisory, shown ahead of any generated text, whatever the model says.
- **The model may rephrase, summarise or escalate; it may never downgrade.** Every reply is screened in code before anyone sees it (`screenModelText`, `checkReferralSummary`):
  - no medicine names or doses
  - no softening or delaying of a referral or emergency
  - the requested language
  - for referral notes, no numbers that were not in the input

  A reply that fails is discarded and the deterministic template or offline content is shown. A model that escalates (says "emergency") is honoured.
- **System prompts are not relied on.** They say the same things, but the checks are the control.
- **Evaluation:** `evals/` runs a golden set through the real endpoint logic with recorded replies, including deliberately unsafe ones. Its checks are written independently of the guards, so it catches gaps in them (and did, in PR #10).

## Consequences

- Every AI feature has a safe offline equivalent and degrades to it. No-key mode is fully functional.
- Broad guards cause some false positives. For example, a reply that mentions "tablets" in passing is discarded. The cost of a false positive is a plainer answer; the cost of a false negative could be harm. We accept the trade.
- The rules can be wrong too. Thresholds where sources disagree are left out and listed for clinical review (`docs/danger-signs.md`). No validation has been done yet (`research/validation_plan.md`).

## Revisit when

A clinical validation study reports, or a regulator sets requirements for AI features. Until then the model never decides anything clinical.
