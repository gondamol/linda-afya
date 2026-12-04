# Model card: adult danger-sign referral rules

| | |
|---|---|
| **Code** | `src/scoring/dangerSigns.ts` (version `RULES_VERSION`), sources in `dangerSignSources.ts` |
| **Output** | **Refer urgently**, **refer within 24 hours** or **follow up at home**, with reasons and source ids |
| **Sources** | Kenya MoH diabetes, cardiovascular and obstetric guidelines; WHO HEARTS (diabetes and hypertension modules), WHO PEN, and WHO MCPC. Every threshold cites a page; see [`docs/danger-signs.md`](../danger-signs.md) |
| **Tests** | `src/scoring/__tests__/dangerSigns.test.ts`; referral notes in `src/referral/__tests__/` |

## Intended use

For a CHP who finds a person with diabetes or high BP unwell at home: decide how fast they must reach care, produce a referral note, and record whether they got there. A public version, with nothing saved, is at `/screen/danger`.

## What it covers

- Possible very low or very high blood sugar: signs, and an optional finger-prick reading in mmol/L or mg/dL
- Diabetic foot
- Pre-eclampsia warning signs and BP in pregnancy or after delivery
- Fits
- Heart, brain and eye warning signs
- Very high BP with and without symptoms

## Design rules

- **Missing data never lowers the level.** An unknown pregnancy status in a woman is treated as possibly pregnant. Implausible readings are flagged for re-measuring and treated as the more dangerous side.
- **Disputed numbers are left out**, not guessed. Where guidelines disagree (for example the asymptomatic BP threshold for urgent referral), the rules use only what all sources support. The disagreement is listed as `TODO(clinical-review)`.
- **The output never names a medicine or dose.** It says how fast to go, and points to the facility.

## Not for

Children, or anyone who is not an adult with or at risk of diabetes or hypertension. Other emergencies (injury, infection, mental health) need the general CHP emergency protocols.

## Known limits

- Thresholds follow strict guideline wording. For example, BP exactly 180/110 with no symptoms is **not** a danger sign (the source says "> 180/110"); the screening rules still refer it as stage 2 hypertension. The eval set pins this case.
- Not validated in the field. The rules are traceable, not proven.
- Signs are reported by the person or observed by the CHP. Under-reporting is the main risk; the training and the form wording matter as much as the logic.
