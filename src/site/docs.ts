// Public documentation hub for Linda Afya (Simple.org-style). Bilingual content
// as data (like learn/content.ts), rendered by the DocsHub (/docs) and DocsTopic
// (/docs/:id) pages. Audience: funders, the Ministry of Health, implementers, and
// developers. Framing discipline: screening & prevention, not diagnosis;
// remission is a goal under study, never a promise.

import type { Bilingual } from '../learn/content'

export interface DocSection {
  h?: Bilingual
  p?: Bilingual
  bullets?: Bilingual[]
}

export interface DocTopic {
  id: string
  icon: string
  title: Bilingual
  summary: Bilingual
  sections: DocSection[]
}

export const DOC_TOPICS: DocTopic[] = [
  {
    id: 'overview',
    icon: '🌍',
    title: { en: 'Overview', sw: 'Muhtasari' },
    summary: {
      en: 'What Linda Afya is, who it serves, and why.',
      sw: 'Linda Afya ni nini, inahudumia nani, na kwa nini.',
    },
    sections: [
      {
        p: {
          en: 'Linda Afya is an offline-first platform that helps Community Health Promoters (CHPs) in Kenya detect diabetes and high blood pressure early, refer people to care, and follow each person over time toward control and — for early disease, under clinical supervision — remission. It starts in Siaya and Kisumu counties and is built to scale on Kenya’s existing CHP workforce.',
          sw: 'Linda Afya ni jukwaa linalofanya kazi bila intaneti ambalo husaidia Wahudumu wa Afya (CHP) nchini Kenya kugundua kisukari na shinikizo la damu mapema, kupeleka watu kwa huduma, na kumfuatilia kila mtu kwa muda kuelekea udhibiti na — kwa ugonjwa wa awali, chini ya usimamizi wa kitabibu — kupona. Inaanzia kaunti za Siaya na Kisumu na imejengwa kupanuka kupitia nguvu kazi ya CHP iliyopo Kenya.',
        },
      },
      {
        h: { en: 'Who it is for', sw: 'Ni kwa ajili ya nani' },
        bullets: [
          { en: 'Community Health Promoters — screen, educate, refer, follow up.', sw: 'Wahudumu wa Afya — chunguza, fundisha, peleka rufaa, fuatilia.' },
          { en: 'Supervisors, counties & the MoH — cohort dashboards and aggregate reporting.', sw: 'Wasimamizi, kaunti na Wizara ya Afya — dashibodi za kundi na ripoti za jumla.' },
          { en: 'The general public — free self-screening, education, and an AI health coach.', sw: 'Umma kwa ujumla — kujipima bure, elimu, na kocha wa afya wa AI.' },
        ],
      },
      {
        h: { en: 'Important', sw: 'Muhimu' },
        p: {
          en: 'Linda Afya screens and refers; it does not diagnose. Remission is a goal under study, not a promise, and any change to medication must be guided by a clinician.',
          sw: 'Linda Afya huchunguza na kupeleka rufaa; haitambui ugonjwa. Kupona ni lengo linalosomwa, si ahadi, na mabadiliko yoyote ya dawa lazima yaongozwe na mtaalamu wa afya.',
        },
      },
    ],
  },
  {
    id: 'how-it-works',
    icon: '🩺',
    title: { en: 'How it works', sw: 'Jinsi inavyofanya kazi' },
    summary: {
      en: 'The CHP screening flow and public self-screening.',
      sw: 'Mtiririko wa uchunguzi wa CHP na kujipima kwa umma.',
    },
    sections: [
      {
        h: { en: 'A CHP visit', sw: 'Ziara ya CHP' },
        p: {
          en: 'A CHP finds or registers a person, records a few non-invasive measurements (age, sex, BMI, waist, blood pressure, smoking), and gets an instant traffic-light result with a referral decision and tailored, bilingual guidance — all offline. The same person can be found again on a later visit to build a trajectory over time.',
          sw: 'CHP humpata au kumsajili mtu, hurekodi vipimo vichache visivyo vamizi (umri, jinsia, BMI, kiuno, shinikizo la damu, uvutaji sigara), na hupata matokeo ya taa za barabarani papo hapo pamoja na uamuzi wa rufaa na mwongozo wa lugha mbili — yote bila intaneti. Mtu yule yule anaweza kupatikana tena kwenye ziara ya baadaye ili kujenga mwelekeo kwa muda.',
        },
      },
      {
        h: { en: 'Public self-screening', sw: 'Kujipima kwa umma' },
        p: {
          en: 'Anyone can self-screen at /screen with no account — results stay on the device. An optional account backs up and syncs results across devices and enables re-screen reminders.',
          sw: 'Mtu yeyote anaweza kujipima kwenye /screen bila akaunti — matokeo hubaki kwenye kifaa. Akaunti ya hiari huhifadhi na kusawazisha matokeo katika vifaa na huwezesha vikumbusho vya kupima tena.',
        },
      },
    ],
  },
  {
    id: 'instruments',
    icon: '📐',
    title: { en: 'The instruments', sw: 'Vipimo' },
    summary: {
      en: 'The validated, non-laboratory tools behind the score.',
      sw: 'Vifaa vilivyothibitishwa visivyohitaji maabara nyuma ya alama.',
    },
    sections: [
      {
        bullets: [
          { en: 'Simplified Kenyan FINDRISC — type 2 diabetes risk (Mugume 2023), referral cut-off ≥7.', sw: 'FINDRISC ya Kenya iliyorahisishwa — hatari ya kisukari aina ya 2 (Mugume 2023), kiwango cha rufaa ≥7.' },
          { en: 'WHO/ISH non-laboratory CVD risk chart (AFR E) — 10-year cardiovascular risk, no blood test.', sw: 'Chati ya hatari ya moyo ya WHO/ISH isiyohitaji maabara (AFR E) — hatari ya miaka 10, bila kipimo cha damu.' },
          { en: 'ACC/AHA blood-pressure triage — when a BP device is available.', sw: 'Tathmini ya shinikizo la damu ya ACC/AHA — wakati kifaa cha shinikizo kipo.' },
        ],
      },
      {
        p: {
          en: 'These are imported, internationally-derived tools — a starting point, not a finished instrument. The platform generates the data needed to locally recalibrate them into a Siaya/Kenya community risk score. See the evidence on the Science page.',
          sw: 'Hivi ni vifaa vilivyoletwa, vilivyotengenezwa kimataifa — mwanzo, si kifaa kilichokamilika. Jukwaa huzalisha data inayohitajika kuvirekebisha kienyeji kuwa alama ya hatari ya jamii ya Siaya/Kenya. Ona ushahidi kwenye ukurasa wa Sayansi.',
        },
      },
    ],
  },
  {
    id: 'care-cascade',
    icon: '📈',
    title: { en: 'The care cascade', sw: 'Mtiririko wa huduma' },
    summary: {
      en: 'Screened → referred → in care → on treatment → controlled.',
      sw: 'Aliyechunguzwa → rufaa → anapata huduma → anatibiwa → amedhibitiwa.',
    },
    sections: [
      {
        p: {
          en: 'Following the WHO-HEARTS model, each person moves through a cascade: screened → referred → linked to care → on treatment → controlled. The platform makes drop-off visible — a CHP sees who was referred but has not reached the clinic, and who is on treatment but not yet controlled (blood pressure still ≥140/90).',
          sw: 'Kwa kufuata mfumo wa WHO-HEARTS, kila mtu hupita kwenye mtiririko: aliyechunguzwa → rufaa → ameunganishwa na huduma → anatibiwa → amedhibitiwa. Jukwaa hudhihirisha wanaokwama — CHP huona aliyepewa rufaa lakini hajafika kliniki, na anayetibiwa lakini bado hajadhibitiwa (shinikizo bado ≥140/90).',
        },
      },
      {
        p: {
          en: 'Blood-pressure control is derived from the measured BP (controlled = below 140/90, the WHO HEARTS threshold). Diabetes control and remission are recorded by a clinician/CHP — the dashboards never infer them.',
          sw: 'Udhibiti wa shinikizo hutokana na shinikizo lililopimwa (kudhibitiwa = chini ya 140/90, kiwango cha WHO HEARTS). Udhibiti wa kisukari na kupona hurekodiwa na mtaalamu/CHP — dashibodi hazidhani.',
        },
      },
    ],
  },
  {
    id: 'privacy',
    icon: '🔒',
    title: { en: 'Privacy & data governance', sw: 'Faragha na utawala wa data' },
    summary: {
      en: 'How identifiers are protected, and what leaves the device.',
      sw: 'Jinsi vitambulisho vinavyolindwa, na kinachotoka kifaani.',
    },
    sections: [
      {
        bullets: [
          { en: 'Names, phone numbers and national IDs are stored ONLY on the device and are never synced or exported.', sw: 'Majina, nambari za simu na vitambulisho vya taifa huhifadhiwa KIFAANI pekee na havisawazishwi wala kuhamishwa.' },
          { en: 'Cloud sync and exports carry a study ID only (pseudonymisation, not anonymisation).', sw: 'Usawazishaji wa wingu na mauzo hubeba kitambulisho cha utafiti pekee (jina bandia, si kutotambulika kabisa).' },
          { en: 'The public insights dashboard shows aggregate figures only, with small groups (under 10) suppressed.', sw: 'Dashibodi ya umma ya takwimu huonyesha idadi za jumla pekee, huku vikundi vidogo (chini ya 10) vikifichwa.' },
          { en: 'The AI coach receives de-identified clinical variables only — never name, phone, ID, date of birth or GPS.', sw: 'Kocha wa AI hupokea vigezo vya kitabibu visivyotambulika pekee — kamwe si jina, simu, kitambulisho, tarehe ya kuzaliwa au GPS.' },
        ],
      },
      {
        p: {
          en: 'The platform is built to the Kenya Data Protection Act 2019. Research use (recalibrating the score, a remission cohort) is a separate purpose requiring its own consent and ethics approval.',
          sw: 'Jukwaa limejengwa kulingana na Sheria ya Ulinzi wa Data ya Kenya 2019. Matumizi ya utafiti (kurekebisha alama, kundi la kupona) ni kusudi tofauti linalohitaji ridhaa yake na idhini ya maadili.',
        },
      },
    ],
  },
  {
    id: 'interoperability',
    icon: '🔗',
    title: { en: 'Interoperability', sw: 'Muunganisho' },
    summary: {
      en: 'FHIR R4 export and aggregate DHIS2/KHIS reporting.',
      sw: 'Mauzo ya FHIR R4 na ripoti za jumla za DHIS2/KHIS.',
    },
    sections: [
      {
        bullets: [
          { en: 'FHIR R4 — a downloadable bundle of Observations keyed on the study ID (no PII), for health-record/eCHIS integration.', sw: 'FHIR R4 — kifurushi cha kupakua cha Observations kinachotumia kitambulisho cha utafiti (bila PII), kwa muunganisho wa rekodi za afya/eCHIS.' },
          { en: 'DHIS2 / KHIS — an aggregate push of de-identified counts per ward per period (screened, high-risk, referred, linked, treated, controlled). No per-person data.', sw: 'DHIS2 / KHIS — utumaji wa jumla wa idadi zisizotambulika kwa kila wadi kwa kila kipindi (waliochunguzwa, hatari kubwa, rufaa, walioungana, wanaotibiwa, waliodhibitiwa). Hakuna data ya mtu binafsi.' },
        ],
      },
    ],
  },
  {
    id: 'reminders',
    icon: '🔔',
    title: { en: 'Reminders & SMS', sw: 'Vikumbusho na SMS' },
    summary: {
      en: 'Web Push and SMS recall — privacy-first.',
      sw: 'Web Push na SMS — faragha kwanza.',
    },
    sections: [
      {
        bullets: [
          { en: 'CHP-side SMS: a CHP can text a consenting member a reminder — the phone number never leaves the device (a stateless relay forwards it and stores nothing).', sw: 'SMS upande wa CHP: CHP anaweza kumtumia mwanajamii aliyekubali kikumbusho — nambari ya simu haitoki kifaani (kipeperushi kisicho hifadhi hutuma bila kuhifadhi).' },
          { en: 'Consumer SMS & Web Push: signed-in self-screen users get re-screen reminders; reply STOP (or ACHA) anytime to opt out.', sw: 'SMS ya watumiaji na Web Push: watumiaji walioingia hupata vikumbusho vya kupima tena; jibu ACHA wakati wowote kuacha.' },
        ],
      },
    ],
  },
  {
    id: 'deploy',
    icon: '⚙️',
    title: { en: 'Deploy & implement', sw: 'Sambaza na tekeleza' },
    summary: {
      en: 'For implementers: how to run and configure it.',
      sw: 'Kwa watekelezaji: jinsi ya kuiendesha na kuisanidi.',
    },
    sections: [
      {
        p: {
          en: 'The app is a static Progressive Web App that runs fully offline with no configuration. Optional cloud features each degrade gracefully — they switch on only when their environment variables are set, and otherwise the app simply hides them.',
          sw: 'Programu ni Programu ya Wavuti Inayoendelea (PWA) tuli inayofanya kazi bila intaneti kabisa bila usanidi. Vipengele vya hiari vya wingu hushuka kwa upole — huwashwa tu wakati vigezo vyao vya mazingira vimewekwa, vinginevyo programu huvificha.',
        },
      },
      {
        h: { en: 'Optional services (server env only)', sw: 'Huduma za hiari (mazingira ya seva pekee)' },
        bullets: [
          { en: 'Supabase — cloud sync, public accounts, and the live insights feed.', sw: 'Supabase — usawazishaji wa wingu, akaunti za umma, na takwimu halisi.' },
          { en: 'Anthropic API key — the AI guidance/coach enrichment layer.', sw: 'Ufunguo wa Anthropic API — safu ya uboreshaji ya mwongozo/kocha wa AI.' },
          { en: 'Africa’s Talking — SMS reminders. VAPID keys — Web Push.', sw: 'Africa’s Talking — vikumbusho vya SMS. Funguo za VAPID — Web Push.' },
          { en: 'DHIS2 credentials + mapping — aggregate reporting to KHIS.', sw: 'Kitambulisho cha DHIS2 + ramani — ripoti za jumla kwa KHIS.' },
        ],
      },
      {
        p: {
          en: 'Apply the SQL migrations in order, deploy the static build to any host (Vercel recommended for the serverless functions and cron jobs), and set the environment variables you need. See the README and .env.example in the repository.',
          sw: 'Tekeleza uhamishaji wa SQL kwa mpangilio, sambaza jengo tuli kwa mwenyeji yeyote (Vercel inapendekezwa kwa kazi za serverless na cron), na uweke vigezo vya mazingira unavyohitaji. Ona README na .env.example kwenye hazina.',
        },
      },
    ],
  },
  {
    id: 'open-source',
    icon: '💻',
    title: { en: 'Open source', sw: 'Msimbo wa wazi' },
    summary: {
      en: 'The code, the licence, and how to contribute.',
      sw: 'Msimbo, leseni, na jinsi ya kuchangia.',
    },
    sections: [
      {
        p: {
          en: 'Linda Afya is open source (MIT licence). The full codebase — the validated scoring engine, the offline store, the care cascade, and every interoperability and reminder feature — is on GitHub. Issues and contributions are welcome.',
          sw: 'Linda Afya ni msimbo wa wazi (leseni ya MIT). Msingi kamili wa msimbo — injini ya alama iliyothibitishwa, hifadhi ya nje ya mtandao, mtiririko wa huduma, na kila kipengele cha muunganisho na vikumbusho — uko GitHub. Maswali na michango vinakaribishwa.',
        },
      },
    ],
  },
]
