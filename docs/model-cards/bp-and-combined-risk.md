# Model card: BP categories and the combined referral level

| | |
|---|---|
| **Code** | `src/scoring/htn.ts`, `src/scoring/combined.ts` |
| **Output** | BP category (normal, elevated, stage 1, stage 2, crisis), and the combined level the CHP acts on: **low** (re-screen in 12 months), **elevated** (refer this week), **high** (refer same day) |
| **Sources** | BP categories: ACC/AHA 2017. Referral at ≥ 140/90: WHO HEARTS and the Kenya MoH definition of hypertension needing follow-up. Crisis: SBP > 180 or DBP > 120. |
| **Tests** | `src/scoring/__tests__/htn.test.ts`, `combined.test.ts` |

## Intended use

To turn one visit's results into one clear action for the CHP, with the reasons shown (which input raised the level).

## How the level is decided

- From the scores: FINDRISC ≥ 7 **and** CVD orange or above → high. FINDRISC ≥ 7 **or** CVD yellow or above → elevated. Otherwise low.
- From BP: crisis → high. Stage 2 (≥ 140/90) → elevated. Stage 1 and below do not raise the level by themselves.
- **The final level is the more severe of the two**, so a raised BP can never be masked by a low score.

## Not for

- Diagnosing hypertension. One reading is not a diagnosis: the referral is for confirmation.
- Emergencies. Danger signs have their own rules ([danger-signs.md](danger-signs.md)) and the emergency triage runs separately.

## Known limits

- **Single-visit BP:** the CHP's reading may be one reading on an automated device. Clinic BP (mean of the second and third readings) is the reference standard in the validation plan.
- **ACC/AHA labels** "stage 1" from 130/80, below the WHO/Kenya treatment threshold. The app uses ACC/AHA only to describe, and refers from 140/90.
- The 12-month, 3-month and 1-month re-screen intervals (`FOLLOWUP_MONTHS`) are programme choices aligned with WHO PEN/HEARTS practice. The CHP can override the next-visit date.
