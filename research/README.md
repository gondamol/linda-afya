# Research and evaluation

Everything here is written as a researcher would plan it, and uses **synthetic data only** (`data/synthetic/`). No validation or impact evaluation has been done. Nothing in this folder is evidence about real people or the programme's effect.

| Document | What it covers |
|---|---|
| [`indicators.md`](indicators.md) | Results chain; each indicator's numerator, denominator, data source, frequency and disaggregation; where the pipeline computes it |
| [`validation_plan.md`](validation_plan.md) | How a Kenyan field study would measure FINDRISC, WHO/ISH chart and BP-triage performance. Covers reference standards, verification bias, missing data, calibration, decision curves and sample size. |
| [`evaluation_design.md`](evaluation_design.md) | A stepped-wedge rollout across community health units, with linkage to care as the primary outcome. Covers threats to validity and the approvals needed: ERC, NACOSTI, county, ODPC registration and a DPIA. |
| [`analysis/analysis.qmd`](analysis/analysis.qmd) | Reproducible Quarto notebook on the pipeline marts. It produces the care-cascade figure, equity breakdowns, BP control at 3 and 6 months, power and sample-size calculations, and an illustrative calibration plot. |

Render the notebook with `npm run research:render`. This needs Quarto and uv, refreshes the marts from synthetic data, and writes `research/analysis/_output/analysis.html`. CI renders it on every pull request and uploads the HTML as an artefact.

## Equity and fairness check (synthetic data)

The notebook breaks referral, linkage and risk down by sex and age band, with 95% intervals:

- **Referral rates rise steeply with age**, as they should.
- **Among people aged 45 and over, women are referred more than men** (about 75% vs 55% in the default synthetic run). This follows from the inputs: Kenya STEPS 2015 has far more overweight women, and FINDRISC gives heavy weight to waist and BMI.
- **Linkage after referral is similar across groups** in the synthetic data, because linkage was simulated without group differences.

In real data, check four things:

1. **Whether the score refers groups differently for the same underlying condition.** Only the validation study, with a reference test in everyone sampled, can answer this.
2. **Who is never screened.** Compare coverage by sex and age band against the catchment population.
3. **Whether linkage differs by group or by distance to a facility.** This is the inequity a programme can act on.
4. **Whether ward differences track facility readiness.**

Report every metric with its denominator, and never show a cell below 10.
