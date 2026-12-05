// Education content for the Learn hub — bilingual (English + Swahili),
// evidence-based, and written for Community Health Promoters and the
// communities they serve. Kept as data so it can be translated, extended,
// and (later) paired with animated/audio local-language resources.

import { LIFESTYLE_TOPICS } from './lifestyleTopics'

export interface Bilingual {
  en: string
  sw: string
}

export interface Section {
  h?: Bilingual
  p?: Bilingual
  bullets?: Bilingual[]
}

export interface LearnTopic {
  id: string
  icon: string
  accent: string // tailwind bg class for the card header; must take white text
  title: Bilingual
  summary: Bilingual
  sections: Section[]
  source?: string
  /** 'pending' until a clinician and a native Kiswahili speaker have reviewed it. */
  reviewStatus?: 'pending' | 'reviewed'
}

const CORE_TOPICS: LearnTopic[] = [
  {
    id: 'ncd-basics',
    icon: '🫀',
    accent: 'bg-risk-urgent',
    title: { en: 'What are NCDs?', sw: 'Magonjwa sugu ni nini?' },
    summary: {
      en: 'Diabetes and high blood pressure — why they matter.',
      sw: 'Kisukari na shinikizo la damu — kwa nini ni muhimu.',
    },
    sections: [
      {
        p: {
          en: 'Non-communicable diseases (NCDs) are long-term conditions that are not spread person-to-person. Type 2 diabetes and high blood pressure (hypertension) are the most common in Kenya, and they are rising fast.',
          sw: 'Magonjwa sugu (NCDs) ni hali za muda mrefu zisizoambukizwa kati ya watu. Kisukari aina ya 2 na shinikizo la damu ndio yaliyoenea zaidi Kenya, na yanaongezeka kwa kasi.',
        },
      },
      {
        h: { en: 'Why they are dangerous', sw: 'Kwa nini ni hatari' },
        p: {
          en: 'They often have no symptoms for years, so many people are diagnosed only after a heart attack, stroke, kidney failure, or amputation. Early detection and lifestyle change can prevent this.',
          sw: 'Mara nyingi hayana dalili kwa miaka mingi, hivyo watu wengi hugundulika baada ya shambulio la moyo, kiharusi, kushindwa kwa figo, au kukatwa kiungo. Kugundua mapema na kubadilisha mtindo wa maisha kunaweza kuzuia haya.',
        },
      },
      {
        h: { en: 'The good news', sw: 'Habari njema' },
        bullets: [
          { en: 'Most cases are preventable.', sw: 'Visa vingi vinaweza kuzuilika.' },
          { en: 'Healthy habits lower the risk of getting type 2 diabetes.', sw: 'Tabia bora hupunguza hatari ya kupata kisukari cha aina ya 2.' },
          { en: 'High blood pressure can be controlled with treatment and lifestyle.', sw: 'Shinikizo la damu linaweza kudhibitiwa kwa matibabu na mtindo wa maisha.' },
        ],
      },
    ],
    source: 'WHO fact sheet: Noncommunicable diseases; Kenya STEPwise survey 2015.',
  },
  {
    id: 'findrisc',
    icon: '🩸',
    accent: 'bg-primary',
    title: { en: 'Diabetes risk score', sw: 'Alama ya hatari ya kisukari' },
    summary: {
      en: 'How the FINDRISC score works, and what it means.',
      sw: 'Jinsi alama ya FINDRISC inavyofanya kazi, na maana yake.',
    },
    sections: [
      {
        p: {
          en: 'The FINDRISC tool estimates the chance of developing type 2 diabetes in the next 10 years. This app uses a shortened version with 5 items: age, BMI, waist size, blood-pressure medication, and history of high blood sugar. This version has not yet been validated in Kenya.',
          sw: 'Kifaa cha FINDRISC hukadiria uwezekano wa kupata kisukari aina ya 2 katika miaka 10 ijayo. Programu hii hutumia toleo fupi lenye vitu 5: umri, BMI, mzunguko wa kiuno, dawa ya shinikizo la damu, na historia ya sukari nyingi. Toleo hili bado halijathibitishwa nchini Kenya.',
        },
      },
      {
        h: { en: 'What the score means', sw: 'Maana ya alama' },
        bullets: [
          { en: 'Under 7: low risk.', sw: 'Chini ya 7: hatari ndogo.' },
          { en: '7 or more: refer for a blood-sugar test.', sw: '7 au zaidi: peleka kupima sukari ya damu.' },
          { en: 'The higher the score (up to 18), the higher the risk.', sw: 'Alama ikiwa juu zaidi (hadi 18), hatari ni kubwa zaidi.' },
        ],
      },
      {
        h: { en: 'Why these 5 items', sw: 'Kwa nini vitu hivi 5' },
        p: {
          en: 'The Kenyan study found these five were the items that actually predicted undiagnosed diabetes in our population, so the tool drops items that did not add value locally.',
          sw: 'Utafiti wa Kenya uligundua hivi vitano ndivyo vilivyotabiri kisukari kisichogunduliwa katika jamii yetu, hivyo kifaa kimeondoa vitu visivyosaidia hapa.',
        },
      },
    ],
    source: 'Mugume et al. 2023, PLoS One — simplified Kenyan FINDRISC (Sn 68%, Sp 84%).',
  },
  {
    id: 'cvd-chart',
    icon: '❤️',
    accent: 'bg-risk-urgent',
    title: { en: 'Heart & stroke risk', sw: 'Hatari ya moyo na kiharusi' },
    summary: {
      en: 'The WHO chart that estimates 10-year heart risk.',
      sw: 'Chati ya WHO inayokadiria hatari ya moyo ya miaka 10.',
    },
    sections: [
      {
        p: {
          en: 'The WHO/ISH chart estimates the chance of a heart attack or stroke in the next 10 years. This app uses the version for our region (AFR E, which includes Kenya) that does not need a cholesterol blood test — so CHPs can use it in the community.',
          sw: 'Chati ya WHO/ISH hukadiria uwezekano wa shambulio la moyo au kiharusi katika miaka 10 ijayo. Programu hii hutumia toleo la eneo letu (AFR E, linalojumuisha Kenya) lisilohitaji kipimo cha lehemu — hivyo CHP wanaweza kuitumia kijijini.',
        },
      },
      {
        h: { en: 'What it uses', sw: 'Inatumia nini' },
        bullets: [
          { en: 'Age and sex.', sw: 'Umri na jinsia.' },
          { en: 'Whether the person smokes.', sw: 'Kama mtu anavuta sigara.' },
          { en: 'Whether they have diabetes.', sw: 'Kama ana kisukari.' },
          { en: 'Systolic blood pressure (the top number).', sw: 'Shinikizo la damu la juu (nambari ya juu).' },
        ],
      },
      {
        h: { en: 'The colours', sw: 'Rangi' },
        p: {
          en: 'Green is under 10% risk, yellow 10–20%, orange 20–30%, red 30–40%. The higher the colour, the sooner the person should be seen at a facility.',
          sw: 'Kijani ni chini ya 10%, njano 10–20%, machungwa 20–30%, nyekundu 30–40%. Rangi ikiwa juu zaidi, mtu aonwe kituoni haraka zaidi.',
        },
      },
    ],
    source: 'WHO/ISH risk prediction charts, sub-region AFR E (no-cholesterol chart).',
  },
  {
    id: 'numbers',
    icon: '📏',
    accent: 'bg-primary-hover',
    title: { en: 'Know your numbers', sw: 'Jua namba zako' },
    summary: {
      en: 'BMI, waist size and blood pressure explained.',
      sw: 'BMI, mzunguko wa kiuno na shinikizo la damu.',
    },
    sections: [
      {
        h: { en: 'BMI (weight for height)', sw: 'BMI (uzito kwa urefu)' },
        p: {
          en: 'BMI = weight (kg) ÷ height (m) ÷ height (m). Under 25 is healthy, 25–30 is overweight, over 30 is obese. The app calculates it for you.',
          sw: 'BMI = uzito (kg) ÷ urefu (m) ÷ urefu (m). Chini ya 25 ni afya, 25–30 ni uzito kupita kiasi, zaidi ya 30 ni unene. Programu huihesabu kwa ajili yako.',
        },
      },
      {
        h: { en: 'Waist size', sw: 'Mzunguko wa kiuno' },
        p: {
          en: 'Fat around the waist raises risk most. Measure at the level of the navel. Higher risk: men over 94 cm, women over 80 cm.',
          sw: 'Mafuta kiunoni huongeza hatari zaidi. Pima kwenye kitovu. Hatari zaidi: wanaume zaidi ya cm 94, wanawake zaidi ya cm 80.',
        },
      },
      {
        h: { en: 'Blood pressure', sw: 'Shinikizo la damu' },
        bullets: [
          { en: 'Normal: under 120/80.', sw: 'Kawaida: chini ya 120/80.' },
          { en: 'High (hypertension): 140/90 or more — refer.', sw: 'Juu (shinikizo): 140/90 au zaidi — peleka.' },
          { en: 'Very high (over 180/120): emergency, refer today.', sw: 'Juu sana (zaidi ya 180/120): dharura, peleka leo.' },
        ],
      },
    ],
    source: 'WHO (BMI and waist cut-offs); BP bands as used by the app screening rules.',
  },
  {
    id: 'prevent',
    icon: '🥗',
    accent: 'bg-risk-low',
    title: { en: 'Prevent & control', sw: 'Zuia na dhibiti' },
    summary: {
      en: 'The everyday habits that lower risk most.',
      sw: 'Tabia za kila siku zinazopunguza hatari zaidi.',
    },
    sections: [
      {
        bullets: [
          { en: 'Eat more vegetables, fruit and whole grains; less sugar and fried food.', sw: 'Kula mboga, matunda na nafaka nzima zaidi; sukari na vyakula vya kukaanga kidogo.' },
          { en: 'Cut down on salt to protect blood pressure.', sw: 'Punguza chumvi kulinda shinikizo la damu.' },
          { en: 'Be active about 30 minutes on most days (walking counts).', sw: 'Fanya mazoezi dakika 30 siku nyingi (kutembea kunahesabika).' },
          { en: 'Stop tobacco — the single biggest step for the heart.', sw: 'Acha tumbaku — hatua kubwa zaidi kwa moyo.' },
          { en: 'Limit alcohol.', sw: 'Punguza pombe.' },
          { en: 'Losing 5–10% of body weight greatly lowers diabetes risk.', sw: 'Kupunguza 5–10% ya uzito hupunguza sana hatari ya kisukari.' },
        ],
      },
      {
        h: { en: 'Small changes add up', sw: 'Mabadiliko madogo huongezeka' },
        p: {
          en: 'For people caught early, lasting weight loss and activity can improve blood sugar and bring blood pressure down. Encourage small, steady changes, and refer anyone on medicine to a health worker before big changes.',
          sw: 'Kwa waliogunduliwa mapema, kupunguza uzito kwa kudumu na mazoezi kunaweza kuboresha sukari ya damu na kushusha shinikizo la damu. Himiza mabadiliko madogo ya kudumu, na mpeleke anayetumia dawa kwa mhudumu wa afya kabla ya mabadiliko makubwa.',
        },
      },
    ],
    source: 'WHO fact sheets: Healthy diet, Physical activity, Tobacco, Alcohol.',
  },
  {
    id: 'communicate',
    icon: '🗣️',
    accent: 'bg-secondary',
    title: { en: 'Talking with families', sw: 'Kuzungumza na familia' },
    summary: {
      en: 'How to share a result with care and clarity.',
      sw: 'Jinsi ya kushiriki matokeo kwa upole na uwazi.',
    },
    sections: [
      {
        h: { en: 'Privacy first', sw: 'Faragha kwanza' },
        bullets: [
          { en: 'Ask permission before sharing a result, and keep it private.', sw: 'Omba ruhusa kabla ya kushiriki matokeo, na uyaweke siri.' },
          { en: 'Talk somewhere others cannot overhear.', sw: 'Zungumza mahali ambapo wengine hawawezi kusikia.' },
        ],
      },
      {
        h: { en: 'Explain simply', sw: 'Eleza kwa urahisi' },
        bullets: [
          { en: 'Explain the colour simply: green is good; orange or red means see a clinician.', sw: 'Eleza rangi kwa urahisi: kijani ni vizuri; machungwa au nyekundu maana yake muone daktari.' },
          { en: 'A screening result is not a diagnosis: the clinic confirms it.', sw: 'Matokeo ya uchunguzi si utambuzi: kliniki huthibitisha.' },
        ],
      },
      {
        h: { en: 'Agree the next step', sw: 'Kubaliana hatua inayofuata' },
        bullets: [
          { en: 'Give one or two clear next steps, not a long list.', sw: 'Toa hatua moja au mbili wazi, si orodha ndefu.' },
          { en: 'Be encouraging: small changes work and people can improve.', sw: 'Kuwa wa kutia moyo: mabadiliko madogo hufanya kazi na watu wanaweza kuboreka.' },
          { en: 'For high risk or very high BP, help them plan the referral today.', sw: 'Kwa hatari kubwa au shinikizo juu sana, wasaidie kupanga rufaa leo.' },
        ],
      },
    ],
    source: 'Linda Afya CHP practice guidance.',
  },
]

/** All lessons: the core screening topics, then everyday habits. */
export const LEARN_TOPICS: LearnTopic[] = [...CORE_TOPICS, ...LIFESTYLE_TOPICS]

export function getTopic(id: string): LearnTopic | undefined {
  return LEARN_TOPICS.find((t) => t.id === id)
}
