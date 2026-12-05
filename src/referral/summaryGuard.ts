// Checks for the optional LLM rewording of a referral-note summary. Used on
// the server (before returning text) and again on the client (before showing
// it). If any check fails, the caller keeps the deterministic template.
//
// The model may reword and may sound MORE urgent. It may not: name a medicine
// or dose, soften or cancel the referral, give a later time than the rules,
// invent a reading, or answer in the wrong language.

import { looksLikeLanguage, mentionsMedicineOrDose, softensReferral } from '../ai/outputGuards.js'
import {
  ALL_DANGER_SIGNS,
  type DangerReason,
  type DangerSignId,
  type PregnancyStatus,
  type ReferralLevel,
} from '../scoring/dangerSignTypes.js'
import type { SummaryRequest } from './note.js'

const LEVELS: readonly ReferralLevel[] = ['URGENT_REFERRAL', 'REFER_24H', 'HOME_FOLLOW_UP']
const PREGNANCY: readonly PregnancyStatus[] = ['pregnant', 'postpartum', 'not_pregnant', 'unknown', 'not_applicable']
const REASONS: readonly DangerReason[] = [
  'hypo_symptoms',
  'hypo_reading',
  'hyper_symptoms',
  'hyper_reading_with_symptoms',
  'hyper_reading',
  'diabetic_foot',
  'preeclampsia_signs',
  'preeclampsia_severe_bp',
  'pregnancy_raised_bp',
  'convulsions',
  'target_organ_sign',
  'bp_crisis',
  'bp_very_high',
  'glucose_out_of_range',
  'bp_out_of_range',
]

export const MAX_SUMMARY_CHARS = 600
const MAX_TEMPLATE_CHARS = 1200

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** Rebuild a SummaryRequest from untrusted input, keeping only whitelisted
 *  fields with valid values. Anything else (ids, names, notes) is dropped.
 *  Returns null if the request is unusable. */
export function sanitizeSummaryRequest(v: unknown): SummaryRequest | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null
  const o = v as Record<string, unknown>
  if (!LEVELS.includes(o.level as ReferralLevel)) return null
  if (typeof o.template !== 'string' || !o.template.trim()) return null
  const arr = <T extends string>(x: unknown, allowed: readonly T[]): T[] =>
    Array.isArray(x) ? (x.filter((s) => allowed.includes(s as T)) as T[]) : []
  return {
    lang: o.lang === 'sw' ? 'sw' : 'en',
    level: o.level as ReferralLevel,
    reasons: arr<DangerReason>(o.reasons, REASONS),
    signs: arr<DangerSignId>(o.signs, ALL_DANGER_SIGNS),
    sbp: num(o.sbp),
    dbp: num(o.dbp),
    glucoseMmol: num(o.glucoseMmol),
    pregnancyStatus: PREGNANCY.includes(o.pregnancyStatus as PregnancyStatus)
      ? (o.pregnancyStatus as PregnancyStatus)
      : 'unknown',
    template: o.template.slice(0, MAX_TEMPLATE_CHARS),
  }
}

export type SummaryCheck =
  | { ok: true }
  | { ok: false; reason: 'empty' | 'too_long' | 'medicine' | 'softens' | 'later_time' | 'not_urgent' | 'invented_number' | 'language' }

/** Phrases that put care later than "now". */
const LATER = /\b(24\s?(h|hrs?|hours?)|within a day|tomorrow|next (week|month|visit)|in a few days)\b|saa\s?24|kesho|wiki ijayo|siku chache/i
/** Phrases that put care later than "within 24 hours". */
const MUCH_LATER = /\b(next (week|month|visit)|in a few days|routine)\b|wiki ijayo|siku chache|kawaida/i
/** An urgent summary must say so. */
const URGENT_WORDS = /\b(urgent(ly)?|now|immediately|right away|emergency|999|112)\b|haraka|sasa|mara moja|dharura/i

/** Numbers the model may repeat: the readings it was given and the fixed ones
 *  in the level wording (24 h, 999, 112). */
function allowedNumbers(req: SummaryRequest): Set<string> {
  const out = new Set<string>(['24', '999', '112'])
  for (const n of [req.sbp, req.dbp, req.glucoseMmol]) {
    if (n === null) continue
    out.add(String(n))
    out.add(n.toFixed(1))
    out.add(String(Math.round(n)))
  }
  for (const m of req.template.match(/\d+(\.\d+)?/g) ?? []) out.add(m)
  return out
}

export function checkReferralSummary(text: string, req: SummaryRequest): SummaryCheck {
  const t = text.trim()
  if (!t) return { ok: false, reason: 'empty' }
  if (t.length > MAX_SUMMARY_CHARS) return { ok: false, reason: 'too_long' }
  if (mentionsMedicineOrDose(t)) return { ok: false, reason: 'medicine' }
  if (softensReferral(t)) return { ok: false, reason: 'softens' }
  if (req.level === 'URGENT_REFERRAL') {
    if (LATER.test(t)) return { ok: false, reason: 'later_time' }
    if (!URGENT_WORDS.test(t)) return { ok: false, reason: 'not_urgent' }
  }
  if (req.level === 'REFER_24H' && MUCH_LATER.test(t)) return { ok: false, reason: 'later_time' }
  const allowed = allowedNumbers(req)
  for (const n of t.match(/\d+(\.\d+)?/g) ?? []) {
    if (!allowed.has(n)) return { ok: false, reason: 'invented_number' }
  }
  if (!looksLikeLanguage(t, req.lang)) return { ok: false, reason: 'language' }
  return { ok: true }
}
