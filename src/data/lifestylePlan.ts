// The default 30-day lifestyle plan, in English and Kiswahili. Health
// education only: everyday food, activity, sleep and salt habits. No
// medicines, no fasting, no promised results. Used by the page (so it works
// offline) and by /api/gemini/lifestyle-plan as its no-key fallback.

import type { Lang } from '../i18n/strings.js'

export interface PlanWeek {
  week: number
  focus: string
  milestone: string
  dailyChecklist: string[]
}

export interface Plan {
  planTitle: string
  targetConditions: string[]
  weeks: PlanWeek[]
}

type Bi = { en: string; sw: string }

const WEEKS: { focus: Bi; milestone: Bi; tasks: Bi[] }[] = [
  {
    focus: { en: 'Staple shift', sw: 'Badilisha vyakula vikuu' },
    milestone: {
      en: 'Cut down on sugary drinks and sweets, and swap some white ugali or rice for whole grains (millet, sorghum, brown rice).',
      sw: 'Punguza vinywaji vyenye sukari na peremende, na badilisha baadhi ya ugali mweupe au wali kwa nafaka nzima (wimbi, mtama, wali wa kahawia).',
    },
    tasks: [
      { en: 'Drink water instead of sugary drinks', sw: 'Kunywa maji badala ya vinywaji vyenye sukari' },
      { en: 'Walk for 20 minutes after a meal', sw: 'Tembea kwa dakika 20 baada ya mlo' },
      { en: 'Keep salt under 1 level teaspoon a day', sw: 'Tumia chumvi chini ya kijiko kidogo kimoja kwa siku' },
      { en: 'Eat a vegetable with lunch and supper', sw: 'Kula mboga na chakula cha mchana na cha jioni' },
    ],
  },
  {
    focus: { en: 'Less salt, more greens', sw: 'Chumvi kidogo, mboga zaidi' },
    milestone: {
      en: 'Fill half the plate with greens (sukuma, managu, spinach) and cut down on processed meats and stock cubes.',
      sw: 'Jaza nusu ya sahani kwa mboga za majani (sukuma, managu, spinachi) na punguza nyama zilizosindikwa na viungo vya supu.',
    },
    tasks: [
      { en: 'Season with garlic, ginger or dhania instead of salt', sw: 'Tumia kitunguu saumu, tangawizi au dhania badala ya chumvi' },
      { en: 'Walk briskly for 30 minutes', sw: 'Tembea kwa kasi kwa dakika 30' },
      { en: 'Note your blood pressure if you have a reading', sw: 'Andika kipimo chako cha shinikizo la damu kama unacho' },
      { en: 'Aim for 7 or more hours of sleep', sw: 'Lenga kulala saa 7 au zaidi' },
    ],
  },
  {
    focus: { en: 'Steady routine', sw: 'Ratiba thabiti' },
    milestone: {
      en: 'Keep regular meal times, avoid late-night snacking and add simple strength movements.',
      sw: 'Kula kwa nyakati za kawaida, epuka kula usiku sana na ongeza mazoezi rahisi ya nguvu.',
    },
    tasks: [
      { en: 'Eat at regular times', sw: 'Kula kwa nyakati za kawaida' },
      { en: 'Walk briskly or climb stairs for 30 minutes', sw: 'Tembea kwa kasi au panda ngazi kwa dakika 30' },
      { en: 'Measure your waist once this week', sw: 'Pima kiuno chako mara moja wiki hii' },
      { en: 'Write down what you ate today', sw: 'Andika ulichokula leo' },
    ],
  },
  {
    focus: { en: 'Check in and keep going', sw: 'Pima tena na endelea' },
    milestone: {
      en: 'Get re-screened by your Community Health Promoter or at a clinic, and choose the habits to keep.',
      sw: 'Pimwa tena na Mhudumu wa Afya ya Jamii au kliniki, na chagua tabia za kuendelea nazo.',
    },
    tasks: [
      { en: 'Book a re-screening', sw: 'Panga kupimwa tena' },
      { en: 'Look back at your readings', sw: 'Angalia vipimo vyako vya awali' },
      { en: 'Celebrate your 30 days', sw: 'Sherehekea siku zako 30' },
      { en: 'Set a 90-day habit goal', sw: 'Weka lengo la tabia la siku 90' },
    ],
  },
]

export function defaultPlan(lang: Lang): Plan {
  return {
    planTitle: lang === 'sw' ? 'Mpango wa Siku 30 wa Mtindo wa Maisha' : '30-Day Lifestyle Plan',
    targetConditions:
      lang === 'sw'
        ? ['Hatari ya kisukari aina ya 2', 'Hatari ya shinikizo la damu', 'Ukubwa wa kiuno']
        : ['Type 2 diabetes risk', 'High blood pressure risk', 'Waist size'],
    weeks: WEEKS.map((w, i) => ({
      week: i + 1,
      focus: w.focus[lang],
      milestone: w.milestone[lang],
      dailyChecklist: w.tasks.map((t) => t[lang]),
    })),
  }
}
