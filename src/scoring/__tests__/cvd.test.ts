import { describe, expect, it } from 'vitest'
import { ageToBand, scoreCvd, sbpToBand } from '../cvd'
import type { CvdColour, Sex } from '../types'

// 32-case verification of the WHO/ISH AFR E (no-cholesterol, Figure 4)
// lookup table: all 8 {diabetes, sex, smoking} combinations × the 4 grid
// corners (age 70/40 × SBP 180/120), which bracket every grid's extremes.
// Values transcribed independently from the source chart.
type Case = [boolean, Sex, boolean, number, number, CvdColour]

const CASES: Case[] = [
  // --- WITH diabetes ---
  // dm, male, non-smoker
  [true, 'male', false, 70, 180, 'red'],
  [true, 'male', false, 70, 120, 'yellow'],
  [true, 'male', false, 40, 180, 'yellow'],
  [true, 'male', false, 40, 120, 'green'],
  // dm, male, smoker
  [true, 'male', true, 70, 180, 'red'],
  [true, 'male', true, 70, 120, 'orange'],
  [true, 'male', true, 40, 180, 'orange'],
  [true, 'male', true, 40, 120, 'yellow'],
  // dm, female, non-smoker
  [true, 'female', false, 70, 180, 'orange'],
  [true, 'female', false, 70, 120, 'green'],
  [true, 'female', false, 40, 180, 'green'],
  [true, 'female', false, 40, 120, 'green'],
  // dm, female, smoker
  [true, 'female', true, 70, 180, 'orange'],
  [true, 'female', true, 70, 120, 'yellow'],
  [true, 'female', true, 40, 180, 'yellow'],
  [true, 'female', true, 40, 120, 'green'],

  // --- WITHOUT diabetes ---
  // no-dm, male, non-smoker
  [false, 'male', false, 70, 180, 'yellow'],
  [false, 'male', false, 70, 120, 'green'],
  [false, 'male', false, 40, 180, 'green'],
  [false, 'male', false, 40, 120, 'green'],
  // no-dm, male, smoker
  [false, 'male', true, 70, 180, 'red'],
  [false, 'male', true, 70, 120, 'yellow'],
  [false, 'male', true, 40, 180, 'yellow'],
  [false, 'male', true, 40, 120, 'green'],
  // no-dm, female, non-smoker
  [false, 'female', false, 70, 180, 'green'],
  [false, 'female', false, 70, 120, 'green'],
  [false, 'female', false, 40, 180, 'green'],
  [false, 'female', false, 40, 120, 'green'],
  // no-dm, female, smoker
  [false, 'female', true, 70, 180, 'orange'],
  [false, 'female', true, 70, 120, 'green'],
  [false, 'female', true, 40, 180, 'yellow'],
  [false, 'female', true, 40, 120, 'green'],
]

describe('WHO/ISH AFR E CVD lookup — 32 corner cases', () => {
  it('has exactly 32 cases', () => {
    expect(CASES).toHaveLength(32)
  })

  it.each(CASES)(
    'dm=%s %s smoker=%s age=%i sbp=%i → %s',
    (dm, sex, smoker, age, sbp, expected) => {
      expect(
        scoreCvd({ hasDiabetes: dm, sex, isSmoker: smoker, ageYears: age, sbp }).colour,
      ).toBe(expected)
    },
  )
})

describe('SBP banding (round down to nearest band)', () => {
  it.each([
    [100, 120],
    [119, 120],
    [120, 120],
    [139, 120],
    [140, 140],
    [155, 140],
    [160, 160],
    [179, 160],
    [180, 180],
    [220, 180],
  ])('SBP %i → band %i', (sbp, band) => {
    expect(sbpToBand(sbp)).toBe(band)
  })
})

describe('Age banding (lower bound of decade; <40 uses 40 + flag)', () => {
  it.each([
    [25, 40, true],
    [39, 40, true],
    [40, 40, false],
    [49, 40, false],
    [50, 50, false],
    [59, 50, false],
    [60, 60, false],
    [69, 60, false],
    [70, 70, false],
    [92, 70, false],
  ])('age %i → band %i (belowChart=%s)', (age, band, below) => {
    const r = ageToBand(age)
    expect(r.band).toBe(band)
    expect(r.belowChart).toBe(below)
  })

  it('flags ages < 40 in the full result', () => {
    const r = scoreCvd({
      hasDiabetes: true,
      sex: 'male',
      isSmoker: true,
      ageYears: 30,
      sbp: 150,
    })
    expect(r.ageBand).toBe(40)
    expect(r.sbpBand).toBe(140)
    expect(r.ageBelowChart).toBe(true)
  })
})

describe('Risk-range labels', () => {
  it('maps colours to the documented percentage ranges', () => {
    expect(
      scoreCvd({ hasDiabetes: true, sex: 'male', isSmoker: true, ageYears: 70, sbp: 180 })
        .riskRange,
    ).toBe('30% to < 40%') // red
    expect(
      scoreCvd({ hasDiabetes: false, sex: 'female', isSmoker: false, ageYears: 40, sbp: 120 })
        .riskRange,
    ).toBe('< 10%') // green
  })

  it('returns a defined colour for every cell in the table (128 cells)', () => {
    const valid: CvdColour[] = ['green', 'yellow', 'orange', 'red', 'deepred']
    for (const dm of [true, false]) {
      for (const sex of ['male', 'female'] as Sex[]) {
        for (const smoker of [true, false]) {
          for (const age of [40, 50, 60, 70]) {
            for (const sbp of [120, 140, 160, 180]) {
              const c = scoreCvd({ hasDiabetes: dm, sex, isSmoker: smoker, ageYears: age, sbp })
                .colour
              expect(valid).toContain(c)
            }
          }
        }
      }
    }
  })
})
