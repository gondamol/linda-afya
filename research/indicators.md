# Indicator framework

**Status.** This framework is for programme monitoring and evaluation. Every number this repository computes against it comes from **synthetic data** (`data/synthetic/`). No real programme data has been analysed.

Indicator definitions live in one place, `src/indicators/definitions.json`. The app, `/api/insights` and the analytics pipeline all read that file. This document explains the framework around those definitions. Where an indicator is computed, the table names the pipeline mart that holds it (see the [data dictionary](../docs/analytics/data-dictionary.md)).

## Results chain

```
INPUTS                  ACTIVITIES                     OUTPUTS                         OUTCOMES                      IMPACT (not measured here)
CHPs, trained           Household visits:              People screened                 Referred people reach care    Fewer strokes, heart attacks,
and supervised          risk screening (FINDRISC,      Risk identified (yield)         (linkage)                     kidney failure, amputations
Phones with the app     WHO/ISH chart, BP)             Referrals made                  People with hypertension
BP devices,             Danger-sign checks             Follow-up visits done           on treatment and controlled
glucometers             Referral notes                 Data complete and on time       at 3 and 6 months
Facility referral       Follow-up visits, SMS recall
pathway, supervision    Supervision using dashboards
```

The chain makes the programme's causal claim explicit:

- Community screening finds people the facility would miss.
- Referral plus follow-up gets them to care.
- Care controls their blood pressure and blood sugar.

The last step, from control to fewer events, is well established in trials. This programme does not measure it. Its contribution is the earlier steps.

## Indicators

Disaggregation for every indicator: **sex**, **age band** (18–29, 30–44, 45–59, 60+), **ward**. Add CHP where the indicator describes service delivery. Frequency is the minimum useful reporting cadence; the pipeline can produce any of them monthly.

| # | Indicator | Numerator | Denominator | Data source | Frequency | Where computed |
|---|---|---|---|---|---|---|
| 1 | **Screening coverage** | People screened | Adults 18+ in the community health unit catchment | App (numerator); household register or KHIS population estimate (denominator) | Quarterly | Numerator: `fct_care_cascade.screened`. The denominator is not held in the app, so this needs a population file. |
| 2 | **Screening yield** | People at combined risk *elevated* or *high* at first visit | People screened (first visits) | App: first assessment | Quarterly | `fct_risk_profile` |
| 3 | **Referral rate** | People ever referred (visit or danger-sign check) | People screened | App | Monthly | `fct_care_cascade.referred / screened` |
| 4 | **Referral completion (linkage)** | Referred people recorded as reaching care | People referred | App: CHP follow-up record, danger-sign outcome | Monthly | `fct_care_cascade.linked / referred`; `fct_followup.linked` |
| 5 | **Time to linkage** | Days from first referral to the first record of reaching care (median) | People linked after their first referral | App | Quarterly | `fct_followup.median_days_to_linkage` |
| 6 | **Time to follow-up** | Days from first referral to the next CHP visit (median) | Referred people with a later visit | App | Quarterly | `fct_followup.median_days_to_followup` |
| 7 | **Lost to follow-up** | Referred, not linked, next visit overdue by more than 90 days | People referred | App | Quarterly | `fct_followup.lost_to_followup` |
| 8 | **BP control at 3 months** | BP < 140/90 at the visit closest to 3 months after first recorded on BP medicine (±1 month) | People first recorded on BP medicine whose 3-month window has closed | App | Quarterly | `fct_bp_control_cohort` (months_after_start = 3) |
| 9 | **BP control at 6 months** | As 8, at 6 months | As 8 | App | Quarterly | `fct_bp_control_cohort` (months_after_start = 6) |
| 10 | **BP control among people on treatment** | On BP medicine at latest visit, BP < 140/90 | On BP medicine at latest visit, BP measured | App | Monthly | `fct_care_cascade.bp_controlled / on_bp_meds_measured`; monthly in `fct_bp_control` |
| 11 | **Data completeness** | Visits with BP measured and outcomes recorded | Visits | App | Monthly | `dim_chp.completeness` |
| 12 | **Timeliness** | Visits on the server within 7 days | Visits | App: `created_at` vs server `updated_at` | Monthly | `dim_chp.timeliness_7d` |

### Notes on definitions

- **Control threshold.** BP < 140/90 follows the WHO HEARTS technical package. It is defined once, in `definitions.json`.
- **Denominators for control at 3 and 6 months.** People with no measured visit in the window count as *not controlled*, as in WHO HEARTS reporting. Excluding them would flatter a programme that loses people. The measured-only rate is reported beside it, because the gap between the two is itself a finding about follow-up. The ±1-month window is an analysis choice, not a clinical threshold.
- **"Start" of treatment** means the first visit at which the CHP *records* the person on BP medicine. For people already on treatment at enrolment, this is their first visit. That is fine for monitoring but would bias a causal estimate. The evaluation design uses linkage instead.
- **Linkage is self-reported or CHP-recorded.** The app records that a person reached care when the CHP confirms it. A facility record (KHIS or the facility register) would be stronger. Where a facility identifier can be matched lawfully, validate a sample against facility records and report the agreement.
- **Diabetes control** is the clinician-reported flag. Finger-prick readings at danger-sign checks are not fasting values, so no control threshold is applied to them. They are summarised as medians only (`fct_glucose_control`).
- **Coverage needs an external denominator.** Use the community health unit's household register where it is complete. Otherwise use KHIS population estimates for the catchment, and say which in every report.

## Data quality as an indicator

Completeness (11) and timeliness (12) are reported per CHP so that supervision can act on them. The pipeline also counts rows it had to keep out, and why: duplicates, implausible values, orphan records and wrong clocks (`dim_chp.quarantined_visits`, `staging.quarantine`). A rising quarantine rate for one CHP is a training signal, not a performance score.

## Reporting rules

- Never show a count below 10 for any cell. The same threshold applies in the app, in `/api/insights` and in pipeline exports.
- Publish totals at a coarser level than cells so blanked cells cannot be worked out by subtraction.
- State the data cut-off date and the indicator definitions version (`definitions.json` `version`) on every report.
- Report the denominator next to every proportion.
