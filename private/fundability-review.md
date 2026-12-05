# Linda Afya: what it takes to be fundable by large funders (PRIVATE)

Written 2026-12-06 as a whole-team review (product, clinical, engineering, policy, research, funding). Kept off the public site, like `funding-strategy.md`. Figures are from the sources linked; anything uncertain is marked **verify**.

## 1. The honest picture on the Gates Foundation

- Gates spends mainly on infectious disease, maternal and child health and product development. A 2026 NCD Alliance report says the same, and notes Gates gave more than half of all philanthropic health funding in 2020–2023 ([NCD Alliance, *Meeting the moment*](https://ncdalliance.org/sites/default/files/2026-09/meeting_the_moment_report_final.pdf)). Adult hypertension and diabetes screening is **not** a Gates priority, and a cold pitch framed that way will most likely be declined.
- Where Linda Afya can genuinely overlap with Gates priorities:
  1. **Maternal health:** high blood pressure in pregnancy and gestational diabetes. Gates has funded postpartum gestational-diabetes work in East Africa, e.g. a 2026 grant to the Infectious Diseases Institute, Uganda ([grant record](https://www.gatesfoundation.org/about/committed-grants/2026/04/inv-102312)). A CHP module for BP checks and danger-sign referral in pregnancy and postpartum would sit inside a Gates priority. It needs its own clinical review and sources before any build.
  2. **AI that helps frontline health workers in low-income settings,** with safety evaluation. Linda Afya already has the hard parts: deterministic triage before the model, de-identification, an eval scorecard in CI. Gates has run Grand Challenges calls on equitable AI use (**verify** the current round).
  3. **Digital public infrastructure:** open, government-integrated tools. See section 4.
- **Recommendation:** don't build the Gates case first. Get there through the funders below, with pilot data, a government partner and an academic partner. Big funders fund evidence and partnerships, not apps.

## 2. Funders that fit NCDs in East Africa now

| Funder | Why it fits | Status |
|---|---|---|
| **World Diabetes Foundation** | Partnership programme with the Novo Nordisk Foundation focused on NCD prevention and care in East Africa (2020–2027) ([NNF](https://novonordiskfonden.dk/projekter/partnership-programme-with-world-diabetes-foundation/)); funded 7 new projects in H1 2026 ([WDF](https://worlddiabetesfoundation.org/news/wdf-funds-7-new-projects-in-the-first-half-of-2026/)) | Rolling project applications; **verify** the process |
| **Novo Nordisk Foundation (Nexa calls)** | 2026 call for cardiometabolic innovations in Africa (heat), run through Grand Challenges Canada ([call](https://novonordiskfonden.dk/grant/nexa-innovation-call-innovations-that-reduce-the-impact-of-heat-on-people-living-with-cardiometabolic-diseases-in-africa/)) | Closed 22 Jul 2026; watch for the next |
| **Global Health EDCTP3 + NNF partnership** | Research funding for Africa, announced Jun 2026 ([EDCTP3](https://www.global-health-edctp3.europa.eu/news-and-events/news/novo-nordisk-foundation-and-global-health-edctp3-launch-funding-partnership-advance-global-health-2026-06-15_en)) | **Verify** whether NCD topics are open |
| **Horizon Europe / GACD** | Large consortia for NCD implementation research | See `landscape-and-funders.md` |
| Smaller first grants | CFH Foundation, WHO/TDR, AHPSR, Safaricom Foundation, KCDF | See `landscape-and-funders.md` |

## 3. What a large funder's reviewer will look for, and where we are

| Reviewers ask | Today | Gap to close |
|---|---|---|
| Does it work? | Working PWA, synthetic data only, no field use | **Pilot:** 1 county, a few CHUs, consented, ethics-approved. Measure linkage to care (referred, then seen at a facility), not app installs |
| Is it safe? | Deterministic triage, no drug names, model can't downgrade, red-team evals in CI, safety case in `docs/` | **Named Kenyan clinical lead** to sign off content (all 9 new lessons are flagged pending); written clinical governance and incident process |
| Does the government want it? | Aligned on paper (Primary Health Care Act, CHPs) | **Letter of support from a county health department**; plan for eCHIS / KHIS data exchange instead of a parallel system |
| Is it legal? | Privacy by design, RLS, de-identified AI payloads | **Register with the ODPC; write a DPIA.** Under the Digital Health Act 2023 and its regulations, e-health solutions face self-attestation, testing and certification, and data-exchange onboarding needs ODPC registration and a DPIA ([Act](https://new.kenyalaw.org/akn/ke/act/2023/15/eng@2023-11-24); regulations partly in draft, **verify**) |
| Can it last? | Low running cost (Haiku, Vercel, Supabase); works with no AI key | **Cost per person screened** from the pilot; a path to county or Social Health Authority (SHA) financing; offline-first sync tested on cheap Android phones |
| Who is the team? | Small | **Advisory group:** a Kenyan NCD clinician, a university partner (e.g. a school of public health), a county NCD coordinator, a CHP representative |
| Is it open? | MIT licence, public synthetic data card, model cards | **Apply for Digital Public Good status.** The DPG Standard's 9 indicators cover open licence, privacy, SDG relevance and do-no-harm ([standard](https://digitalpublicgoods.net/standard)). Large funders favour DPGs |

## 4. Product roadmap (the team's priorities)

Ordered by what most raises fundability per week of work. Clinical content items need a clinician before they ship.

1. **Clinical review pass** of all 15 lessons and the referral copy, plus a native-Kiswahili language review. Then flip `reviewStatus` to `'reviewed'`.
2. **Pilot-ready measurement:** an indicator dashboard for the CHP supervisor (screened, referred, confirmed at facility, follow-up done), exportable for the evaluation. Synthetic data until ethics approval.
3. **Low-literacy and audio:** read-aloud for lessons in Kiswahili (and later Dholuo, Luhya or Kikuyu), and more pictures than text.
4. **Offline robustness:** field test on cheap Android devices with poor signal; sync-conflict tests.
5. **Interoperability:** an FHIR export of the referral (Kenya's health information exchange direction), so the county can bring it into its systems.
6. **SMS / USSD reminders** for referral follow-up, for people without smartphones.
7. **More lessons, once reviewed:** heart attack and stroke warning signs (FAST), healthy weight, sleep, reading food labels, living well with diabetes, eye care.
8. **Maternal module** (the Gates overlap): BP and danger signs in pregnancy and postpartum. Needs national-guideline sources and clinical sign-off before any build.

## 5. The 12-month path

1. **Months 0–2:** clinical lead and advisory group; county letter of support; ODPC registration and DPIA; ethics application. One small grant (CFH Foundation or WHO/TDR-type).
2. **Months 2–8:** pilot in one county; collect linkage-to-care and cost data; DPG application.
3. **Months 8–12:** write it up (protocol paper or preprint); apply to WDF, EDCTP3 or a Horizon/GACD consortium with the university partner; approach Gates only on the maternal or AI-for-frontline-workers angle, with pilot evidence in hand.

## 6. Things the team must not do

- Claim outcomes before the pilot measures them.
- Put this plan, the work packages or the remission idea back on the public site (a CI test guards this).
- Ship clinical content, thresholds or a maternal module without a named clinician's sign-off.
