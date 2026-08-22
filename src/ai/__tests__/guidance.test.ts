import { describe, expect, it } from 'vitest'
import { guidanceEngine } from '../guidance'
import type { GuidanceContext } from '../types'

const base: GuidanceContext = {
  sex: 'male',
  ageYears: 50,
  bmi: 22,
  waistCm: 80,
  isSmoker: false,
  hasDiabetes: false,
  onAntihypertensives: false,
  findriscRefer: false,
  cvdColour: 'green',
  htnCategory: 'normal',
  isCrisis: false,
  combinedLevel: 'low',
}

const ids = (ctx: GuidanceContext) => guidanceEngine.advise(ctx).map((g) => g.id)

describe('guidance engine — personalisation', () => {
  it('returns items sorted by descending priority', () => {
    const items = guidanceEngine.advise({ ...base, isSmoker: true, bmi: 32 })
    const priorities = items.map((i) => i.priority)
    expect(priorities).toEqual([...priorities].sort((a, b) => b - a))
  })

  it('low-risk healthy person gets reinforcement + universal lifestyle + 12m follow-up', () => {
    const got = ids(base)
    expect(got).toContain('reinforce')
    expect(got).toContain('diet')
    expect(got).toContain('activity')
    expect(got).toContain('fu_12m')
    // No urgent/medical items for a healthy low-risk profile.
    expect(got).not.toContain('emergency')
    expect(got).not.toContain('refer_today')
    expect(got).not.toContain('glucose_test')
  })

  it('smoker gets cessation as a high-priority modifiable action', () => {
    const items = guidanceEngine.advise({ ...base, isSmoker: true })
    const smoking = items.find((i) => i.id === 'smoking')
    expect(smoking).toBeDefined()
    expect(smoking!.modifiable).toBe(true)
    expect(smoking!.priority).toBeGreaterThan(70)
  })

  it('FINDRISC ≥7 triggers a glucose-test referral', () => {
    expect(ids({ ...base, findriscRefer: true })).toContain('glucose_test')
  })

  it('hypertensive crisis surfaces the emergency item first', () => {
    const items = guidanceEngine.advise({
      ...base,
      htnCategory: 'crisis',
      isCrisis: true,
      combinedLevel: 'high',
    })
    expect(items[0].id).toBe('emergency')
  })

  it('Stage 2 BP (the screenshot case) yields BP-confirm + this-week follow-up', () => {
    const got = ids({
      ...base,
      htnCategory: 'stage2',
      combinedLevel: 'elevated', // as produced by the fixed combineRisk
    })
    expect(got).toContain('bp_confirm')
    expect(got).toContain('fu_week')
    expect(got).not.toContain('reinforce')
  })

  it('obese person gets weight advice; overweight gets the milder message', () => {
    expect(ids({ ...base, bmi: 33 })).toContain('weight_obese')
    expect(ids({ ...base, bmi: 27 })).toContain('weight_overweight')
  })

  it('raised waist triggers waist advice, sex-specific', () => {
    expect(ids({ ...base, sex: 'female', waistCm: 85 })).toContain('waist') // ≥80 female
    expect(ids({ ...base, sex: 'male', waistCm: 85 })).not.toContain('waist') // <94 male
  })

  it('diabetic gets diabetes-care guidance', () => {
    expect(ids({ ...base, hasDiabetes: true })).toContain('diabetes_care')
  })

  it('poor diet raises the diet item priority above its universal baseline', () => {
    const plain = guidanceEngine.advise(base).find((i) => i.id === 'diet')!
    const poor = guidanceEngine
      .advise({ ...base, riskFactors: { sugaryDrinks: 'daily', addedSalt: true } })
      .find((i) => i.id === 'diet')!
    expect(poor.priority).toBeGreaterThan(plain.priority)
    expect(poor.rationale).toBe('diet:poor')
  })

  it('insufficient activity sharpens the activity item', () => {
    const item = guidanceEngine
      .advise({ ...base, riskFactors: { meetsActivity: false } })
      .find((i) => i.id === 'activity')!
    expect(item.rationale).toBe('activity:insufficient')
    expect(item.priority).toBeGreaterThan(40)
  })

  it('regular alcohol adds an alcohol item; none does not', () => {
    expect(ids({ ...base, riskFactors: { alcohol: 'daily' } })).toContain('alcohol')
    expect(ids({ ...base, riskFactors: { alcohol: 'none' } })).not.toContain('alcohol')
  })

  it('uninsured at-risk person is nudged toward SHA; low-risk is not', () => {
    expect(
      ids({ ...base, combinedLevel: 'elevated', riskFactors: { insurance: 'none' } }),
    ).toContain('insurance')
    expect(
      ids({ ...base, combinedLevel: 'low', riskFactors: { insurance: 'none' } }),
    ).not.toContain('insurance')
  })

  it('every item carries an explainable rationale and i18n keys', () => {
    for (const i of guidanceEngine.advise({ ...base, isSmoker: true, findriscRefer: true })) {
      expect(i.rationale).toMatch(/.+:.+/)
      expect(i.titleKey).toBeTruthy()
      expect(i.messageKey).toBeTruthy()
    }
  })
})
