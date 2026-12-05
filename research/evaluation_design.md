# Impact evaluation design note

**Status.** This is a design note, not a protocol. No evaluation has been run. The worked power calculation takes its control-arm rate and ICC range from published studies, and the notebook (`research/analysis/analysis.qmd`) reproduces it.

## Question

Does adding Linda Afya (CHP home screening, referral notes, danger-sign checks and follow-up support) to routine community health services increase the share of adults with raised risk who **reach care**, and the share of people with hypertension whose **BP is controlled**?

## Recommended design: stepped-wedge cluster rollout across community health units

A county rarely switches on a new tool everywhere at once. CHPs are trained in batches, phones arrive in batches, and supervisors can support only a few units at a time. A **stepped-wedge** design turns that unavoidable staggering into the evaluation:

- **Clusters:** community health units (CHUs), or wards where CHUs are small. Randomising individuals is impossible: a CHP serves a whole community, and contamination between neighbours would be heavy.
- **Steps:** all clusters start in the control condition (routine services, with routine KHIS reporting). Every 3 months a randomly chosen group crosses over, until all are using the app. The order is randomised (stratified by sub-county and baseline facility access) and concealed from the teams until shortly before each step.
- **Why not a parallel cluster RCT?** It is simpler and needs fewer measurement waves, but half the clusters wait until the end. Counties and communities find a stepped wedge easier to accept because everyone gets the tool. The price is that time trends must be modelled, because later periods are mostly intervention.
- **Fallback if randomisation is not possible:** a **difference-in-differences** comparison of rollout CHUs with comparable non-rollout CHUs, using routine KHIS indicators, for example hypertension patients enrolled and patients with BP controlled at the facilities each CHU refers to. Check parallel pre-trends over at least 12 months, use an event-study specification, and treat the result as weaker evidence.

## Outcomes

- **Primary: linkage to care within 90 days among people referred at screening.** It is the step the programme most directly changes, and it is measurable in both arms. In control periods, it is measured through a light-touch screening survey by research assistants, because control clusters have no app records. Linkage is confirmed against facility registers, not just self-report.
- **Key secondary: BP control (< 140/90) at 6 months** among people with hypertension identified at screening, measured by research staff with a validated device at a home visit, blind to arm where possible.
- **Other secondary outcomes:**
  - time to linkage
  - loss to follow-up
  - screening coverage
  - diabetes testing among FINDRISC-positive people
  - danger-sign referrals reaching care within 24 hours
  - data completeness
- **Process measures:** CHP visits per week, app use, supervision contacts. These explain the result. They are not outcomes.

The app's own indicators (`research/indicators.md`) are **not** the primary outcome source. They exist only in intervention periods, and a tool cannot fairly grade itself. They support process evaluation.

## Sample size

For orientation only, a parallel cluster design, with this arithmetic in the notebook:

- **Control-arm linkage: 49%.** This is the overall linkage to care after CHW referral in the LARK cluster trial in western Kenya (Vedanthan et al. 2019). LARK counted a facility record or a self-reported visit, so the true rate may be lower. A Kenya and Uganda trial found 66% linkage within 30 days in its referral-only control arm (Hickey et al. 2022), so the local baseline varies and a pilot should measure it.
- **Effect: an absolute 15 points (49% to 64%).** This is the smallest difference worth detecting, a design choice, not an estimate of what the app will do. For scale, a transport refund plus reminder calls raised 30-day linkage by 30 points (Hickey et al. 2022).
- Two-sided α = 0.05, 80% power.
- **Individual randomisation would need** 171 referred people per arm.
- **Design effect** = 1 + (m − 1) · ICC, where m is referred people per cluster.
- **ICC range.** Across 1,039 variables from 31 primary-care cluster studies, the median ICC was 0.010 (interquartile range 0 to 0.032; Adams et al. 2004). LARK reported an ICC of 0.01 for systolic BP. The table uses 0.01, 0.03 and a pessimistic 0.05:

| ICC | m | Design effect | People per arm | Clusters per arm |
|---|---|---|---|---|
| 0.01 | 30 | 1.29 | 221 | 8 |
| 0.01 | 60 | 1.59 | 272 | 5 |
| 0.03 | 30 | 1.87 | 320 | 11 |
| 0.03 | 60 | 2.77 | 474 | 8 |
| 0.05 | 30 | 2.45 | 419 | 14 |
| 0.05 | 60 | 3.95 | 676 | 12 |

A smaller effect (49% to 59%) needs about twice as many clusters: 17 to 32 per arm at 30 referred people per cluster. A stepped wedge usually needs fewer clusters than this for the same power when the ICC is moderate, but its power depends on the number of steps, the cluster-period size and the assumed time trend. Compute it with the Hussey and Hughes (2007) method, for example with the R package `swCRTdesign`, once a pilot has estimated the ICC and the control-period linkage rate. No published ICC exists for linkage after community referral in Kenya. The range above is a planning range, so measure the ICC in the pilot.

## Analysis

- Generalised linear mixed model (binomial, logit link): fixed effects for period (time trend) and intervention status, random intercept for cluster. Consider a cluster-by-period random effect, and report the intervention effect as an odds ratio and a risk difference.
- Pre-specify adjustment for age band and sex. Report results by sex, age band and sub-county for equity.
- Intention to treat by cluster allocation. Report per-protocol app-use analyses as secondary.
- Report to the CONSORT extension for stepped-wedge cluster randomised trials (Hemming et al., 2018).

## Threats to validity, and what to do about them

| Threat | Mitigation |
|---|---|
| Secular trends (new county NCD programmes, SHA roll-out, drug stock-outs) | Model period effects; record co-interventions and stock-outs per cluster and period |
| Contamination (CHPs share the app or the approach with control CHUs) | Cluster at CHU level; non-adjacent clusters where possible; record cross-cluster contact |
| Outcome ascertainment differs by arm | One measurement team, the same instrument in both arms, facility-register confirmation of linkage |
| Differential loss to follow-up | Report attrition by arm; inverse-probability weighting; sensitivity analyses |
| Hawthorne effect in control clusters (being surveyed prompts care-seeking) | Light-touch control measurement; same contact frequency in both arms |
| Implementation failure masquerading as no effect | Process evaluation: fidelity, dose, reach, CHP interviews |
| Facility capacity is the bottleneck (people reach care but there is no treatment) | Measure facility readiness (BP devices, medicines) per cluster; interpret control results alongside it |
| Equity: effect concentrated in easier-to-reach groups | Pre-specified subgroup analyses by sex, age band and distance to facility |

## Ethics, approvals and data protection

All of these must be in place before any data collection:

1. **Ethical review** by a Kenyan Ethics Review Committee accredited by NACOSTI. Cluster trials raise their own consent questions. Usually cluster-level permission comes from county and community leaders, and individual consent covers each data-collection contact.
2. **NACOSTI research licence** (Science, Technology and Innovation Act, 2013).
3. **County government approval** from the county department of health, plus sub-county health management team agreement for the rollout schedule.
4. **Office of the Data Protection Commissioner (ODPC):** register the implementing and research organisations as data controllers and processors as required, and complete a **Data Protection Impact Assessment (DPIA)**. Processing health data at scale is high-risk processing under the Kenya Data Protection Act, 2019. The DPIA should cover:
   - app data, survey data and facility-register linkage
   - the legal basis
   - data minimisation (marts carry no direct identifiers)
   - retention
   - cross-border transfer (cloud hosting)
   - data-subject rights
5. **Trial registration** (e.g. the Pan African Clinical Trials Registry) before the first step.
6. **Data safety:** the app's danger-sign rules refer people urgently whatever their arm or study status. Research staff who find a danger sign in a control cluster refer the same way. An independent data monitoring arrangement is proportionate to the low risk of the intervention.

## References

- Adams G, Gulliford MC, Ukoumunne OC, et al. Patterns of intra-cluster correlation from primary care research to inform study design and analysis. *J Clin Epidemiol* 2004;57:785–794. doi:10.1016/j.jclinepi.2003.12.013
- Hemming K, et al. The stepped wedge cluster randomised trial: rationale, design, analysis, and reporting. *BMJ* 2015;350:h391.
- Hemming K, et al. Reporting of stepped wedge cluster randomised trials: extension of the CONSORT 2010 statement with explanation and elaboration. *BMJ* 2018;363:k1614.
- Hickey MD, Owaraganise A, Sang N, et al. Effect of a one-time financial incentive on linkage to chronic hypertension care in Kenya and Uganda: a randomized controlled trial. *PLoS One* 2022;17:e0277312. doi:10.1371/journal.pone.0277312
- Hussey MA, Hughes JP. Design and analysis of stepped wedge cluster randomized trials. *Contemp Clin Trials* 2007;28:182–191.
- Kenya Data Protection Act, 2019; Data Protection (Registration of Data Controllers and Data Processors) Regulations, 2021.
- Kenya Science, Technology and Innovation Act, 2013.
- Vedanthan R, Kamano JH, DeLong AK, et al. Community health workers improve linkage to hypertension care in western Kenya. *J Am Coll Cardiol* 2019;74:1897–1906. doi:10.1016/j.jacc.2019.08.003
- WHO. *HEARTS technical package for cardiovascular disease management in primary health care.*
