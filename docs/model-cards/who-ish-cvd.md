# Model card: WHO/ISH non-laboratory CVD risk chart (AFR E)

| | |
|---|---|
| **Code** | `src/scoring/cvd.ts` |
| **Output** | A colour (green < 10%, yellow 10–< 20%, orange 20–< 30%, red 30–< 40%, deep red ≥ 40%): estimated 10-year risk of a fatal or non-fatal heart attack or stroke |
| **Source** | WHO/ISH risk prediction charts for WHO epidemiological sub-regions, sub-region **AFR E** (which includes Kenya), the **non-laboratory chart (Figure 4)**. CHPs cannot measure cholesterol. |
| **Tests** | `src/scoring/__tests__/cvd.test.ts` (32 corner cells checked against the published chart, band edges, every one of the 128 cells defined) |

## Intended use

To help a CHP explain overall heart and stroke risk and to prioritise follow-up. It feeds the combined referral level (see [bp-and-combined-risk.md](bp-and-combined-risk.md)).

## Not for

- Individual treatment decisions, such as whether to start a statin. That needs a clinician and, ideally, a laboratory-based estimate.
- People with established heart disease, stroke or kidney disease. They are already at high risk; the chart does not apply.
- Predicting a person's actual risk to a percentage. The chart gives bands.

## How it works

Inputs: diabetes (yes/no), sex, smoking (including people who quit less than a year ago), age band (40/50/60/70), systolic BP band (120/140/160/180). The 4×4 grids are transcribed from the chart without modification.

## Known limits

- **Under 40:** the chart starts at 40, so the 40-year band is used and the result is flagged (`ageBelowChart`). It is a rough proxy that probably overstates risk for young adults.
- **Banding hides detail:** SBP 139 and 121 fall in the same band. BP itself is triaged separately, so a very high BP is never masked by a green chart cell.
- **Calibration:** the 2007 charts were built from regional estimates. They have not been calibrated against events in Kenya. WHO's 2019 revised charts exist; moving to them needs clinical review and new tests.
- **Diabetes input** is "known diabetes". People with undiagnosed diabetes are scored as non-diabetic, so their risk is underestimated.

## Change control

The cells are fixed by the source and pinned by tests. A move to the 2019 charts would be a new instrument version (`instrument_version` on every assessment), so old and new results stay distinguishable.
