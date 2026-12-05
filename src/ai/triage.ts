// Deterministic emergency triage for the AI navigator.
//
// Safety must not depend on the LLM remembering to say "EMERGENCY". This runs
// on the server BEFORE any model call and on the client when offline, using
// the same bilingual red-flag patterns as the coach (detectEmergency) and the
// same BP crisis threshold as the screening engine (triageBp). The model's own
// wording can still escalate, but can never downgrade, this result.

import { triageBp } from '../scoring/htn.js'
import { detectEmergency } from './coach.js'

export type TriageStatus = 'routine' | 'emergency'
export type TriageReason = 'symptom_red_flag' | 'danger_sign' | 'bp_crisis'

export interface TriageInput {
  message?: string
  bpSystolic?: number
  bpDiastolic?: number
}

export interface TriageResult {
  status: TriageStatus
  reasons: TriageReason[]
}

/** Adult danger signs from the referral rules (src/scoring/dangerSigns.ts),
 *  as free-text patterns in English and Swahili. Broad on purpose: a false
 *  alarm costs an advisory line, a miss could cost a life. */
const DANGER_SIGN_PATTERNS: RegExp[] = [
  // Fits / convulsions.
  /\bconvuls|\bseizure|\bhaving (a )?fits?\b|\bfitting\b/i,
  /degedege|kifafa/i,
  // Possible low blood sugar.
  /hypoglyc|cold sweat|(sugar|glucose).{0,20}(very low|too low|dropp|crash)/i,
  /\bconfus(ed|ion)\b|disoriented/i,
  /(shak|trembl)\w*.{0,30}sweat|sweat\w*.{0,30}(shak|trembl)/i,
  /jasho baridi|sukari (imeshuka|iko chini sana|imepungua sana)|amechanganyikiwa|nimechanganyikiwa/i,
  // Possible very high blood sugar.
  /(sugar|glucose).{0,20}(very high|too high)|(glucometer|meter|machine).{0,15}\b(says|shows|reads?) hi\b|\bvomit/i,
  /deep.{0,10}breath|(fast|rapid) breathing|breathing (fast|rapidly)/i,
  /sukari (iko juu sana|imepanda sana)|kutapika|anatapika|natapika|kupumua (haraka|kwa kina)/i,
  // Diabetic foot.
  /(foot|feet|toe|heel).{0,25}(ulcer|wound|sore|black|blue|pus|not heal|infect)/i,
  /(ulcer|wound|sore|pus|gangrene).{0,25}(foot|feet|toe|heel)/i,
  /kidonda.{0,20}mguu|mguu.{0,25}(kidonda|usaha|mweusi|haupon)|kidole.{0,15}(cheusi|kimeoza)/i,
  // Pregnancy or after delivery with warning signs.
  /(pregnan|delivered|gave birth|given birth|after birth).{0,60}(headache|blurr|vision|swell|upper (belly|abdom|stomach))/i,
  /(headache|blurr|vision|swell|upper (belly|abdom|stomach)).{0,60}(pregnan|delivered|gave birth|given birth)/i,
  /(mjamzito|ujauzito|amejifungua|nimejifungua).{0,60}(kichwa|kuona|vimba|tumbo)/i,
  /(kichwa|kuona|vimba|tumbo).{0,60}(mjamzito|ujauzito|amejifungua|nimejifungua)/i,
  // Sudden vision loss.
  /sudden.{0,15}(loss of (vision|sight)|blind|can'?t see)|lost (my |his |her )?(sight|vision)/i,
  // "(ku|ni|ame|nime|a|ali)poteza uwezo wa kuona": any person or tense of "lose sight".
  /(ku|ni|me|a|li|nime|ame|ali|nili)?poteza uwezo wa kuona|sioni ghafla|haoni ghafla/i,
]

/** True if a message describes an adult danger sign (EN or SW). */
export function detectDangerSign(text: string): boolean {
  return DANGER_SIGN_PATTERNS.some((re) => re.test(text))
}

const isReading = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0

export function navigatorTriage({ message, bpSystolic, bpDiastolic }: TriageInput): TriageResult {
  const reasons: TriageReason[] = []
  if (message && detectEmergency(message)) reasons.push('symptom_red_flag')
  if (message && detectDangerSign(message)) reasons.push('danger_sign')
  if (isReading(bpSystolic) || isReading(bpDiastolic)) {
    const sbp = isReading(bpSystolic) ? bpSystolic : 0
    const dbp = isReading(bpDiastolic) ? bpDiastolic : 0
    if (triageBp(sbp, dbp).isCrisis) reasons.push('bp_crisis')
  }
  return { status: reasons.length ? 'emergency' : 'routine', reasons }
}

/** Words a model uses when it escalates. */
const MODEL_ESCALATION = /EMERGENCY|HOSPITAL IMMEDIATELY|AMBULANCE|HARAKA HOSPITALINI|DHARURA/i

/** Final status after the model answers. The deterministic triage is the
 *  floor: the model's text may raise routine to emergency, never the reverse. */
export function finalTriageStatus(triage: TriageResult, modelText: string): TriageStatus {
  if (triage.status === 'emergency') return 'emergency'
  return MODEL_ESCALATION.test(modelText) ? 'emergency' : 'routine'
}

/** Fixed, clinician-reviewable advisory shown ahead of any generated text. */
export function emergencyAdvisory(lang: 'en' | 'sw'): string {
  return lang === 'sw'
    ? '**TAHADHARI YA DHARURA:** Dalili au vipimo ulivyotaja vinaweza kuwa hatari. Nenda kituo cha afya au hospitali iliyo karibu SASA, au piga simu ya dharura (999 / 112). Usisubiri.'
    : '**EMERGENCY ADVISORY:** The symptoms or readings you describe may be dangerous. Go to the nearest health facility or hospital NOW, or call emergency services (999 / 112). Do not wait.'
}
