# Model card: simplified Kenyan FINDRISC

| | |
|---|---|
| **Code** | `src/scoring/findrisc.ts` (instrument `findrisc-ke-2023`) |
| **Output** | Score 0–18, a band, and "refer for a glucose test" when the score is 7 or more |
| **Source** | Mugume IB, et al. *Performance of a simplified FINDRISC tool in predicting undiagnosed diabetes in Kenya.* PLoS One 2023. doi:10.1371/journal.pone.0276858 |
| **Tests** | `src/scoring/__tests__/findrisc.test.ts` (every item boundary, bands, cut-off) |

## Intended use

Community screening by CHPs and self-screening by adults, **to decide who should have a blood glucose test**. A positive result means "get tested at a facility", nothing more.

## Not for

- Diagnosing diabetes or ruling it out. Only a glucose or HbA1c test can do that.
- People already diagnosed with diabetes. They need follow-up, not screening.
- Children, or pregnant women (pregnancy changes weight and waist).
- Changing any treatment.

## How it works

Five items, from the Kenyan national STEPS-based study that simplified the Finnish 8-item FINDRISC:

| Item | Points |
|---|---|
| Age | < 35: 0 · 35–44: 1 · 45–54: 2 · 55–64: 3 · 65 and over: 4 |
| BMI | < 25: 0 · 25–30: 1 · over 30: 3 |
| Waist | Men < 94: 0, 94–102: 3, over 102: 4 cm · Women < 80: 0, 80–88: 3, over 88: 4 cm |
| On BP medicine, ever | 2 |
| Ever told of high blood glucose | 5 |

The study dropped family history, physical activity and fruit/vegetable intake, which were not associated with undiagnosed diabetes in Kenya.

## Performance (from the source, not re-measured here)

At the cut-off of 7 or more: sensitivity 68.1%, specificity 83.7%, AUC 0.748 (95% CI 0.692–0.804), against measured glucose in a national survey of adults aged 18–69 (n = 4,027). **About a third of people with undiagnosed diabetes score below 7.** A low score is not reassurance, and anyone with symptoms should be tested anyway.

## Known limits

- The bands' "1 in 25 … 1 in 2" 10-year risks come from the original Finnish instrument and have not been recalibrated for Kenya. The app shows the band; it does not show those numbers as Kenyan risks.
- Waist and BMI cut-offs are European-derived. They may misclassify people with different body-fat distribution, and they weight women's higher overweight prevalence heavily. On synthetic data this shows up as higher referral of women aged 45 and over (`research/README.md`). Whether that reflects real differences in disease is a question for the validation study.
- Performance outside the 18–69 age range and outside a STEPS-like population is unknown.

## Change control

The cut-off and the item points are fixed by the source. Any change needs a validation study and clinical sign-off, and the unit tests pin the current values.
