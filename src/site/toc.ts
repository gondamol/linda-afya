// Theory of Change content for the funder-facing Linda Afya site (/approach).
// Bilingual data, rendered by the Approach page and the TheoryOfChange diagram.
//
// Structure follows the VLIR-UOS Theory-of-Change handbook (our existing funding
// partner) and the WHO HEARTS care cascade:
//   Module 1 style → context / why this is needed
//   Module 2 style → impact statement (“the dream”), causal spine, pathways,
//                     assumptions, uptake loop
// Framing discipline: screening & prevention, not diagnosis.
// The research plan (studies, trial roadmap) is kept in private/, not here.

import type { Bilingual } from '../learn/content'

/** One-sentence programme summary — what a funder should be able to repeat. */
export const PROGRAMME_SUMMARY: Bilingual = {
  en: 'An offline-first platform that puts validated diabetes and blood-pressure risk screening in the hands of Kenya’s Community Health Promoters — so silent disease is caught early, people are linked to care, and every visit builds the evidence to improve care and policy.',
  sw: 'Jukwaa linalofanya kazi bila intaneti linaloweka uchunguzi wa hatari ya kisukari na shinikizo la damu mikononi mwa Wahudumu wa Afya wa Kenya — ili ugonjwa usioonekana ugunduliwe mapema, watu waunganishwe na huduma, na kila ziara ijenge ushahidi wa kuboresha huduma na sera.',
}

/** VLIR Module 1 — context / problem. Why this programme exists. */
export const NEED_HEAD: Bilingual = {
  en: 'Why this is needed',
  sw: 'Kwa nini hii inahitajika',
}

export const NEED_LEAD: Bilingual = {
  en: 'In Kenya, diabetes and high blood pressure are largely silent until a stroke, heart attack, or kidney failure. The dominant gap is not “treated badly” — it is “never detected at all.” Community Health Promoters already visit households; they lack a validated, offline tool that turns those visits into screening, referral, follow-up, and learning.',
  sw: 'Nchini Kenya, kisukari na shinikizo la damu mara nyingi havionekani hadi kiharusi, mshtuko wa moyo, au kushindwa kwa figo. Pengo kuu si “kutibiwa vibaya” — ni “kutogunduliwa kabisa.” Wahudumu wa Afya tayari wanatembelea kaya; wanahitaji chombo kilichothibitishwa, kinachofanya kazi bila intaneti, kinachogeuza ziara hizo kuwa uchunguzi, rufaa, ufuatiliaji, na kujifunza.',
}

/** Hard numbers that make the case (full citations on /science). */
export const NEED_STATS: { value: string; label: Bilingual }[] = [
  {
    value: '15.6%',
    label: {
      // Caption under the big number: "{value} of people with … even know …"
      en: 'of people with high blood pressure even know they have it',
      sw: 'ya wenye shinikizo la damu wanaojua wanalo',
    },
  },
  {
    value: '~7%',
    label: {
      en: 'of people with diabetes have it under control',
      sw: 'ya wenye kisukari waliodhibiti',
    },
  },
]

export const NEED_SOURCE: Bilingual = {
  en: 'Kenya STEPS 2015 (Mohamed 2018). Full citations on the Science page.',
  sw: 'STEPS Kenya 2015 (Mohamed 2018). Marejeo kamili kwenye ukurasa wa Sayansi.',
}

/** The "dream" — one quantified, time-bound impact line (VLIR impact statement). */
export const IMPACT: Bilingual = {
  en: 'By 2035, communities in Western Kenya face fewer premature deaths and complications from diabetes and high blood pressure — caught early by their own health workers and linked to care, embedded in county and national health systems.',
  sw: 'Ifikapo 2035, jamii za Magharibi mwa Kenya zinakabili vifo vya mapema na madhara machache ya kisukari na shinikizo la damu — vikigunduliwa mapema na wahudumu wao wa afya na kuunganishwa na huduma, vilivyowekwa ndani ya mifumo ya afya ya kaunti na kitaifa.',
}

export const TOC_INTRO: Bilingual = {
  en: 'How a routine community visit becomes measurable prevention — and the evidence to scale it. Read left to right: what we put in, what we do, what it produces, what changes, and the impact we contribute to. Colour shows how much is within our control (VLIR-style accountability).',
  sw: 'Jinsi ziara ya kawaida ya jamii inavyokuwa kinga inayopimika — na ushahidi wa kuipanua. Soma kushoto kwenda kulia: tunachoweka, tunachofanya, kinachozalishwa, kinachobadilika, na athari tunayochangia. Rangi inaonyesha kiasi gani kiko ndani ya uwezo wetu (uwajibikaji wa mtindo wa VLIR).',
}

/** Short labels for the three VLIR key questions under the spine. */
export const TOC_QUESTIONS: { q: Bilingual; a: Bilingual }[] = [
  {
    q: { en: 'Why?', sw: 'Kwa nini?' },
    a: {
      en: 'Silent NCD epidemic; never detected at all.',
      sw: 'Milipuko ya magonjwa sugu isiyoonekana; haitambuliki kabisa.',
    },
  },
  {
    q: { en: 'What changes?', sw: 'Nini kinabadilika?' },
    a: {
      en: 'Earlier detection, linkage and control.',
      sw: 'Ugunduzi mapema, uunganishaji na udhibiti.',
    },
  },
  {
    q: { en: 'How?', sw: 'Vipi?' },
    a: {
      en: 'CHP rails + offline platform + care cascade + follow-up.',
      sw: 'Reli ya CHP + jukwaa bila intaneti + mtiririko wa huduma + ufuatiliaji.',
    },
  },
]


/** Section chrome for the ToC diagram (keeps bilingual copy out of JSX). */
export const SECTION_LABELS = {
  programmeBreath: {
    en: 'The programme in one breath',
    sw: 'Mpango kwa ufupi',
  } satisfies Bilingual,
  dream: {
    en: 'The dream · Impact statement',
    sw: 'Ndoto · Taarifa ya athari',
  } satisfies Bilingual,
  spheres: {
    en: 'Spheres of accountability:',
    sw: 'Nyanja za uwajibikaji:',
  } satisfies Bilingual,
  cascade: {
    en: 'The care cascade (WHO-HEARTS)',
    sw: 'Mtiririko wa huduma (WHO-HEARTS)',
  } satisfies Bilingual,
  deliverySpine: {
    en: 'Delivery spine',
    sw: 'Mgongo wa utekelezaji',
  } satisfies Bilingual,
  assumptions: {
    en: 'Key assumptions — what must hold',
    sw: 'Mawazo ya msingi — yanayopaswa kuwa kweli',
  } satisfies Bilingual,
  assumptionsSub: {
    en: 'The conditions under the arrows',
    sw: 'Yanayofanya mishale kuwa ya kweli',
  } satisfies Bilingual,
  scienceLink: { en: 'Science →', sw: 'Sayansi →' } satisfies Bilingual,
  goal: { en: ' — goal', sw: ' — lengo' } satisfies Bilingual,
  causalSpine: { en: 'Causal spine', sw: 'Mnyororo wa mabadiliko' } satisfies Bilingual,
}

/** The three spheres of accountability (Outcome Mapping / NIHR model). */
export type Sphere = 'control' | 'influence' | 'interest'

export const SPHERES: { key: Sphere; label: Bilingual }[] = [
  { key: 'control', label: { en: 'Within our control', sw: 'Ndani ya uwezo wetu' } },
  { key: 'influence', label: { en: 'We influence', sw: 'Tunaathiri' } },
  { key: 'interest', label: { en: 'We contribute to', sw: 'Tunachangia' } },
]

export interface TocColumn {
  /** Level label. */
  stage: Bilingual
  sphere: Sphere
  items: Bilingual[]
}

/** The five-level causal spine. */
export const COLUMNS: TocColumn[] = [
  {
    stage: { en: 'Inputs', sw: 'Rasilimali' },
    sphere: 'control',
    items: [
      { en: 'Offline-first screening platform + low-cost tools (BP cuffs, glucometers)', sw: 'Jukwaa la uchunguzi bila intaneti + vifaa vya bei nafuu (vipima shinikizo, vipima sukari)' },
      { en: 'Kenya’s Community Health Promoters, supervisors & referral clinicians', sw: 'Wahudumu wa Afya wa Kenya, wasimamizi na matabibu wa rufaa' },
      { en: 'Implementation-research & data team', sw: 'Timu ya utafiti wa utekelezaji na data' },
      { en: 'County health partnership; DHIS2/FHIR + SMS infrastructure', sw: 'Ushirikiano wa afya wa kaunti; miundombinu ya DHIS2/FHIR + SMS' },
    ],
  },
  {
    stage: { en: 'Activities', sw: 'Shughuli' },
    sphere: 'control',
    items: [
      { en: 'Train & supervise CHPs in NCD screening, counselling and referral', sw: 'Funza na simamia CHP katika uchunguzi, ushauri na rufaa za magonjwa sugu' },
      { en: 'Screen households; refer high-risk people with two-way facility feedback', sw: 'Chunguza kaya; peleka rufaa watu wa hatari kubwa na mrejesho wa pande mbili' },
      { en: 'Follow people over time; support lifestyle change', sw: 'Fuatilia watu kwa muda; saidia mabadiliko ya mtindo wa maisha' },
      { en: 'Push aggregate indicators to DHIS2', sw: 'Tuma viashiria vya jumla DHIS2' },
    ],
  },
  {
    stage: { en: 'Outputs', sw: 'Matokeo ya moja kwa moja' },
    sphere: 'control',
    items: [
      { en: 'CHPs trained & active; households and people screened', sw: 'CHP waliofunzwa na hai; kaya na watu waliochunguzwa' },
      { en: 'Referrals made and completed (linked to care)', sw: 'Rufaa zilizotolewa na kukamilika (kuunganishwa na huduma)' },
      { en: 'People followed up; lifestyle support delivered', sw: 'Watu wamefuatiliwa; msaada wa mtindo wa maisha umetolewa' },
      { en: 'Live DHIS2 dashboards & policy briefs', sw: 'Dashibodi hai za DHIS2 na muhtasari wa sera' },
    ],
  },
  {
    stage: { en: 'Outcomes', sw: 'Mabadiliko' },
    sphere: 'influence',
    items: [
      { en: 'More people screened; high-risk people linked to care', sw: 'Watu wengi zaidi waliochunguzwa; watu wa hatari kubwa kuunganishwa na huduma' },
      { en: 'Blood pressure & glucose controlled', sw: 'Shinikizo la damu na sukari kudhibitiwa' },
      { en: 'Fewer people lost between referral and care', sw: 'Watu wachache wanapotea kati ya rufaa na huduma' },
      { en: 'Counties use the data in NCD planning; CHP NCD role normalised', sw: 'Kaunti zinatumia data katika upangaji wa magonjwa sugu; wajibu wa CHP kuimarishwa' },
    ],
  },
  {
    stage: { en: 'Impact', sw: 'Athari' },
    sphere: 'interest',
    items: [
      { en: 'Fewer premature NCD deaths and complications', sw: 'Vifo vichache vya mapema na madhara ya magonjwa sugu' },
      { en: 'Less catastrophic out-of-pocket spending; equity gains for rural communities', sw: 'Matumizi machache ya gharama kubwa ya mfukoni; usawa kwa jamii za vijijini' },
      { en: 'A locally-owned NCD prevention programme scaled in Kenyan policy', sw: 'Mpango wa kinga ya magonjwa sugu unaomilikiwa kienyeji ukipanuliwa katika sera ya Kenya' },
    ],
  },
]

/** The WHO-HEARTS care cascade — the delivery spine. Each step narrows
 *  (the "care gap" funnel); the last two are the goal, in risk-green. */
export const CASCADE: { label: Bilingual; goal?: boolean }[] = [
  { label: { en: 'Screened', sw: 'Aliyechunguzwa' } },
  { label: { en: 'Referred', sw: 'Aliyepewa rufaa' } },
  { label: { en: 'Linked to care', sw: 'Aliyeunganishwa' } },
  { label: { en: 'On treatment', sw: 'Anayetibiwa' } },
  { label: { en: 'Controlled', sw: 'Aliyedhibitiwa', }, goal: true },
]

export const CASCADE_NOTE: Bilingual = {
  en: 'We follow each person along this cascade so a county can see, ward by ward, exactly where people fall out of care — and act on it.',
  sw: 'Tunamfuatilia kila mtu kwenye mtiririko huu ili kaunti iweze kuona, wadi kwa wadi, mahali hasa watu wanapokwama — na kuchukua hatua.',
}

/** The feedback loop that makes this a cycle, not a one-way chain. */
export const LOOP: { title: Bilingual; body: Bilingual } = {
  title: { en: 'The data loop', sw: 'Mzunguko wa data' },
  body: {
    en: 'Every visit is recorded with consent and de-identified. Aggregate figures flow to county and national planning (DHIS2), which sharpens where the next screening goes.',
    sw: 'Kila ziara hurekodiwa kwa ridhaa na bila vitambulisho. Takwimu za jumla husafiri kwa upangaji wa kaunti na kitaifa (DHIS2), ambao huelekeza uchunguzi unaofuata.',
  },
}

/** Named assumptions — the conditions under the arrows that must hold. Honesty
 *  about these is what separates a rigorous ToC from a pretty diagram. */
export const ASSUMPTIONS: { n: number; text: Bilingual }[] = [
  {
    n: 1,
    text: {
      en: 'CHPs are trained, supervised and supported well enough to sustain screening — the decisive factor in the community-health-worker evidence.',
      sw: 'CHP wanafunzwa, kusimamiwa na kusaidiwa vya kutosha kudumisha uchunguzi — kigezo cha maamuzi katika ushahidi wa wahudumu wa afya wa jamii.',
    },
  },
  {
    n: 2,
    text: {
      en: 'Referrals convert to care: facilities have the capacity, medicines and feedback loop to receive the people CHPs send. The gap is access and follow-through, not awareness alone.',
      sw: 'Rufaa zinageuka kuwa huduma: vituo vina uwezo, dawa na mrejesho wa kupokea watu wanaopelekwa. Pengo ni upatikanaji na ufuatiliaji, si uelewa pekee.',
    },
  },
  {
    n: 3,
    text: {
      en: 'County and national actors take up the evidence and finance continuation after grants — uptake does not happen automatically.',
      sw: 'Wadau wa kaunti na kitaifa wanachukua ushahidi na kufadhili mwendelezo baada ya ruzuku — uchukuaji haufanyiki wenyewe.',
    },
  },
]

/** Causal pathways, each ending in its critical assumption. */
export const PATHWAYS: { h: Bilingual; p: Bilingual }[] = [
  {
    h: { en: 'Find the missed', sw: 'Pata waliokoswa' },
    p: {
      en: 'CHP household screening surfaces the silent, undetected majority and links them to care — closing the “never detected at all” gap.',
      sw: 'Uchunguzi wa kaya na CHP unawagundua walio wengi wasiogunduliwa na kuwaunganisha na huduma — ukifunga pengo la “kutogunduliwa kabisa.”',
    },
  },
  {
    h: { en: 'Control & follow up', sw: 'Dhibiti na fuatilia' },
    p: {
      en: 'Follow-up, behaviour-change support and supervised lifestyle change move people toward controlled blood pressure and blood sugar.',
      sw: 'Ufuatiliaji, msaada wa mabadiliko ya tabia na mabadiliko ya mtindo wa maisha yanayosimamiwa huwasogeza watu kuelekea shinikizo la damu na sukari vilivyodhibitiwa.',
    },
  },
  {
    h: { en: 'Inform policy', sw: 'Ongoza sera' },
    p: {
      en: 'Aggregate, ward-level NCD intelligence flows through DHIS2 to county and national planning, UHC and Kenya’s NCD strategy.',
      sw: 'Akili ya magonjwa sugu ya kiwango cha wadi husafiri kupitia DHIS2 kwa upangaji wa kaunti na kitaifa, UHC na mkakati wa magonjwa sugu wa Kenya.',
    },
  },
]
