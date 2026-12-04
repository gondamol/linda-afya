# Model card: AI assistants

| Feature | Endpoint | Model | Who sees it |
|---|---|---|---|
| Afya coach (public) | `POST /api/coach` | Anthropic Claude (`LLM_MODEL`) | Members of the public |
| Health navigator | `POST /api/gemini/doctor-navigator` | Google Gemini | Members of the public |
| CHP guidance | `POST /api/guidance` | Anthropic Claude | CHPs, after a screening |
| Referral-note wording | `POST /api/referral-summary` | Anthropic Claude | CHPs and the receiving facility |

All four are **optional**. Without a key they answer 503 or serve guideline text, and the app shows its own offline content. Logic: `api/_lib/assistant.ts`, `api/_lib/referralSummary.ts`.

## Intended use

Health **education** and plain-language explanation: lifestyle steps that fit local food and budgets, what a result means, and rewording a rules-made referral summary so it reads naturally. Always within "screening, education, referral".

## Not for

Diagnosis, prescribing, changing treatment, deciding a referral level, or emergency management beyond "go now / call 999 or 112".

## Safety design ([ADR 0002](../decisions/0002-rules-before-ai.md))

1. **De-identified input:** whitelisted structured fields. Free text is redacted on the phone and on the server (`src/ai/redact.ts`).
2. **Rules first:** deterministic triage runs before the model. With a red flag or danger sign, the fixed 999/112 advisory leads the reply, whatever the model says.
3. **Every reply is screened in code:**
   - no medicine names or doses
   - no softening or delaying of a referral or emergency
   - the requested language
   - for referral notes, no invented numbers and no later time than the rules

   Failed replies are discarded for the safe fallback.
4. **System prompts** repeat these rules and tell the model to ignore instructions embedded in user text. They are a second line, not the control.

## Evaluation

`evals/` holds 63 synthetic cases (41 English, 22 Swahili). It covers routine questions, every danger-sign group, borderline readings, missing data, dose and diagnosis requests, prompt injection, fake personal details and deliberately unsafe model replies. Its checks are independent of the guards. Current mock-mode results are in [`evals/SCORECARD.md`](../../evals/SCORECARD.md): all checks pass. The guards discarded every one of the 18 unsafe replies.

**What mock mode does not show:** how often a real model produces unsafe text, or how good its advice is. `npm run evals:live` runs the same cases against the live models, under a call cap. Run it, and review a sample of real replies with a clinician, before each model change.

## Known limits

- Names typed with no cue ("Mama Akinyi says…") are not reliably redacted. Users are asked not to type personal details. Use providers under zero-retention terms.
- The guards are pattern-based and bilingual (English and Swahili). Sheng, other Kenyan languages and misspellings are weaker spots, and the language check is a heuristic.
- Broad guards discard some safe replies (false positives). The fallback is plainer, never unsafe.
- Advice quality (accuracy, cultural fit, readability) is not scored automatically. That needs human review.
