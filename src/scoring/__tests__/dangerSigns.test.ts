import { describe, expect, it } from 'vitest'
import {
  PLAUSIBLE,
  RULES_VERSION,
  THRESHOLDS,
  evaluateDangerSigns,
  isDowngrade,
  toMgPerDl,
  toMmolPerL,
} from '../dangerSigns'
import {
  ALL_DANGER_SIGNS,
  DANGER_SIGNS,
  maxLevel,
  type DangerSignId,
  type DangerSignInput,
  type ReferralLevel,
} from '../dangerSignTypes'
import { SOURCES } from '../dangerSignSources'

const NOT_PREGNANT = { pregnancyStatus: 'not_pregnant' as const, sex: 'female' as const }
const run = (input: Partial<DangerSignInput>) =>
  evaluateDangerSigns({ signs: {}, ...NOT_PREGNANT, ...input })
const sign = (id: DangerSignId) => ({ [id]: true }) as DangerSignInput['signs']

describe('rules metadata', () => {
  it('has a version string', () => {
    expect(RULES_VERSION).toMatch(/^danger-signs-\d{4}\.\d{2}$/)
  })

  it('every source id cited by a result exists', () => {
    for (const id of ALL_DANGER_SIGNS) {
      const r = evaluateDangerSigns({ signs: sign(id), pregnancyStatus: 'pregnant', sex: 'female' })
      for (const s of r.sourceIds) expect(SOURCES).toHaveProperty(s)
    }
  })
})

describe('unit conversion', () => {
  it.each([
    [{ value: 70, unit: 'mg/dL' as const }, 70 / 18],
    [{ value: 325, unit: 'mg/dL' as const }, 325 / 18],
    [{ value: 5.5, unit: 'mmol/L' as const }, 5.5],
  ])('toMmolPerL(%j)', (g, mmol) => {
    expect(toMmolPerL(g)).toBeCloseTo(mmol, 6)
  })

  it('round-trips', () => {
    expect(toMgPerDl({ value: toMmolPerL({ value: 126, unit: 'mg/dL' }), unit: 'mmol/L' })).toBeCloseTo(126, 6)
  })

  it('matches the guideline pairs', () => {
    expect(toMgPerDl({ value: 3.9, unit: 'mmol/L' })).toBeCloseTo(70.2, 1)
    expect(toMgPerDl({ value: 18, unit: 'mmol/L' })).toBe(324)
  })
})

describe('no signs, no readings', () => {
  it('gives home follow-up with no reasons', () => {
    expect(run({})).toEqual({ level: 'HOME_FOLLOW_UP', reasons: [], sourceIds: [] })
  })

  it('treats false signs as not reported', () => {
    expect(run({ signs: { confusion: false, chest_pain: false } }).level).toBe('HOME_FOLLOW_UP')
  })

  it('tolerates missing signs object', () => {
    expect(evaluateDangerSigns({ signs: undefined as never }).level).toBe('HOME_FOLLOW_UP')
  })
})

describe('every single danger sign gives urgent referral', () => {
  // Pregnancy signs only apply to someone who may be pregnant or recently delivered.
  it.each(ALL_DANGER_SIGNS.map((s) => [s]))('%s (pregnant)', (id) => {
    const r = evaluateDangerSigns({ signs: sign(id), pregnancyStatus: 'pregnant', sex: 'female' })
    expect(r.level).toBe('URGENT_REFERRAL')
    expect(r.reasons.length).toBeGreaterThan(0)
    expect(r.sourceIds.length).toBeGreaterThan(0)
  })

  const nonPregnancy = ALL_DANGER_SIGNS.filter(
    (s) => !(DANGER_SIGNS.pregnancy as readonly string[]).includes(s) || s === 'convulsions',
  )
  it.each(nonPregnancy.map((s) => [s]))('%s (man)', (id) => {
    const r = evaluateDangerSigns({ signs: sign(id), sex: 'male' })
    expect(r.level).toBe('URGENT_REFERRAL')
  })
})

describe('sign groups map to reasons', () => {
  it.each(DANGER_SIGNS.hypo.map((s) => [s]))('hypo: %s', (id) => {
    expect(run({ signs: sign(id) }).reasons).toContain('hypo_symptoms')
  })
  it.each(DANGER_SIGNS.hyper.map((s) => [s]))('hyper: %s', (id) => {
    expect(run({ signs: sign(id) }).reasons).toContain('hyper_symptoms')
  })
  it.each(DANGER_SIGNS.foot.map((s) => [s]))('foot: %s', (id) => {
    expect(run({ signs: sign(id) }).reasons).toEqual(['diabetic_foot'])
  })
  it.each(DANGER_SIGNS.targetOrgan.map((s) => [s]))('target organ: %s', (id) => {
    expect(run({ signs: sign(id) }).reasons).toEqual(['target_organ_sign'])
  })
  it('convulsions in a man', () => {
    expect(evaluateDangerSigns({ signs: sign('convulsions'), sex: 'male' }).reasons).toEqual(['convulsions'])
  })
  it('target-organ signs are urgent without known diabetes or hypertension', () => {
    const r = run({ signs: sign('chest_pain'), knownDiabetes: false, knownHypertension: false })
    expect(r.level).toBe('URGENT_REFERRAL')
  })
})

describe('glucose boundaries', () => {
  const g = (value: number, unit: 'mmol/L' | 'mg/dL') => run({ glucose: { value, unit } })

  it.each<[number, 'mmol/L' | 'mg/dL', ReferralLevel, string | null]>([
    // Low: ≤ 3.9 mmol/L (70 mg/dL).
    [3.8, 'mmol/L', 'URGENT_REFERRAL', 'hypo_reading'],
    [3.9, 'mmol/L', 'URGENT_REFERRAL', 'hypo_reading'],
    [4.0, 'mmol/L', 'HOME_FOLLOW_UP', null],
    [69, 'mg/dL', 'URGENT_REFERRAL', 'hypo_reading'],
    [70, 'mg/dL', 'URGENT_REFERRAL', 'hypo_reading'],
    [71, 'mg/dL', 'HOME_FOLLOW_UP', null],
    // Normal.
    [6.0, 'mmol/L', 'HOME_FOLLOW_UP', null],
    [108, 'mg/dL', 'HOME_FOLLOW_UP', null],
    // High alone: > 18 mmol/L (325 mg/dL) → refer within 24 h.
    [18.0, 'mmol/L', 'HOME_FOLLOW_UP', null],
    [18.1, 'mmol/L', 'REFER_24H', 'hyper_reading'],
    [324, 'mg/dL', 'HOME_FOLLOW_UP', null],
    [325, 'mg/dL', 'REFER_24H', 'hyper_reading'], // 18.06 mmol/L
    [326, 'mg/dL', 'REFER_24H', 'hyper_reading'],
  ])('%d %s → %s', (value, unit, level, reason) => {
    const r = g(value, unit)
    expect(r.level).toBe(level)
    if (reason) expect(r.reasons).toContain(reason)
    else expect(r.reasons).toEqual([])
  })

  it('thresholds are the documented ones', () => {
    expect(THRESHOLDS.hypoMmolMax).toBe(3.9)
    expect(THRESHOLDS.hyperMmolAbove).toBe(18)
  })

  it('high reading with a hyperglycaemia sign is urgent', () => {
    const r = run({ glucose: { value: 22, unit: 'mmol/L' }, signs: sign('vomiting') })
    expect(r.level).toBe('URGENT_REFERRAL')
    expect(r.reasons).toEqual(['hyper_symptoms', 'hyper_reading_with_symptoms'])
    expect(r.reasons).not.toContain('hyper_reading')
  })

  it('a high reading never lowers a hypo-symptom referral', () => {
    const r = run({ glucose: { value: 25, unit: 'mmol/L' }, signs: sign('sweating') })
    expect(r.level).toBe('URGENT_REFERRAL')
  })

  it('a normal reading never cancels hypo symptoms', () => {
    const r = run({ glucose: { value: 6, unit: 'mmol/L' }, signs: sign('confusion') })
    expect(r.level).toBe('URGENT_REFERRAL')
    expect(r.reasons).toContain('hypo_symptoms')
  })

  it('ignores a non-numeric reading', () => {
    expect(run({ glucose: { value: Number.NaN, unit: 'mmol/L' } }).level).toBe('HOME_FOLLOW_UP')
  })

  it.each([
    [0.5, 'mmol/L', 'URGENT_REFERRAL', 'hypo_reading'],
    [60, 'mmol/L', 'REFER_24H', 'hyper_reading'], // probably mg/dL typed as mmol/L
    [1200, 'mg/dL', 'REFER_24H', 'hyper_reading'],
  ] as const)('implausible %d %s is flagged and treated as the dangerous side', (value, unit, level, reason) => {
    const r = g(value, unit)
    expect(r.reasons).toContain('glucose_out_of_range')
    expect(r.reasons).toContain(reason)
    expect(r.level).toBe(level)
  })

  it('plausible range bounds are not flagged', () => {
    expect(g(PLAUSIBLE.glucoseMmolMin, 'mmol/L').reasons).not.toContain('glucose_out_of_range')
    expect(g(PLAUSIBLE.glucoseMmolMax, 'mmol/L').reasons).not.toContain('glucose_out_of_range')
  })
})

describe('blood pressure (not pregnant)', () => {
  it.each<[number | null, number | null, ReferralLevel, string[]]>([
    [120, 80, 'HOME_FOLLOW_UP', []],
    [150, 95, 'HOME_FOLLOW_UP', []], // raised, routine screening care, not a danger sign
    [180, 110, 'HOME_FOLLOW_UP', []],
    [181, 90, 'URGENT_REFERRAL', ['bp_crisis']], // existing crisis rule: SBP > 180
    [170, 111, 'REFER_24H', ['bp_very_high']], // K-CVD p.41: DBP > 110
    [170, 120, 'REFER_24H', ['bp_very_high']],
    [170, 121, 'URGENT_REFERRAL', ['bp_crisis', 'bp_very_high']], // crisis: DBP > 120
    [null, 121, 'URGENT_REFERRAL', ['bp_crisis', 'bp_very_high']],
    [190, null, 'URGENT_REFERRAL', ['bp_crisis']],
    [null, null, 'HOME_FOLLOW_UP', []],
  ])('%s/%s → %s', (sbp, dbp, level, reasons) => {
    const r = run({ sbp, dbp })
    expect(r.level).toBe(level)
    expect(r.reasons).toEqual(reasons)
  })

  it('treats 0 as not measured', () => {
    expect(run({ sbp: 0, dbp: 0 }).reasons).toEqual([])
  })

  it.each([
    [181, 'severe_headache'],
    [175, 'chest_pain'],
  ] as const)('SBP %d with %s is urgent', (sbp, s) => {
    const r = run({ sbp, dbp: 100, signs: sign(s) })
    expect(r.level).toBe('URGENT_REFERRAL')
  })

  it('DBP 111 with a symptom is urgent (HEARTS-P >180/110 with symptoms)', () => {
    const r = run({ sbp: 170, dbp: 111, signs: sign('blurred_vision') })
    expect(r.level).toBe('URGENT_REFERRAL')
    expect(r.reasons).toContain('bp_crisis')
  })

  it('180/110 with a headache in a non-pregnant woman is not a BP crisis', () => {
    const r = run({ sbp: 180, dbp: 110, signs: sign('severe_headache') })
    expect(r.reasons).not.toContain('bp_crisis')
  })

  it.each([
    [300, 100],
    [150, 200],
  ])('implausibly high %d/%d is flagged and still a crisis', (sbp, dbp) => {
    const r = run({ sbp, dbp })
    expect(r.reasons).toContain('bp_out_of_range')
    expect(r.level).toBe('URGENT_REFERRAL')
  })

  it('implausibly low BP is flagged for re-measuring', () => {
    const r = run({ sbp: 50, dbp: 20 })
    expect(r.reasons).toEqual(['bp_out_of_range'])
  })
})

describe('pregnancy and after delivery', () => {
  const preg = (input: Partial<DangerSignInput>) =>
    evaluateDangerSigns({ signs: {}, pregnancyStatus: 'pregnant', sex: 'female', ...input })

  it.each<[number, number, ReferralLevel, string[]]>([
    [120, 80, 'HOME_FOLLOW_UP', []],
    [139, 89, 'HOME_FOLLOW_UP', []],
    [140, 80, 'REFER_24H', ['pregnancy_raised_bp']],
    [130, 90, 'REFER_24H', ['pregnancy_raised_bp']],
    [159, 109, 'REFER_24H', ['pregnancy_raised_bp']],
    [160, 100, 'URGENT_REFERRAL', ['preeclampsia_severe_bp']],
    [150, 110, 'URGENT_REFERRAL', ['preeclampsia_severe_bp']],
  ])('%d/%d → %s', (sbp, dbp, level, reasons) => {
    const r = preg({ sbp, dbp })
    expect(r.level).toBe(level)
    for (const x of reasons) expect(r.reasons).toContain(x)
    if (!reasons.length) expect(r.reasons).toEqual([])
  })

  it.each(DANGER_SIGNS.pregnancy.map((s) => [s]))('%s alone with normal BP is urgent', (id) => {
    const r = preg({ sbp: 118, dbp: 76, signs: sign(id) })
    expect(r.level).toBe('URGENT_REFERRAL')
    expect(r.reasons).toContain('preeclampsia_signs')
  })

  it('warning sign without a BP reading is urgent', () => {
    expect(preg({ signs: sign('severe_headache') }).level).toBe('URGENT_REFERRAL')
  })

  it('postpartum uses the same rules', () => {
    const r = evaluateDangerSigns({ signs: {}, pregnancyStatus: 'postpartum', sex: 'female', sbp: 145, dbp: 85 })
    expect(r.level).toBe('REFER_24H')
  })

  it('unknown status in a woman counts as possibly pregnant', () => {
    const r = evaluateDangerSigns({ signs: sign('upper_abdominal_pain'), pregnancyStatus: 'unknown', sex: 'female' })
    expect(r.level).toBe('URGENT_REFERRAL')
  })

  it('missing status and missing sex count as possibly pregnant', () => {
    const r = evaluateDangerSigns({ signs: {}, sbp: 165, dbp: 95 })
    expect(r.reasons).toContain('preeclampsia_severe_bp')
  })

  it('not pregnant: pregnancy BP rules do not apply', () => {
    expect(run({ sbp: 165, dbp: 95 }).level).toBe('HOME_FOLLOW_UP')
  })

  it('men never get pregnancy reasons', () => {
    const r = evaluateDangerSigns({ signs: sign('severe_headache'), sex: 'male', pregnancyStatus: 'unknown', sbp: 165, dbp: 105 })
    expect(r.reasons.some((x) => x.startsWith('preeclampsia') || x.startsWith('pregnancy'))).toBe(false)
  })

  it('convulsions in pregnancy give both reasons', () => {
    const r = preg({ signs: sign('convulsions') })
    expect(r.reasons).toEqual(expect.arrayContaining(['preeclampsia_signs', 'convulsions']))
  })
})

describe('combinations', () => {
  it('level is the maximum across rules; reasons and sources accumulate without duplicates', () => {
    const r = evaluateDangerSigns({
      signs: { sweating: true, foot_ulcer: true, chest_pain: true },
      glucose: { value: 3.1, unit: 'mmol/L' },
      sbp: 185,
      dbp: 115,
      pregnancyStatus: 'not_pregnant',
      sex: 'female',
    })
    expect(r.level).toBe('URGENT_REFERRAL')
    expect(r.reasons).toEqual([
      'hypo_symptoms',
      'hypo_reading',
      'diabetic_foot',
      'target_organ_sign',
      'bp_crisis',
      'bp_very_high',
    ])
    expect(new Set(r.sourceIds).size).toBe(r.sourceIds.length)
  })

  it('a 24 h reason plus an urgent reason is urgent', () => {
    const r = run({ glucose: { value: 20, unit: 'mmol/L' }, signs: sign('foot_infection') })
    expect(r.level).toBe('URGENT_REFERRAL')
    expect(r.reasons).toEqual(['hyper_reading', 'diabetic_foot'])
  })

  it('adding a sign or reading never lowers the level (monotone)', () => {
    const base: DangerSignInput = { signs: {}, sbp: 150, dbp: 112, pregnancyStatus: 'not_pregnant', sex: 'female' }
    const before = evaluateDangerSigns(base).level
    for (const id of ALL_DANGER_SIGNS) {
      const after = evaluateDangerSigns({ ...base, signs: sign(id) }).level
      expect(isDowngrade(before, after)).toBe(false)
    }
    for (const value of [2, 5, 10, 19, 30]) {
      const after = evaluateDangerSigns({ ...base, glucose: { value, unit: 'mmol/L' } }).level
      expect(isDowngrade(before, after)).toBe(false)
    }
  })

  it('unknown pregnancy status never gives a lower level than not pregnant', () => {
    for (const sbp of [120, 145, 165, 190]) {
      for (const dbp of [70, 95, 112, 125]) {
        const known = run({ sbp, dbp }).level
        const unknown = evaluateDangerSigns({ signs: {}, sbp, dbp, pregnancyStatus: 'unknown', sex: 'female' }).level
        expect(isDowngrade(known, unknown)).toBe(false)
      }
    }
  })
})

describe('level helpers', () => {
  it('maxLevel and isDowngrade', () => {
    expect(maxLevel('REFER_24H', 'URGENT_REFERRAL')).toBe('URGENT_REFERRAL')
    expect(maxLevel('URGENT_REFERRAL', 'HOME_FOLLOW_UP')).toBe('URGENT_REFERRAL')
    expect(isDowngrade('URGENT_REFERRAL', 'REFER_24H')).toBe(true)
    expect(isDowngrade('REFER_24H', 'URGENT_REFERRAL')).toBe(false)
    expect(isDowngrade('REFER_24H', 'REFER_24H')).toBe(false)
  })
})
