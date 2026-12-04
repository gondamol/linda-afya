# Validation analysis plan: screening performance in a Kenyan field study

**Status: no validation has been done.** The screening tools in Linda Afya are a simplified FINDRISC (the app's `findrisc-ke-2023` instrument, maximum 18 points), the WHO/ISH non-laboratory cardiovascular risk chart and blood-pressure triage. None of them has been evaluated against a reference standard in the populations the app serves. The app makes no claim of diagnostic accuracy, and none should be made until a study like this one reports. This document is a plan, written so that a study team and an ethics committee can review it.

The worked examples use synthetic or published-survey numbers only. The reproducible notebook is `research/analysis/analysis.qmd`.

## Questions

1. **Diabetes screening.** How well does the FINDRISC referral cut-off the app uses (score ≥ 7, "refer for a glucose test") identify adults with undiagnosed diabetes or intermediate hyperglycaemia? Report sensitivity, specificity, PPV and NPV, plus discrimination of the continuous score.
2. **Hypertension.** How well does the CHP's single-visit BP triage agree with clinic BP? Clinic BP is the mean of the second and third of three readings at a facility visit, using a validated device.
3. **Cardiovascular risk.** How well calibrated is the WHO/ISH chart category against risk-factor-based estimates, and does it add anything over BP and age alone? Only a long cohort can check the chart against real events. Here the realistic target is agreement and calibration against a laboratory-based risk score.
4. **Net benefit.** At the referral thresholds the app uses, does screening do more good than referring everyone or no one?

## Reference standards

| Condition | Reference standard | Source of the threshold |
|---|---|---|
| Diabetes | HbA1c ≥ 6.5% (48 mmol/mol), or fasting plasma glucose ≥ 7.0 mmol/L, on a laboratory sample | WHO 2011 (HbA1c); WHO/IDF 2006 (fasting glucose) |
| Intermediate hyperglycaemia | Fasting plasma glucose 6.1–6.9 mmol/L | WHO/IDF 2006 |
| Hypertension | Clinic BP ≥ 140/90 (mean of readings 2 and 3), or on BP medicine | WHO HEARTS; Kenya MoH cardiovascular guidelines |

HbA1c can mislead where haemoglobin variants, anaemia or recent transfusion are common, all of which matter in Western Kenya. The protocol should therefore:

- measure fasting glucose as well as HbA1c, and record haemoglobin
- pre-specify a sensitivity analysis using fasting glucose alone
- record whether the HbA1c assay is certified (NGSP/IFCC)

## Design

A **cross-sectional diagnostic accuracy study nested in routine CHP screening**, reported to STARD 2015. Prediction-model elements (calibration, decision curves) are reported to TRIPOD+AI.

- **Population:** adults 18+ screened at home by CHPs in participating community health units, with consecutive enrolment. Exclude people with known diabetes for question 1, and people already on BP medicine for question 2.
- **Index tests:** as recorded in the app at the home visit (score, chart colour, BP, risk level).
- **Reference tests:** at a facility within 14 days, by staff blind to the index result. The reference laboratory has no access to app data.

### Verification: avoid partial verification bias

Referring only screen-positives for testing would make sensitivity look better than it is. The plan:

- Verify **all screen-positives** and a **random sample of screen-negatives**, for example 20%, with the sampling fraction recorded in the app.
- Correct the estimates by inverse-probability weighting using the known sampling fractions (Begg and Greenes, 1983), with bootstrap confidence intervals.
- Report the uncorrected figures alongside, and describe who did not attend for verification compared with those who did.

### Missing data

- Report missingness for every index-test item and for the reference test.
- Missing index items: the app already records what was not measured. The primary analysis follows the app's own handling, because that is the tool as used. A secondary analysis uses multiple imputation by chained equations, with the reference result in the imputation model.
- Missing reference tests among people selected for verification: model attendance on observed characteristics and use inverse-probability weights. Report a complete-case sensitivity analysis too.

## Analysis

- **Accuracy at the app's cut-offs:** sensitivity, specificity, PPV, NPV and likelihood ratios with 95% confidence intervals (Wilson intervals, weighted for verification), overall and by sex and age band.
- **Discrimination:** area under the ROC curve of the continuous FINDRISC score, with a 95% CI.
- **Calibration** (where the tool gives a risk): calibration-in-the-large, calibration slope and a smoothed calibration plot. An illustrative plot on simulated data is in the notebook. It shows the method only and says nothing about FINDRISC.
- **Clinical usefulness:** decision-curve analysis (Vickers and Elkin, 2006) over a pre-specified range of threshold probabilities, comparing the tool, refer-all and refer-none.
- **Equity:** every metric by sex and by age band, with the sample size shown. A tool that misses more women or more young adults is a finding to report, not to average away.
- **Recalibration** is a separate, later question. If performance is poor, any Kenyan recalibration must be developed on one sample and validated on another before the app changes. Every change to a cut-off goes through clinical review.

## Sample size

Two constraints apply: enough people *with* the condition for sensitivity, and enough *without* it for specificity (Buderer, 1996).

```
cases needed      = z² · Se · (1 − Se) / d²
people screened   = cases needed / prevalence
non-cases needed  = z² · Sp · (1 − Sp) / d²
```

Worked example (z = 1.96 for a 95% CI). The assumptions are illustrative, not sourced:

- Expected sensitivity 0.80, estimated to ±0.10: **62 cases**.
  - At 5% prevalence of diabetes or intermediate hyperglycaemia, that means **1,240 people with full verification** (62 / 0.05). Kenya STEPS 2015 found 1.9% raised glucose plus 3.1% impaired fasting glycaemia among adults 18–69.
  - At 10% prevalence, which is plausible in an older, higher-risk screened group, **620 people**.
- Tightening to ±0.07 doubles this: 126 cases, 2,520 people at 5% prevalence.
- Expected specificity 0.70, estimated to ±0.05: **323 non-cases**. This is reached long before the case target.

With partial verification (all positives plus 20% of negatives), the number screened rises. The number tested stays near the targets above, and the weighted estimates carry a design effect. The notebook computes these numbers. For calibration targets, use the criteria of Riley et al. (2021) for external validation of a prediction model, once the expected outcome proportion and the model's expected C-statistic are known.

## Ethics and data protection

- Approvals: ethical review by an accredited Kenyan ERC; a NACOSTI research licence; county health department approval.
- Data protection under the Kenya Data Protection Act 2019: registration with the ODPC and a data protection impact assessment. Health data is sensitive personal data.
- Written informed consent covers the home visit, the facility tests and the linkage of app records to laboratory results by study ID.
- People with a positive reference result are linked to care as part of the study, not left with a result.
- Study data stays in a separate, access-controlled store and never enters the app. See `research/evaluation_design.md` for the approval path.

## References

- Begg CB, Greenes RA. Assessment of diagnostic tests when disease verification is subject to selection bias. *Biometrics* 1983;39:207–215.
- Bossuyt PM, et al. STARD 2015: an updated list of essential items for reporting diagnostic accuracy studies. *BMJ* 2015;351:h5527.
- Buderer NM. Statistical methodology: I. Incorporating the prevalence of disease into the sample size calculation for sensitivity and specificity. *Acad Emerg Med* 1996;3:895–900.
- Collins GS, et al. TRIPOD+AI statement. *BMJ* 2024;385:e078378.
- Lindström J, Tuomilehto J. The Diabetes Risk Score: a practical tool to predict type 2 diabetes risk. *Diabetes Care* 2003;26:725–731.
- Ministry of Health Kenya, KNBS, WHO. *Kenya STEPwise Survey for Non Communicable Diseases Risk Factors 2015 Report.*
- Riley RD, et al. Minimum sample size for external validation of a clinical prediction model with a binary outcome. *Stat Med* 2021;40:4230–4251.
- Vickers AJ, Elkin EB. Decision curve analysis: a novel method for evaluating prediction models. *Med Decis Making* 2006;26:565–574.
- WHO. *Use of glycated haemoglobin (HbA1c) in the diagnosis of diabetes mellitus.* 2011.
- WHO, IDF. *Definition and diagnosis of diabetes mellitus and intermediate hyperglycaemia.* 2006.
- WHO. *HEARTS technical package for cardiovascular disease management in primary health care.*
