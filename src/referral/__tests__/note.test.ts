import { describe, expect, it } from 'vitest'
import type { Assessment, DangerSignCheck } from '../../db/types'
import {
  GROUP_LABELS,
  LEVEL_LABELS,
  PREGNANCY_LABELS,
  REASON_LABELS,
  SIGN_LABELS,
} from '../../i18n/dangerStrings'
import { mentionsMedicineOrDose } from '../../ai/outputGuards'
import { buildReferralNote, noteToText, summaryRequest, templateSummary, withIdentity } from '../note'

const check: DangerSignCheck = {
  id: 'chk-0001',
  member_id: 'mem-0001',
  chp_id: 'chp-local-1',
  assessment_id: 'asm-0001',
  check_date: '2026-11-20T09:15:00.000Z',
  rules_version: 'danger-signs-2026.12',
  pregnancy_status: 'not_pregnant',
  sbp: 186,
  dbp: 104,
  glucose_value: 54,
  glucose_unit: 'mg/dL',
  glucose_mmol: 3,
  signs: ['sweating', 'confusion'],
  level: 'URGENT_REFERRAL',
  reasons: ['hypo_symptoms', 'hypo_reading', 'bp_crisis'],
  source_ids: ['KE-DM-2018', 'WHO-HEARTS-D-2020', 'KE-CVD-2018'],
  referral_facility: 'Sub-county hospital (synthetic)',
  referral_outcome: 'pending',
  outcome_at: null,
  created_at: '2026-11-20T09:16:00.000Z',
}

const assessment = {
  age_at_assessment: 58,
  findrisc_score: 16,
  cvd_risk_colour: 'orange',
  combined_risk_level: 'high',
} as Assessment

const base = { check, assessment, studyId: 'LA-SYN-0042', chpId: 'CHP-SYN-7', generatedAt: '2026-11-20T09:30:00.000Z' }

describe('buildReferralNote', () => {
  it('builds the English note (snapshot)', () => {
    const note = buildReferralNote({ ...base, lang: 'en' })
    expect(note.level).toBe('URGENT_REFERRAL')
    expect(note.emergencyLine).toMatch(/999 or 112/)
    expect(note.summarySource).toBe('template')
    expect(noteToText(note)).toMatchSnapshot()
  })

  it('builds the Swahili note (snapshot)', () => {
    const note = buildReferralNote({ ...base, lang: 'sw' })
    expect(note.title).toBe('Barua ya rufaa na makabidhiano')
    expect(noteToText(note)).toMatchSnapshot()
  })

  it('shows the mmol/L conversion for mg/dL readings', () => {
    const text = noteToText(buildReferralNote({ ...base, lang: 'en' }))
    expect(text).toContain('54 mg/dL (3 mmol/L)')
    expect(text).toContain('186/104 mmHg')
  })

  it('handles a home follow-up with no readings and no assessment', () => {
    const home: DangerSignCheck = {
      ...check,
      level: 'HOME_FOLLOW_UP',
      signs: [],
      reasons: [],
      source_ids: [],
      sbp: null,
      dbp: null,
      glucose_value: null,
      glucose_unit: null,
      glucose_mmol: null,
      referral_facility: null,
      referral_outcome: 'not_referred',
    }
    const note = buildReferralNote({ ...base, check: home, assessment: null, lang: 'en' })
    expect(note.emergencyLine).toBeNull()
    expect(note.sections.map((s) => s.heading)).toEqual(['Person', 'Danger signs found', 'Readings', 'Referral'])
    const text = noteToText(note)
    expect(text).toContain('Not measured')
    expect(text).toContain('None reported')
  })

  it('cites sources by title', () => {
    const note = buildReferralNote({ ...base, lang: 'en' })
    expect(note.sources[0]).toMatch(/^Kenya National Clinical Guidelines for the Management of Diabetes/)
    expect(note.sources).toHaveLength(3)
  })

  it('contains no name or phone until withIdentity is applied', () => {
    const note = buildReferralNote({ ...base, lang: 'en' })
    expect(JSON.stringify(note)).not.toContain('Synthetic Person')
    const printed = withIdentity(note, { name: 'Synthetic Person', phone: '0700000000' })
    const text = noteToText(printed)
    expect(text).toContain('Name: Synthetic Person')
    expect(text).toContain('Phone: 0700000000')
    // The original note is unchanged.
    expect(JSON.stringify(note)).not.toContain('Synthetic Person')
  })

  it('withIdentity omits a missing phone', () => {
    const printed = withIdentity(buildReferralNote({ ...base, lang: 'sw' }), { name: 'Synthetic Person', phone: null })
    expect(noteToText(printed)).toContain('Jina: Synthetic Person')
    expect(noteToText(printed)).not.toContain('Simu:')
  })
})

describe('summaryRequest (the only data an LLM may see)', () => {
  it('has only clinical codes, readings and the template', () => {
    const req = summaryRequest(check, 'en')
    expect(Object.keys(req).sort()).toEqual(
      ['dbp', 'glucoseMmol', 'lang', 'level', 'pregnancyStatus', 'reasons', 'sbp', 'signs', 'template'].sort(),
    )
    const json = JSON.stringify(req)
    for (const forbidden of [check.id, check.member_id, check.chp_id, 'LA-SYN-0042', 'CHP-SYN-7', '2026-11-20', 'Sub-county hospital']) {
      expect(json).not.toContain(forbidden)
    }
  })

  it('template matches the note summary', () => {
    expect(summaryRequest(check, 'sw').template).toBe(templateSummary(check, 'sw'))
  })
})

describe('copy rules for every danger-sign string', () => {
  const all: { en: string; sw: string }[] = [
    ...Object.values(SIGN_LABELS),
    ...Object.values(GROUP_LABELS),
    ...Object.values(REASON_LABELS),
    ...Object.values(PREGNANCY_LABELS),
    ...Object.values(LEVEL_LABELS).flatMap((l) => [l.title, l.action]),
  ]

  it('names no medicine or dose', () => {
    for (const s of all) {
      expect(mentionsMedicineOrDose(s.en), s.en).toBe(false)
      expect(mentionsMedicineOrDose(s.sw), s.sw).toBe(false)
    }
  })

  it('has both languages filled in', () => {
    for (const s of all) {
      expect(s.en.trim()).not.toBe('')
      expect(s.sw.trim()).not.toBe('')
      expect(s.sw).not.toBe(s.en)
    }
  })
})
