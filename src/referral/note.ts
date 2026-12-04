// Referral / handover note, built deterministically from data the app already
// holds. Works offline; the optional LLM may only reword the short summary
// paragraph (see polish.ts). The referral level, reasons, readings and sources
// are always inserted from the rules, never from the model.
//
// Privacy: the note is assembled in three layers.
//   1. buildReferralNote(): de-identified content (study id, CHP id, readings).
//   2. summaryRequest(): the only thing that may leave the device. No study
//      id, CHP id, dates, names or phones.
//   3. withIdentity(): name and phone from the local-only memberPii table,
//      added on the device AFTER any LLM call, for the printed copy only.

import type { Assessment, DangerSignCheck } from '../db/types'
import type { Lang } from '../i18n/strings'
import {
  LEVEL_LABELS,
  PREGNANCY_LABELS,
  REASON_LABELS,
  SIGN_LABELS,
} from '../i18n/dangerStrings'
import type { DangerReason, DangerSignId, ReferralLevel } from '../scoring/dangerSignTypes'
import type { CombinedRiskLevel, CvdColour } from '../scoring/types'
import { sourceCitation } from '../scoring/dangerSignSources'

export interface ReferralNoteInput {
  lang: Lang
  check: DangerSignCheck
  /** Latest screening visit, if any, for the screening-results section. */
  assessment?: Assessment | null
  studyId: string
  chpId: string
  /** ISO timestamp the note is generated; defaults to now. */
  generatedAt?: string
}

export interface NoteRow {
  label: string
  value: string
}

export interface NoteSection {
  heading: string
  rows: NoteRow[]
}

export interface ReferralNote {
  lang: Lang
  title: string
  level: ReferralLevel
  levelTitle: string
  levelAction: string
  /** Shown only when the level is a referral: the screen's banner. The level
   *  action already says the same, so the text copy does not repeat it. */
  emergencyLine: string | null
  /** Short paragraph. Template by default; may be replaced by a checked LLM rewording. */
  summary: string
  summarySource: 'template' | 'llm'
  reasons: string[]
  sections: NoteSection[]
  sources: string[]
  disclaimer: string
  /** Added on the device by withIdentity(); never sent anywhere. */
  identity?: { name: string; phone: string | null }
}

const T = {
  title: { en: 'Referral and handover note', sw: 'Barua ya rufaa na makabidhiano' },
  emergency: {
    en: 'Emergency: call 999 or 112 if the person cannot travel safely.',
    sw: 'Dharura: piga 999 au 112 kama mtu huyu hawezi kusafiri salama.',
  },
  sec_person: { en: 'Person', sw: 'Mhusika' },
  sec_findings: { en: 'Danger signs found', sw: 'Dalili za hatari zilizopatikana' },
  sec_readings: { en: 'Readings', sw: 'Vipimo' },
  sec_screening: { en: 'Screening results', sw: 'Matokeo ya uchunguzi' },
  sec_referral: { en: 'Referral', sw: 'Rufaa' },
  sec_facility: { en: 'For the receiving facility', sw: 'Kwa kituo kinachompokea' },
  study_id: { en: 'Study ID', sw: 'Nambari ya utafiti' },
  name: { en: 'Name', sw: 'Jina' },
  phone: { en: 'Phone', sw: 'Simu' },
  age: { en: 'Age', sw: 'Umri' },
  pregnancy: { en: 'Pregnancy', sw: 'Ujauzito' },
  bp: { en: 'Blood pressure', sw: 'Shinikizo la damu' },
  glucose: { en: 'Blood sugar (finger-prick)', sw: 'Sukari ya damu (kidole)' },
  not_measured: { en: 'Not measured', sw: 'Haikupimwa' },
  none_reported: { en: 'None reported', sw: 'Hakuna iliyoripotiwa' },
  findrisc: { en: 'Diabetes risk (FINDRISC)', sw: 'Hatari ya kisukari (FINDRISC)' },
  cvd: { en: '10-year heart risk (WHO/ISH colour)', sw: 'Hatari ya moyo miaka 10 (rangi ya WHO/ISH)' },
  combined: { en: 'Overall screening level', sw: 'Kiwango cha jumla cha uchunguzi' },
  level: { en: 'Level', sw: 'Kiwango' },
  facility: { en: 'Referred to', sw: 'Amepelekwa' },
  chp: { en: 'CHP ID', sw: 'Nambari ya CHP' },
  time: { en: 'Checked at', sw: 'Muda wa uchunguzi' },
  generated: { en: 'Note generated', sw: 'Barua imetengenezwa' },
  rules: { en: 'Rules version', sw: 'Toleo la kanuni' },
  facility_seen: { en: 'Seen by / date', sw: 'Ameonwa na / tarehe' },
  facility_outcome: { en: 'Outcome', sw: 'Matokeo' },
  blank: { en: '______________________', sw: '______________________' },
  years: { en: 'years', sw: 'miaka' },
  disclaimer: {
    en: 'Screening and referral note from a community health promoter. It is not a diagnosis. The receiving facility decides on assessment and care according to the national guidelines.',
    sw: 'Barua ya uchunguzi na rufaa kutoka kwa mhudumu wa afya ya jamii. Si utambuzi wa ugonjwa. Kituo kinachompokea kitaamua uchunguzi na matibabu kulingana na miongozo ya kitaifa.',
  },
}

const CVD_COLOUR: Record<CvdColour, { en: string; sw: string }> = {
  green: { en: 'green (<10%)', sw: 'kijani (<10%)' },
  yellow: { en: 'yellow (10–19%)', sw: 'njano (10–19%)' },
  orange: { en: 'orange (20–29%)', sw: 'machungwa (20–29%)' },
  red: { en: 'red (30–39%)', sw: 'nyekundu (30–39%)' },
  deepred: { en: 'deep red (≥40%)', sw: 'nyekundu iliyokolea (≥40%)' },
}

const COMBINED: Record<CombinedRiskLevel, { en: string; sw: string }> = {
  low: { en: 'low', sw: 'chini' },
  elevated: { en: 'raised', sw: 'juu kiasi' },
  high: { en: 'high', sw: 'juu' },
}

const L = (bi: { en: string; sw: string }, lang: Lang) => bi[lang]

function formatTime(iso: string): string {
  // Fixed, locale-independent format so printed notes and snapshots are stable.
  return iso.slice(0, 16).replace('T', ' ') + ' UTC'
}

function glucoseText(check: DangerSignCheck, lang: Lang): string {
  if (check.glucose_value == null || check.glucose_unit == null) return L(T.not_measured, lang)
  const entered = `${check.glucose_value} ${check.glucose_unit}`
  if (check.glucose_unit === 'mmol/L' || check.glucose_mmol == null) return entered
  return `${entered} (${check.glucose_mmol} mmol/L)`
}

function bpText(check: DangerSignCheck, lang: Lang): string {
  if (check.sbp == null && check.dbp == null) return L(T.not_measured, lang)
  return `${check.sbp ?? '?'}/${check.dbp ?? '?'} mmHg`
}

export function reasonLabels(reasons: DangerReason[], lang: Lang): string[] {
  return reasons.map((r) => REASON_LABELS[r][lang])
}

export function signLabels(signs: DangerSignId[], lang: Lang): string[] {
  return signs.map((s) => SIGN_LABELS[s][lang])
}

/** The deterministic summary paragraph (the default, and the LLM fallback).
 *  Level and reasons only: the action is printed once, under the level. */
export function templateSummary(check: DangerSignCheck, lang: Lang): string {
  const level = LEVEL_LABELS[check.level]
  const reasons = reasonLabels(check.reasons, lang)
  const why = reasons.length ? reasons.join('; ') : L(T.none_reported, lang)
  return lang === 'sw' ? `${level.title.sw}. Sababu: ${why}.` : `${level.title.en}. Reason: ${why}.`
}

export function buildReferralNote(input: ReferralNoteInput): ReferralNote {
  const { lang, check, assessment } = input
  const level = LEVEL_LABELS[check.level]
  const referred = check.level !== 'HOME_FOLLOW_UP'

  const person: NoteRow[] = [{ label: L(T.study_id, lang), value: input.studyId }]
  if (assessment) {
    person.push({
      label: L(T.age, lang),
      value:
        lang === 'sw'
          ? `${L(T.years, lang)} ${assessment.age_at_assessment}`
          : `${assessment.age_at_assessment} ${L(T.years, lang)}`,
    })
  }
  if (check.pregnancy_status !== 'not_applicable') {
    person.push({ label: L(T.pregnancy, lang), value: PREGNANCY_LABELS[check.pregnancy_status][lang] })
  }

  const findings: NoteRow[] = check.signs.length
    ? signLabels(check.signs, lang).map((s) => ({ label: '•', value: s }))
    : [{ label: '•', value: L(T.none_reported, lang) }]

  const readings: NoteRow[] = [
    { label: L(T.bp, lang), value: bpText(check, lang) },
    { label: L(T.glucose, lang), value: glucoseText(check, lang) },
  ]

  const sections: NoteSection[] = [
    { heading: L(T.sec_person, lang), rows: person },
    { heading: L(T.sec_findings, lang), rows: findings },
    { heading: L(T.sec_readings, lang), rows: readings },
  ]

  if (assessment) {
    sections.push({
      heading: L(T.sec_screening, lang),
      rows: [
        { label: L(T.findrisc, lang), value: `${assessment.findrisc_score} / 18` },
        { label: L(T.cvd, lang), value: CVD_COLOUR[assessment.cvd_risk_colour]?.[lang] ?? assessment.cvd_risk_colour },
        { label: L(T.combined, lang), value: COMBINED[assessment.combined_risk_level]?.[lang] ?? assessment.combined_risk_level },
      ],
    })
  }

  sections.push({
    heading: L(T.sec_referral, lang),
    rows: [
      { label: L(T.level, lang), value: level.title[lang] },
      ...(check.referral_facility ? [{ label: L(T.facility, lang), value: check.referral_facility }] : []),
      { label: L(T.chp, lang), value: input.chpId },
      { label: L(T.time, lang), value: formatTime(check.check_date) },
      { label: L(T.generated, lang), value: formatTime(input.generatedAt ?? new Date().toISOString()) },
      { label: L(T.rules, lang), value: check.rules_version },
    ],
  })

  if (referred) {
    sections.push({
      heading: L(T.sec_facility, lang),
      rows: [
        { label: L(T.facility_seen, lang), value: L(T.blank, lang) },
        { label: L(T.facility_outcome, lang), value: L(T.blank, lang) },
      ],
    })
  }

  return {
    lang,
    title: L(T.title, lang),
    level: check.level,
    levelTitle: level.title[lang],
    levelAction: level.action[lang],
    emergencyLine: referred ? L(T.emergency, lang) : null,
    summary: templateSummary(check, lang),
    summarySource: 'template',
    reasons: reasonLabels(check.reasons, lang),
    sections,
    sources: check.source_ids.map(sourceCitation),
    disclaimer: L(T.disclaimer, lang),
  }
}

/** The ONLY data an LLM may see: no study id, CHP id, dates, names, phones,
 *  facility names or free text. Sex and an age band, not an exact age. */
export interface SummaryRequest {
  lang: Lang
  level: ReferralLevel
  reasons: DangerReason[]
  signs: DangerSignId[]
  sbp: number | null
  dbp: number | null
  glucoseMmol: number | null
  pregnancyStatus: DangerSignCheck['pregnancy_status']
  /** The template paragraph the model may reword. */
  template: string
}

export function summaryRequest(check: DangerSignCheck, lang: Lang): SummaryRequest {
  return {
    lang,
    level: check.level,
    reasons: [...check.reasons],
    signs: [...check.signs],
    sbp: check.sbp,
    dbp: check.dbp,
    glucoseMmol: check.glucose_mmol,
    pregnancyStatus: check.pregnancy_status,
    template: templateSummary(check, lang),
  }
}

/** Add the person's name and phone for the printed copy. Call only after any
 *  LLM step; the result must never be sent off the device. */
export function withIdentity(note: ReferralNote, identity: { name: string; phone: string | null }): ReferralNote {
  const label = (bi: { en: string; sw: string }) => bi[note.lang]
  const [first, ...rest] = note.sections
  const personRows: NoteRow[] = [
    { label: label(T.name), value: identity.name },
    ...(identity.phone ? [{ label: label(T.phone), value: identity.phone }] : []),
    ...first.rows,
  ]
  return { ...note, identity, sections: [{ ...first, rows: personRows }, ...rest] }
}

/** Plain-text version for sharing (e.g. SMS/WhatsApp to the facility). */
export function noteToText(note: ReferralNote): string {
  const lines = [note.title.toUpperCase(), '', note.levelTitle, note.levelAction, '', note.summary]
  for (const s of note.sections) {
    lines.push('', s.heading)
    for (const r of s.rows) lines.push(r.label === '•' ? `• ${r.value}` : `${r.label}: ${r.value}`)
  }
  if (note.sources.length) lines.push('', ...note.sources.map((s) => `- ${s}`))
  lines.push('', note.disclaimer)
  return lines.join('\n')
}
