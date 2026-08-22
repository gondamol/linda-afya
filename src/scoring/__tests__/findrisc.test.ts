import { describe, expect, it } from 'vitest'
import {
  agePoints,
  antihypertensivePoints,
  bmiFromMeasurements,
  bmiPoints,
  findriscBand,
  highGlucosePoints,
  scoreFindrisc,
  waistPoints,
} from '../findrisc'

describe('FINDRISC item 1 — age', () => {
  it.each([
    [18, 0],
    [34, 0],
    [35, 1],
    [44, 1],
    [45, 2],
    [54, 2],
    [55, 3],
    [64, 3],
    [65, 4],
    [80, 4],
  ])('age %i → %i points', (age, pts) => {
    expect(agePoints(age)).toBe(pts)
  })
})

describe('FINDRISC item 2 — BMI', () => {
  it.each([
    [24.9, 0],
    [25, 1],
    [30, 1],
    [30.1, 3],
    [42, 3],
  ])('BMI %f → %i points', (bmi, pts) => {
    expect(bmiPoints(bmi)).toBe(pts)
  })
})

describe('FINDRISC item 3 — waist circumference', () => {
  it.each([
    [93, 'male', 0],
    [94, 'male', 3],
    [102, 'male', 3],
    [103, 'male', 4],
  ] as const)('male waist %i → %i points', (w, sex, pts) => {
    expect(waistPoints(w, sex)).toBe(pts)
  })

  it.each([
    [79, 'female', 0],
    [80, 'female', 3],
    [88, 'female', 3],
    [89, 'female', 4],
  ] as const)('female waist %i → %i points', (w, sex, pts) => {
    expect(waistPoints(w, sex)).toBe(pts)
  })
})

describe('FINDRISC items 4 & 5 — yes/no items', () => {
  it('antihypertensive medication', () => {
    expect(antihypertensivePoints(false)).toBe(0)
    expect(antihypertensivePoints(true)).toBe(2)
  })
  it('history of high blood glucose', () => {
    expect(highGlucosePoints(false)).toBe(0)
    expect(highGlucosePoints(true)).toBe(5)
  })
})

describe('FINDRISC bands and cut-off', () => {
  it.each([
    [0, 'low'],
    [6, 'low'],
    [7, 'slightly_elevated'],
    [11, 'slightly_elevated'],
    [12, 'moderate'],
    [14, 'moderate'],
    [15, 'high'],
    [18, 'high'],
  ] as const)('score %i → %s', (score, band) => {
    expect(findriscBand(score)).toBe(band)
  })
})

describe('BMI from measurements (1 d.p.)', () => {
  it('70 kg, 170 cm → 24.2', () => {
    expect(bmiFromMeasurements(70, 170)).toBe(24.2)
  })
  it('90 kg, 165 cm → 33.1', () => {
    expect(bmiFromMeasurements(90, 165)).toBe(33.1)
  })
})

describe('scoreFindrisc — composition', () => {
  it('all-zero profile → score 0, low, no referral', () => {
    const r = scoreFindrisc({
      ageYears: 30,
      bmi: 22,
      waistCm: 80,
      sex: 'male',
      onAntihypertensives: false,
      historyHighGlucose: false,
    })
    expect(r.score).toBe(0)
    expect(r.band).toBe('low')
    expect(r.referForGlucoseTest).toBe(false)
  })

  it('maximum profile → score 18, high', () => {
    const r = scoreFindrisc({
      ageYears: 70, // 4
      bmi: 35, // 3
      waistCm: 110, // male >102 → 4
      sex: 'male',
      onAntihypertensives: true, // 2
      historyHighGlucose: true, // 5
    })
    expect(r.score).toBe(18)
    expect(r.band).toBe('high')
    expect(r.referForGlucoseTest).toBe(true)
  })

  it('referral boundary at exactly 7', () => {
    // age 45–54 (2) + BMI 25–30 (1) + female waist 80–88 (3) + glucose-history? no
    // = 6 → no referral; add antihypertensive (2) → 8 → referral.
    const base = {
      ageYears: 50,
      bmi: 27,
      waistCm: 85,
      sex: 'female' as const,
      onAntihypertensives: false,
      historyHighGlucose: false,
    }
    expect(scoreFindrisc(base).score).toBe(6)
    expect(scoreFindrisc(base).referForGlucoseTest).toBe(false)
    const withMeds = scoreFindrisc({ ...base, onAntihypertensives: true })
    expect(withMeds.score).toBe(8)
    expect(withMeds.referForGlucoseTest).toBe(true)
  })
})
