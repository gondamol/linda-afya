// Screen copy for the danger-sign check, referral note and public self-check.
// Kept beside dangerStrings.ts (rule labels). Screening, education and
// referral only: no diagnosis, no medicine names, no doses.

import type { Lang } from './strings'

type Bi = { en: string; sw: string }

export const DANGER_UI = {
  check_title: { en: 'Danger-sign check', sw: 'Uchunguzi wa dalili za hatari' },
  check_intro: {
    en: 'Tick every sign the person has now. Readings are optional: signs alone are enough to refer.',
    sw: 'Weka alama kwa kila dalili aliyo nayo sasa. Vipimo si lazima: dalili pekee zinatosha kumpeleka hospitali.',
  },
  self_title: { en: 'Check for danger signs', sw: 'Angalia dalili za hatari' },
  self_intro: {
    en: 'For adults with diabetes or high blood pressure, or anyone pregnant or who gave birth recently. Tick every sign you have now. This is a screening check, not a diagnosis.',
    sw: 'Kwa watu wazima wenye kisukari au shinikizo la damu, au mjamzito au aliyejifungua hivi karibuni. Weka alama kwa kila dalili uliyo nayo sasa. Huu ni uchunguzi, si utambuzi wa ugonjwa.',
  },
  self_private: {
    en: 'Nothing you enter here is saved or sent.',
    sw: 'Hakuna unachoandika hapa kinachohifadhiwa wala kutumwa.',
  },
  signs: { en: 'Signs now', sw: 'Dalili sasa' },
  readings: { en: 'Readings (optional)', sw: 'Vipimo (si lazima)' },
  pregnancy_q: { en: 'Pregnant or gave birth recently?', sw: 'Mjamzito au amejifungua hivi karibuni?' },
  sbp: { en: 'Top BP number (systolic)', sw: 'Namba ya juu ya BP (systolic)' },
  dbp: { en: 'Bottom BP number (diastolic)', sw: 'Namba ya chini ya BP (diastolic)' },
  glucose: { en: 'Blood sugar (finger-prick)', sw: 'Sukari ya damu (kidole)' },
  facility: { en: 'Referred to (facility)', sw: 'Amepelekwa (kituo)' },
  result: { en: 'Result', sw: 'Matokeo' },
  why: { en: 'Why', sw: 'Sababu' },
  save: { en: 'Save and make referral note', sw: 'Hifadhi na tengeneza barua ya rufaa' },
  saving: { en: 'Saving…', sw: 'Inahifadhi…' },
  call: { en: 'Call', sw: 'Piga' },
  note_title: { en: 'Referral note', sw: 'Barua ya rufaa' },
  print: { en: 'Print', sw: 'Chapisha' },
  share: { en: 'Copy text', sw: 'Nakili maandishi' },
  copied: { en: 'Copied', sw: 'Imenakiliwa' },
  polish: { en: 'Improve wording (online)', sw: 'Boresha maneno (mtandaoni)' },
  polish_llm: { en: 'Summary reworded and checked.', sw: 'Muhtasari umeboreshwa na kukaguliwa.' },
  polish_kept: {
    en: 'Kept the standard wording.',
    sw: 'Maneno ya kawaida yamebaki.',
  },
  outcome_q: { en: 'Did the person reach care?', sw: 'Je, mtu huyu alifika kituo cha afya?' },
  reached: { en: 'Reached care', sw: 'Alifika' },
  not_reached: { en: 'Did not reach care', sw: 'Hakufika' },
  outcome_saved: { en: 'Outcome saved', sw: 'Matokeo yamehifadhiwa' },
  worklist: { en: 'Danger-sign referrals to confirm', sw: 'Rufaa za dalili za hatari za kuthibitisha' },
  start_check: { en: 'Check danger signs', sw: 'Chunguza dalili za hatari' },
  history: { en: 'Danger-sign checks', sw: 'Uchunguzi wa dalili za hatari' },
  not_found: { en: 'Not found', sw: 'Haikupatikana' },
  self_cta: {
    en: 'Have a danger sign now? Check here',
    sw: 'Una dalili ya hatari sasa? Angalia hapa',
  },
} satisfies Record<string, Bi>

export type DangerUiKey = keyof typeof DANGER_UI

export const du = (key: DangerUiKey, lang: Lang): string => DANGER_UI[key][lang]
