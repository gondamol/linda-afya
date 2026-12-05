# Landscape: similar work, design references and funding leads

Compiled 5 December 2026 from public sources (links below). Funding calls change: confirm every deadline and eligibility rule on the funder's own page before planning around it.

## 1. Who else works on community NCD screening in Kenya and the region

| Who | What it is | How Linda Afya differs |
|---|---|---|
| **Medtronic LABS: SPICE platform / Empower Health** ([programme](https://www.medtroniclabs.org/programs/kenya/), [UNDP profile](https://digitalx.undp.org/spice_1.html)) | The largest player. A digital platform where CHWs screen blood pressure and glucose, refer, and clinicians get alerts. It works with national and county governments. UNDP reports about 216,000 people screened in Kenya and about 50,000 enrolled, and it is expanding into maternal health, HIV, TB and mental health. | SPICE is a government-scale clinical platform built around devices and facilities. Linda Afya is offline-first, has a public self-check as well as the CHP tool, uses free Swahili and English education, and is open source. It should **complement or interoperate with SPICE, not compete**: it already exports aggregates to DHIS2/KHIS. |
| **AFYACHAT** (academic, rural Kenya) ([study](https://pubmed.ncbi.nlm.nih.gov/32896232/)) | SMS tool. CHWs send age, sex, smoking, diabetes and systolic BP and get back a 10-year CVD risk category. 2,865 people screened by 5 CHWs in 22 months. | Shows the CHW-plus-risk-chart model works with very simple tech. Linda Afya adds diabetes risk (FINDRISC), danger signs, referral notes and follow-up. |
| **SEARCH** (Kenya and Uganda) ([cohort study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12232486/), [telehealth RCT](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12165344/), [NCT07927114](https://clinicaltrials.gov/study/NCT07927114)) | MoH CHWs use a smartphone app for hypertension screening and treatment support, with clinician telehealth. An implementation trial is running in Mbita. | Evidence that CHW-led NCD care works in this region, and useful comparators for our evaluation design. |
| **LARK** (western Kenya) ([Vedanthan 2019](https://doi.org/10.1016/j.jacc.2019.08.003)) | Cluster RCT of CHW referral for hypertension: 49% linkage overall. | Already used as the control-arm rate in `research/evaluation_design.md`. |
| **ComBaCaL** (Lesotho) ([pilot](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12439129/)) | CHW app for hypertension and diabetes screening, with over 90% screening coverage. | Comparable design outside Kenya. |

### Startups in the space
- **Pana-Care** (Kenya): diabetes and hypertension telehealth; in the 2025 HealthTech Hub Africa cohort ([cohort](https://thehealthtech.org/meet-the-startups-of-the-2025-healthtech-hub-africa/)). No funding figure found.
- **Plato Health** (Nigeria): home monitoring for chronic conditions with smart devices; $1.4M pre-seed in 2025, per secondary sources ([directory](https://startupmaphub.com/startups/sector/digital-health)).
- **Zyptyk** (Ghana): digital self-management for hypertension and diabetes; €100,000 grant at the AYA Innovation Challenge, December 2025 ([report](https://accrastreetjournal.com/2026/04/03/the-rise-of-healthtech-startups-in-ghana/)).
- **reach52**: CHW-plus-digital model across Asia and Africa, with performance-based "growth partner" calls ([fundsforNGOs](https://www2.fundsforngos.org/community-development/open-call-growth-partner-opportunity-for-healthcare-access/)).

The figures on these startups come from directories and news, not from the companies. Verify them before quoting.

**Gap to pitch:** no one found here combines all of these: free, offline, bilingual public self-screening; a CHP referral and follow-up workflow; rules-first AI with published safety evaluations; open-source code; and a built-in implementation-research design.

## 2. Design references (patterns, not looks)

The goal is to borrow proven patterns, not to copy any product's branding or visuals.

- **Short lessons with progress** (the Noom and Omada style of lifestyle curriculum): Linda Afya now has step-by-step animated lessons with progress ticks.
- **Coaching around a curriculum:** Omada pairs a lifestyle curriculum with human coaches ([cohort study](https://pmc.ncbi.nlm.nih.gov/articles/PMC8277312)). Our equivalent is the CHP, with the app as the curriculum.
- **Gamified logging** (mySugr): a feasibility trial expected higher engagement from gamification, but follow-up was low ([trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC7435643)). We keep streaks and progress light.
- **Device plus app, results at home** (Hello Heart): BP tracking with nudges ([Axios](https://www.axios.com/2021/10/16/hello-heart-digital-therapeutic-hypertension)).
- **Build on behaviour-change theory and ask users:** reviews find most commercial apps lack a theoretical basis and rarely consult users ([JMIR](https://mhealth.jmir.org/2021/11/e29207)). This argues for co-design sessions with CHPs and community members in the pilot.

**Colour:** keep the current teal and amber palette and the risk colours. They pass contrast checks in light and dark mode, and the risk colours match the WHO chart people will see at facilities. Warmth comes from illustrations rather than new brand colours.

## 3. Funding leads

Each lead checked on the funder's page where noted. Confirm the cycle before applying.

| Funder | Fit | Size | Timing |
|---|---|---|---|
| **Conservation, Food & Health Foundation** ([site](https://cfhfoundation.grantsmanagement08.com/)) | Applied research, pilots and training in public health; Africa-based organisations can apply directly. | Usually $25k–$50k per year, 1–2 years | LOI cycle; Kindora lists 15 Feb 2027. Confirm on the site. |
| **Horizon Europe Cluster 1: "Innovative healthcare interventions for NCDs"** (HORIZON-HLTH-2027-02-DISEASE-01) | Large consortium; an implementation-research work package could fit. | €7–8M per project | Kindora lists 17 Feb 2027. Needs EU partners. |
| **Horizon Europe GACD topic: NCDs in children and young people** (HORIZON-HLTH-2027-01-DISEASE-10) ([summary](https://www.horizon-europe.gouv.fr/prevention-and-management-chronic-non-communicable-diseases-children-and-young-people-gacd-41853)) | Fits only with a youth focus. Linda Afya targets adults. | €3–4M per project | Sources disagree: 17 Feb or 13 Apr 2027. |
| **WHO AFRO / TDR Impact Grants** ([listing](https://www.globalsouthopportunities.com/2026/08/16/who-33/)) | Health research in Africa, including digital and community interventions. | Up to US$15,000 | The 2026 round closed 15 Sep 2026; watch for the next. |
| **WHO Alliance for Health Policy and Systems Research** ([Ghana NCD call](https://ahpsr.who.int/docs/librariesprovider11/calls-for-proposals/year/2025/alliance-rfp-ghana-diabetes-hypertension-ir.pdf?sfvrsn=ab9ffb63_1)) | Implementation research on the WHO NCD package and digital tools. The past call was Ghana-only; watch for Kenya. | Up to US$100,000 | Past call. |
| **Africa Research Excellence Fund** ([site](https://www.africaresearchexcellencefund.org.uk/)) | Early-career African health researchers. | Fellowships | Check cycles. |
| **Michael & Susan Dell Foundation: Health Innovation** ([page](https://www.dell.org/health-innovation/)) | Health innovation in Africa. | Not stated | Rolling. |
| **Safaricom Foundation**, **Kenya Community Development Foundation** ([KCDF](https://kcdf.or.ke)) | Local health and community funders. | Varies | Check calls. |
| **ACT Foundation** ([listing](https://www2.fundsforngos.org/community-development/act-foundation-grants-for-scalable-health-and-entrepreneurship-programs-africa/)) | Community screening and NCD prevention in Africa. | Varies | The 2026 round closed 30 Jan 2026. |

**Suggested order:** the CFH Foundation LOI (small and quick, fits a pilot); a Kenya-focused WHO or TDR-type research grant for the validation study; then a consortium bid (Horizon Europe or GACD) once there is pilot data and an academic partner.
