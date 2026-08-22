import { describe, expect, it } from 'vitest'
import {
  actionMode,
  bpBand,
  cvdBand,
  diabetesBand,
  perConditionRisks,
  RISK_BAND_RANK,
} from '../perCondition'
import type { CvdResult, FindriscResult } from '../types'
import type { HtnResult } from '../htn'

const fr = (band: FindriscResult['band']): FindriscResult => ({
  score: 0,
  band,
  referForGlucoseTest: band !== 'low',
})
const cv = (colour: CvdResult['colour']): CvdResult => ({
  colour,
  riskRange: '',
  ageBand: 50,
  sbpBand: 120,
  ageBelowChart: false,
})
const ht = (category: HtnResult['category']): HtnResult => ({
  category,
  isCrisis: category === 'crisis',
})

describe('diabetesBand', () => {
  it('maps FINDRISC bands onto the shared scale', () => {
    expect(diabetesBand(fr('low'))).toBe('low')
    expect(diabetesBand(fr('slightly_elevated'))).toBe('borderline')
    expect(diabetesBand(fr('moderate'))).toBe('raised')
    expect(diabetesBand(fr('high'))).toBe('high')
  })
})

describe('bpBand', () => {
  it('maps ACC/AHA categories onto the shared scale, crisis → very_high', () => {
    expect(bpBand(ht('normal'))).toBe('low')
    expect(bpBand(ht('elevated'))).toBe('borderline')
    expect(bpBand(ht('stage1'))).toBe('raised')
    expect(bpBand(ht('stage2'))).toBe('high')
    expect(bpBand(ht('crisis'))).toBe('very_high')
  })
})

describe('cvdBand', () => {
  it('maps WHO/ISH colours onto the shared scale, deepred → very_high', () => {
    expect(cvdBand(cv('green'))).toBe('low')
    expect(cvdBand(cv('yellow'))).toBe('borderline')
    expect(cvdBand(cv('orange'))).toBe('raised')
    expect(cvdBand(cv('red'))).toBe('high')
    expect(cvdBand(cv('deepred'))).toBe('very_high')
  })
})

describe('perConditionRisks', () => {
  it('returns diabetes + cvd, and includes bp only when HTN is provided', () => {
    const withoutBp = perConditionRisks(fr('low'), cv('green'))
    expect(withoutBp.map((r) => r.condition)).toEqual(['diabetes', 'cvd'])

    const withBp = perConditionRisks(fr('moderate'), cv('orange'), ht('stage1'))
    expect(withBp.map((r) => r.condition)).toEqual(['diabetes', 'bp', 'cvd'])
    expect(withBp.find((r) => r.condition === 'bp')?.band).toBe('raised')
  })
})

describe('actionMode', () => {
  it('low → maintain, borderline/raised → improve, high/very_high → seek_care', () => {
    expect(actionMode('low')).toBe('maintain')
    expect(actionMode('borderline')).toBe('improve')
    expect(actionMode('raised')).toBe('improve')
    expect(actionMode('high')).toBe('seek_care')
    expect(actionMode('very_high')).toBe('seek_care')
  })
})

describe('RISK_BAND_RANK', () => {
  it('is strictly ascending', () => {
    const ranks = [
      RISK_BAND_RANK.low,
      RISK_BAND_RANK.borderline,
      RISK_BAND_RANK.raised,
      RISK_BAND_RANK.high,
      RISK_BAND_RANK.very_high,
    ]
    expect(ranks).toEqual([0, 1, 2, 3, 4])
  })
})
