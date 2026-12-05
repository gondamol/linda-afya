// Public marketing/science site content for "Linda Afya" — bilingual data
// (like learn/content.ts), kept out of the i18n chrome table because it is
// long-form. Evidence claims are tied to verified peer-reviewed sources
// (see docs/SCIENCE.md). Framing discipline: this is a SCREENING & PREVENTION
// tool, not a diagnosis. The research plan is kept in private/, not here.

import type { Bilingual } from '../learn/content'
import { BRAND as CORE_BRAND } from '../brand'

export const GITHUB_URL = CORE_BRAND.repoUrl

export const BRAND = {
  name: CORE_BRAND.name,
  tagline: CORE_BRAND.tagline as Bilingual,
  funderLine: {
    en: 'Community-delivered prevention of diabetes and high blood pressure — on Kenya’s Community Health Promoter rails.',
    sw: 'Kinga ya kisukari na shinikizo la damu inayotolewa na jamii — kupitia Wahudumu wa Afya wa Kenya.',
  } as Bilingual,
}

export interface Stat {
  value: string
  label: Bilingual
  /** Short citation shown under the number. Every stat must have one. */
  source: string
  /** DOI or URL of the source. */
  sourceId: string
}

/** The problem in numbers — headline stats for the landing band. */
export const STATS: Stat[] = [
  {
    value: '15.6%',
    label: {
      en: 'of people with high blood pressure even know they have it',
      sw: 'ya wenye shinikizo la damu wanaojua wanalo',
    },
    source: 'Kenya STEPS 2015 — Mohamed SF et al., 2018, BMC Public Health',
    sourceId: '10.1186/s12889-018-6052-y',
  },
  {
    value: '~7%',
    label: { en: 'of people with diabetes have it under control', sw: 'ya wenye kisukari waliodhibiti' },
    // "Only 7% of those diagnosed with diabetes had their blood glucose under
    // control" (fasting glucose < 7 mmol/L among those on treatment).
    source: 'Kenya STEPS 2015 — Mohamed SF et al., 2018, BMC Public Health',
    sourceId: '10.1186/s12889-018-6053-x',
  },
  {
    value: '100,000+',
    label: {
      en: 'government Community Health Promoters we can reach',
      sw: 'Wahudumu wa Afya wa serikali tunaoweza kuwafikia',
    },
    // MoH reports 107,831 CHPs deployed across 47 counties (rollout Oct 2023).
    source: 'Ministry of Health Kenya, CHP rollout 2023',
    sourceId: 'https://www.health.go.ke/node/1181',
  },
]

export const STATS_SOURCE: Bilingual = {
  en: 'Sources: Kenya STEPS 2015 (Mohamed 2018, hypertension and diabetes papers); Ministry of Health Kenya 2023. Full citations on the Science page.',
  sw: 'Vyanzo: STEPS Kenya 2015 (Mohamed 2018, makala za shinikizo na kisukari); Wizara ya Afya Kenya 2023. Marejeo kamili kwenye ukurasa wa Sayansi.',
}

/** Confident, value-led eyebrow for the hero (NOT a "we need money" line). */
export const CATEGORY: Bilingual = {
  en: 'Seeking partners & funding · Community NCD prevention · Western Kenya',
  sw: 'Tunatafuta washirika na ufadhili · Kinga ya magonjwa sugu · Magharibi mwa Kenya',
}

/** Footer mission line. */
export const MISSION: Bilingual = {
  en: 'Catching diabetes and high blood pressure early — and linking people to care and follow-up — in the communities that surveillance misses.',
  sw: 'Kugundua kisukari na shinikizo la damu mapema — na kuwaunganisha watu na huduma na ufuatiliaji — katika jamii ambazo ufuatiliaji haujafikia.',
}

export const FUNDER_CTA: Bilingual = {
  en: 'The software is already built and tested. What remains is funding the rollout: CHP training, county implementation, and the evidence to scale nationally. Contact us for the full programme proposal.',
  sw: 'Programu tayari imejengwa na kujaribiwa. Kilichobaki ni kufadhili utekelezaji: mafunzo ya CHP, utekelezaji wa kaunti, na ushahidi wa kuupanua kitaifa. Wasiliana nasi kupata pendekezo kamili la mpango.',
}

/** Proof of execution — the team has already studied NCD care in Seme/Kisumu.
 *  Referenced on the landing as a credibility band; full list on /team. */
export const TRACK_RECORD: { intro: Bilingual; points: Bilingual[] } = {
  intro: {
    en: 'Our team — a JOOUST × University of Antwerp group, supported by VLIR-UOS — has spent years studying NCD care in Kisumu County, including Seme. We documented the gaps; the platform is how we act on them.',
    sw: 'Timu yetu — kikundi cha JOOUST na Chuo Kikuu cha Antwerp, kinachoungwa mkono na VLIR-UOS — imetumia miaka kusoma huduma za magonjwa sugu Kaunti ya Kisumu, ikiwemo Seme. Tulibainisha mapengo; jukwaa ndilo tunavyoyafanyia kazi.',
  },
  points: [
    { en: 'Peer-reviewed studies of primary-care capacity, training and financing for diabetes and hypertension in Kisumu County.', sw: 'Tafiti zilizopitiwa za uwezo wa huduma ya msingi, mafunzo na ufadhili wa kisukari na shinikizo la damu Kaunti ya Kisumu.' },
    { en: 'Embedded with county health teams and local universities, through work documented in four peer-reviewed studies of Kisumu County NCD care (see Team page).', sw: 'Tumeshikamana na timu za afya za kaunti na vyuo vikuu vya ndani, kupitia kazi iliyoandikwa katika tafiti nne zilizopitiwa za huduma za magonjwa sugu Kaunti ya Kisumu (angalia ukurasa wa Timu).' },
    { en: 'Built on an existing Belgium–Kenya research partnership, not a one-off pilot.', sw: 'Imejengwa juu ya ushirikiano uliopo wa utafiti wa Ubelgiji–Kenya, si jaribio la mara moja.' },
  ],
}

/** How the programme maps onto major funder & policy priorities — mirrored back
 *  without a direct "give us money" ask. */
export const ALIGNMENT: { intro: Bilingual; items: { h: Bilingual; p: Bilingual }[] } = {
  intro: {
    en: 'The programme advances priorities funders, the Ministry of Health and global bodies already hold — and turns them into measurable community action.',
    sw: 'Mpango unaendeleza vipaumbele ambavyo wafadhili, Wizara ya Afya na mashirika ya kimataifa tayari wanavyo — na kuvigeuza kuwa hatua za jamii zinazopimika.',
  },
  items: [
    {
      h: { en: 'WHO Global NCD targets & HEARTS', sw: 'Malengo ya kimataifa ya WHO ya magonjwa sugu na HEARTS' },
      p: { en: 'Operationalises the HEARTS care cascade at community level — detection, treatment and control of hypertension and diabetes.', sw: 'Hutekeleza mtiririko wa huduma wa HEARTS kwa kiwango cha jamii — ugunduzi, matibabu na udhibiti wa shinikizo la damu na kisukari.' },
    },
    {
      h: { en: 'SDG 3.4 — premature NCD mortality', sw: 'SDG 3.4 — vifo vya mapema vya magonjwa sugu' },
      p: { en: 'Directly targets the one-third reduction in premature death from NCDs by 2030 in a high-burden, under-measured population.', sw: 'Hulenga moja kwa moja kupunguza theluthi moja ya vifo vya mapema vya magonjwa sugu ifikapo 2030 katika jamii yenye mzigo mkubwa, isiyopimwa vya kutosha.' },
    },
    {
      h: { en: 'Kenya UHC & SHA reforms', sw: 'UHC ya Kenya na mageuzi ya SHA' },
      p: { en: 'Strengthens the community tier of universal health coverage and generates the cost evidence counties need to budget for NCD prevention.', sw: 'Huimarisha ngazi ya jamii ya huduma kwa wote na huzalisha ushahidi wa gharama ambao kaunti zinahitaji kupanga bajeti ya kinga ya magonjwa sugu.' },
    },
    {
      h: { en: 'Health equity & the last mile', sw: 'Usawa wa afya na maeneo ya mbali' },
      p: { en: 'Offline-first design reaches the rural households that episodic surveys miss — explicitly monitoring fairness across sex, age and economic strata.', sw: 'Muundo wa bila intaneti hufikia kaya za vijijini ambazo tafiti za mara kwa mara hazifiki — ukifuatilia usawa kwa jinsia, umri na hali ya kiuchumi.' },
    },
    {
      h: { en: 'Health-systems & data strengthening', sw: 'Kuimarisha mifumo ya afya na data' },
      p: { en: 'Feeds interoperable, ward-level data into national systems (DHIS2/FHIR), strengthening existing capacity rather than standing up a parallel silo.', sw: 'Hulisha data inayounganishika ya kiwango cha wadi kwenye mifumo ya kitaifa (DHIS2/FHIR), ikiimarisha uwezo uliopo badala ya kujenga ghala sambamba.' },
    },
    {
      h: { en: 'Open science & local ownership', sw: 'Sayansi huria na umiliki wa kienyeji' },
      p: { en: 'Open-source and community-owned by design, so counties and the health system own the data and the tools outright.', sw: 'Msimbo huria na unaomilikiwa na jamii kwa muundo, ili kaunti na mfumo wa afya wamiliki data na zana kikamilifu.' },
    },
  ],
}

export interface SiteSection {
  id: string
  icon: string
  h: Bilingual
  body: Bilingual
  bullets?: Bilingual[]
}

export const HERO: Bilingual = {
  en: 'Diabetes and high blood pressure are rising fast in Western Kenya, and usually caught too late. Linda Afya is a community prevention programme and implementation-research platform. It equips Kenya’s Community Health Promoters to find risk early, link people to care, and generate local evidence. We are seeking funding and partners to implement.',
  sw: 'Kisukari na shinikizo la damu vinaongezeka kwa kasi Magharibi mwa Kenya, na mara nyingi hugunduliwa kuchelewa. Linda Afya ni mpango wa kinga ya jamii na jukwaa la utafiti wa utekelezaji. Huwawezesha Wahudumu wa Afya wa Kenya kupata hatari mapema, kuunganisha watu kwenye huduma, na kuzalisha ushahidi wa kienyeji. Tunatafuta ufadhili na washirika kutekeleza.',
}

export const SECTIONS: SiteSection[] = [
  {
    id: 'problem',
    icon: '🔎',
    h: { en: 'A silent, mostly undetected epidemic', sw: 'Janga la kimya, ambalo mara nyingi halijagunduliwa' },
    body: {
      en: 'In Kenya’s 2015 national STEPS survey, only 15.6% of people with high blood pressure even knew they had it, and just ~7% of people with diabetes had it controlled. The dominant reality is not “treated badly” — it is “never detected at all.”',
      sw: 'Katika utafiti wa kitaifa wa STEPS wa 2015 nchini Kenya, ni 15.6% tu ya watu wenye shinikizo la damu waliojua wanalo, na ni ~7% tu ya wenye kisukari waliodhibiti. Tatizo kuu si “kutibiwa vibaya” — ni “kutogunduliwa kabisa.”',
    },
  },
  {
    id: 'why-siaya',
    icon: '📍',
    h: { en: 'Why Siaya & Kisumu', sw: 'Kwa nini Siaya na Kisumu' },
    body: {
      en: 'Western Kenya carries a real, largely unrecognised cardiometabolic load — a rural Siaya study found over 40% pre-hypertension. We start here, embedded with the county health team and local universities, and build to national scale on the workforce that already exists.',
      sw: 'Magharibi mwa Kenya kuna mzigo halisi wa magonjwa ya moyo na kimetaboliki ambao mara nyingi haujatambuliwa — utafiti wa vijijini Siaya ulipata zaidi ya 40% ya hatua za awali za shinikizo la damu. Tunaanzia hapa, tukishirikiana na timu ya afya ya kaunti na vyuo vikuu vya ndani, kisha kukua kufikia kitaifa kupitia nguvu kazi iliyopo.',
    },
  },
  {
    id: 'how',
    icon: '🩺',
    h: { en: 'How it works', sw: 'Jinsi inavyofanya kazi' },
    body: {
      en: 'A Community Health Promoter screens a household offline in minutes using validated, non-laboratory tools, gets a clear traffic-light result and referral, delivers tailored education, and follows the same person across visits — all on a low-end Android phone.',
      sw: 'Mhudumu wa Afya humchunguza mtu nyumbani bila intaneti kwa dakika chache kwa kutumia vifaa vilivyothibitishwa visivyohitaji maabara, hupata matokeo ya wazi ya taa za barabarani na rufaa, hutoa elimu inayolingana, na humfuatilia mtu yule yule kwa kila ziara — yote kwa simu ya bei nafuu ya Android.',
    },
    bullets: [
      { en: 'Screen — validated FINDRISC + WHO non-lab CVD risk + blood-pressure triage.', sw: 'Chunguza — FINDRISC iliyothibitishwa + hatari ya moyo ya WHO bila maabara + tathmini ya shinikizo.' },
      { en: 'Refer & link — track who reached the clinic, started treatment, and is controlled.', sw: 'Rufaa na uunganisho — fuatilia aliyefika kliniki, aliyeanza matibabu, na aliyedhibitiwa.' },
      { en: 'Follow over time — repeat visits and trajectories.', sw: 'Fuatilia kwa muda — ziara za kurudia na mwelekeo.' },
    ],
  },
  {
    id: 'cascade',
    icon: '📈',
    h: { en: 'From screening to control', sw: 'Kutoka uchunguzi hadi udhibiti' },
    body: {
      en: 'We follow the WHO-HEARTS care cascade — screened → referred → in care → on treatment → controlled — so a county can finally see, ward by ward, where people fall out of care and act on it. Aggregate, de-identified figures flow to the national health information system (DHIS2/KHIS).',
      sw: 'Tunafuata mfumo wa huduma wa WHO-HEARTS — aliyechunguzwa → aliyepewa rufaa → anayepata huduma → anayetibiwa → aliyedhibitiwa — ili kaunti hatimaye iweze kuona, wadi kwa wadi, mahali watu wanapokwama kupata huduma na kuchukua hatua. Takwimu za jumla, bila vitambulisho, husafirishwa hadi mfumo wa kitaifa wa taarifa za afya (DHIS2/KHIS).',
    },
  },
  {
    id: 'innovation',
    icon: '💡',
    h: { en: 'What makes it different', sw: 'Kinachoitofautisha' },
    body: {
      en: 'Most NCD data in low-income settings is a snapshot taken once every few years. Linda Afya is built to learn over time — and to follow people into care, not just count them.',
      sw: 'Takwimu nyingi za magonjwa sugu katika maeneo ya kipato cha chini ni picha inayopigwa mara moja kila baada ya miaka kadhaa. Linda Afya imejengwa kujifunza kwa muda — na kuwafuatilia watu hadi kwenye huduma, si kuwahesabu tu.',
    },
    bullets: [
      { en: 'A consented, community life-course cohort: we follow the same people for years.', sw: 'Kundi la jamii la maisha lenye ridhaa: tunamfuatilia mtu yule yule kwa miaka.' },
      { en: 'We follow people after referral — whether they reached care and whether their blood pressure and blood sugar are controlled.', sw: 'Tunawafuatilia watu baada ya rufaa — kama walifika kwenye huduma na kama shinikizo la damu na sukari vimedhibitiwa.' },
      { en: 'Social, economic and mobility factors built in — the real drivers of the NCD transition.', sw: 'Vipengele vya kijamii, kiuchumi na uhamaji vimejengwa ndani — visababishi halisi vya mabadiliko ya magonjwa sugu.' },
      { en: 'Offline-first and equity-aware, with privacy and data sovereignty by design.', sw: 'Bila intaneti kwanza na inayozingatia usawa, yenye faragha na umiliki wa data kwa muundo.' },
    ],
  },
  {
    id: 'scale',
    icon: '🚀',
    h: { en: 'Built to scale', sw: 'Imejengwa kupanuka' },
    body: {
      en: 'The platform rides infrastructure Kenya already funds and connects to the systems the country already runs — so the path from a county pilot to national coverage is incremental, not a rebuild.',
      sw: 'Jukwaa hutumia miundombinu ambayo Kenya tayari inafadhili na huunganishwa na mifumo ambayo nchi tayari inaendesha — hivyo njia kutoka jaribio la kaunti hadi ufikiaji wa kitaifa ni ya hatua kwa hatua, si kujenga upya.',
    },
    bullets: [
      { en: 'Runs on the 100,000-strong CHP workforce and the government eCHIS devices.', sw: 'Hufanya kazi kupitia nguvu kazi ya CHP 100,000 na vifaa vya serikali vya eCHIS.' },
      { en: 'Interoperable: FHIR R4 export and aggregate DHIS2/KHIS reporting.', sw: 'Inayounganishika: mauzo ya FHIR R4 na ripoti za jumla za DHIS2/KHIS.' },
      { en: 'Open source — counties and the health system own the data, not a vendor.', sw: 'Msimbo wa wazi — kaunti na mfumo wa afya wanamiliki data, si muuzaji.' },
    ],
  },
]

export interface EvidenceItem {
  claim: Bilingual
  source: string
  id: string // DOI / PMID / URL
}

/** The strongest, verified evidence points (full detail in docs/SCIENCE.md).
 *  Claims are deliberately careful — no diagnosis, no remission promise. */
export const EVIDENCE: EvidenceItem[] = [
  {
    claim: {
      en: 'Kenya’s 2015 STEPS survey: hypertension affected ~24.5% of adults 18–69, but only 15.6% were aware of it.',
      sw: 'Utafiti wa STEPS wa Kenya 2015: shinikizo la damu liliathiri ~24.5% ya watu wazima 18–69, lakini ni 15.6% tu waliojua.',
    },
    source: 'Mohamed SF et al., 2018, BMC Public Health (hypertension)',
    id: '10.1186/s12889-018-6052-y',
  },
  {
    claim: {
      en: 'No risk score for diabetes or hypertension has been calibrated on a Kenyan population; the closest tools (FINDRISC, WHO non-lab CVD charts) were derived elsewhere.',
      sw: 'Hakuna kipimo cha hatari ya kisukari au shinikizo kilichorekebishwa kwa watu wa Kenya; vifaa vilivyo karibu zaidi (FINDRISC, chati za WHO bila maabara) vilitengenezwa kwingineko.',
    },
    source: 'Mugume IB et al., 2023, PLOS ONE; WHO CVD Risk Chart Working Group, 2019, Lancet Glob Health',
    id: '10.1371/journal.pone.0276858',
  },
  {
    claim: {
      en: 'A simplified FINDRISC discriminated undiagnosed diabetes in Kenyan STEPS data (AUROC ≈ 0.75) — useful, but the authors flagged it as not yet validated for routine local use.',
      sw: 'FINDRISC iliyorahisishwa ilitofautisha kisukari kisichotambuliwa katika data ya STEPS ya Kenya (AUROC ≈ 0.75) — yenye manufaa, lakini waandishi walisema bado haijathibitishwa kwa matumizi ya kawaida ya ndani.',
    },
    source: 'Mugume IB et al., 2023, PLOS ONE',
    id: '10.1371/journal.pone.0276858',
  },
]

/** Standing disclaimer shown across the public site (safe-claim discipline). */
export const DISCLAIMER: Bilingual = {
  en: 'Linda Afya is a screening and prevention tool — not a diagnosis. Any change to medication must be guided by a clinician.',
  sw: 'Linda Afya ni kifaa cha uchunguzi na kinga — si utambuzi wa ugonjwa. Mabadiliko yoyote ya dawa lazima yaongozwe na mtaalamu wa afya.',
}
