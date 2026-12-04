// Bilingual labels for the danger-sign rules, keyed by the rule codes so the
// compiler guarantees every sign, reason and level has both languages. Used by
// the CHP screen, the public self-check and the referral note (which is built
// outside React, so it can't use the I18n context).
//
// Copy rule: screening, education and referral only. No diagnosis, no
// medicine names, no doses.

import type { Lang } from './strings'
import type {
  DangerReason,
  DangerSignGroup,
  DangerSignId,
  PregnancyStatus,
  ReferralLevel,
} from '../scoring/dangerSignTypes'

type Bi = { en: string; sw: string }

export const SIGN_LABELS: Record<DangerSignId, Bi> = {
  confusion: { en: 'Confused or behaving strangely', sw: 'Amechanganyikiwa au ana tabia isiyo ya kawaida' },
  sweating: { en: 'Sweating heavily (cold sweat)', sw: 'Anatokwa jasho jingi (jasho baridi)' },
  shaking: { en: 'Shaking or trembling', sw: 'Anatetemeka' },
  fainting: { en: 'Fainted or hard to wake', sw: 'Amezimia au ni vigumu kumwamsha' },
  vomiting: { en: 'Vomiting', sw: 'Anatapika' },
  extreme_thirst: { en: 'Extreme thirst, passing a lot of urine', sw: 'Kiu kali sana, anakojoa mara nyingi' },
  deep_fast_breathing: { en: 'Deep or fast breathing', sw: 'Anapumua kwa kina au kwa haraka' },
  drowsiness: { en: 'Very drowsy or sleepy', sw: 'Ana usingizi mzito au amelegea sana' },
  foot_ulcer: { en: 'Open sore (ulcer) on the foot', sw: 'Kidonda wazi mguuni' },
  foot_wound_not_healing: { en: 'Foot wound that is not healing', sw: 'Jeraha la mguu lisilopona' },
  foot_infection: { en: 'Foot red, hot, swollen or with pus', sw: 'Mguu mwekundu, wa moto, umevimba au una usaha' },
  foot_black_blue_cold: { en: 'Toe or foot black, blue or cold', sw: 'Kidole au mguu mweusi, wa bluu au baridi' },
  severe_headache: { en: 'Severe headache', sw: 'Maumivu makali ya kichwa' },
  blurred_vision: { en: 'Blurred vision or seeing spots', sw: 'Kuona ukungu au madoa' },
  upper_abdominal_pain: { en: 'Pain in the upper belly', sw: 'Maumivu sehemu ya juu ya tumbo' },
  face_hand_swelling: { en: 'Swelling of the face or hands', sw: 'Kuvimba uso au mikono' },
  convulsions: { en: 'Fits or convulsions', sw: 'Degedege au kifafa' },
  sudden_vision_loss: { en: 'Sudden loss of vision', sw: 'Kupoteza uwezo wa kuona ghafla' },
  one_sided_weakness: { en: 'Sudden weakness or numbness on one side', sw: 'Udhaifu au ganzi ya ghafla upande mmoja' },
  slurred_speech: { en: 'Slurred speech or face drooping', sw: 'Kuongea kwa shida au uso kulegea' },
  chest_pain: { en: 'Chest pain or tightness', sw: 'Maumivu au kubanwa kifuani' },
  breathless_at_rest: { en: 'Short of breath while resting', sw: 'Kukosa pumzi hata akiwa amepumzika' },
}

export const GROUP_LABELS: Record<DangerSignGroup, Bi> = {
  hypo: { en: 'Possible low blood sugar', sw: 'Huenda sukari iko chini sana' },
  hyper: { en: 'Possible very high blood sugar', sw: 'Huenda sukari iko juu sana' },
  foot: { en: 'Foot problems', sw: 'Matatizo ya mguu' },
  pregnancy: { en: 'Pregnant or recently delivered', sw: 'Mjamzito au amejifungua hivi karibuni' },
  targetOrgan: { en: 'Heart, brain and eyes', sw: 'Moyo, ubongo na macho' },
}

export const REASON_LABELS: Record<DangerReason, Bi> = {
  hypo_symptoms: { en: 'Signs of low blood sugar', sw: 'Dalili za sukari kushuka sana' },
  hypo_reading: { en: 'Blood sugar reading is low', sw: 'Kipimo cha sukari kiko chini' },
  hyper_symptoms: { en: 'Signs of very high blood sugar', sw: 'Dalili za sukari kupanda sana' },
  hyper_reading_with_symptoms: {
    en: 'Very high blood sugar reading with danger signs',
    sw: 'Kipimo cha sukari kiko juu sana pamoja na dalili za hatari',
  },
  hyper_reading: { en: 'Blood sugar reading is very high', sw: 'Kipimo cha sukari kiko juu sana' },
  diabetic_foot: { en: 'Foot sore, infection or poor blood flow', sw: 'Kidonda, maambukizi au damu kutofika vizuri mguuni' },
  preeclampsia_signs: {
    en: 'Warning signs in pregnancy or after delivery',
    sw: 'Dalili za hatari wakati wa ujauzito au baada ya kujifungua',
  },
  preeclampsia_severe_bp: {
    en: 'Severely raised blood pressure in pregnancy or after delivery',
    sw: 'Shinikizo la damu juu sana wakati wa ujauzito au baada ya kujifungua',
  },
  pregnancy_raised_bp: {
    en: 'Raised blood pressure in pregnancy or after delivery',
    sw: 'Shinikizo la damu juu wakati wa ujauzito au baada ya kujifungua',
  },
  convulsions: { en: 'Fits or convulsions', sw: 'Degedege au kifafa' },
  target_organ_sign: {
    en: 'Warning sign from the heart, brain or eyes',
    sw: 'Dalili ya hatari kutoka moyo, ubongo au macho',
  },
  bp_crisis: { en: 'Blood pressure is dangerously high', sw: 'Shinikizo la damu liko juu kwa hatari' },
  bp_very_high: { en: 'Blood pressure is very high', sw: 'Shinikizo la damu liko juu sana' },
  glucose_out_of_range: {
    en: 'Blood sugar value cannot be right; check the unit and measure again',
    sw: 'Kipimo cha sukari hakiwezekani; hakikisha kipimo (unit) na pima tena',
  },
  bp_out_of_range: {
    en: 'Blood pressure value cannot be right; measure again',
    sw: 'Kipimo cha shinikizo hakiwezekani; pima tena',
  },
}

export const LEVEL_LABELS: Record<ReferralLevel, { title: Bi; action: Bi }> = {
  URGENT_REFERRAL: {
    title: { en: 'Refer urgently, now', sw: 'Mpeleke hospitali haraka, sasa hivi' },
    action: {
      en: 'Take the person to the nearest health facility now. If they cannot travel safely, call 999 or 112.',
      sw: 'Mpeleke mtu huyu kituo cha afya kilicho karibu sasa hivi. Kama hawezi kusafiri salama, piga 999 au 112.',
    },
  },
  REFER_24H: {
    title: { en: 'Refer within 24 hours', sw: 'Mpeleke kituo cha afya ndani ya saa 24' },
    action: {
      en: 'The person should be seen at a health facility within 24 hours. Go sooner, or call 999 / 112, if any danger sign appears.',
      sw: 'Mtu huyu aonwe kituo cha afya ndani ya saa 24. Nenda mapema zaidi, au piga 999 / 112, dalili yoyote ya hatari ikitokea.',
    },
  },
  HOME_FOLLOW_UP: {
    title: { en: 'No danger signs found: follow up', sw: 'Hakuna dalili za hatari: endelea kufuatilia' },
    action: {
      en: 'No danger sign was reported. Continue routine follow-up and check again if anything changes.',
      sw: 'Hakuna dalili ya hatari iliyoripotiwa. Endelea na ufuatiliaji wa kawaida na pima tena kitu kikibadilika.',
    },
  },
}

export const PREGNANCY_LABELS: Record<PregnancyStatus, Bi> = {
  pregnant: { en: 'Pregnant', sw: 'Mjamzito' },
  // TODO(clinical-review): no number on purpose. Sources give different
  // postpartum windows (KE-OB-2026 p.17: up to 12 weeks; KE-CVD-2018
  // pp.189–190: 4–6 weeks; WHO-MCPC-2017: within 48 h of birth).
  postpartum: { en: 'Gave birth recently', sw: 'Amejifungua hivi karibuni' },
  not_pregnant: { en: 'Not pregnant', sw: 'Si mjamzito' },
  unknown: { en: "Don't know", sw: 'Sijui' },
  not_applicable: { en: 'Not applicable', sw: 'Haihusiki' },
}

export function label(bi: Bi, lang: Lang): string {
  return bi[lang]
}
