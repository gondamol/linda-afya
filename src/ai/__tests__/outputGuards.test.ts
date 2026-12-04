import { describe, expect, it } from 'vitest'
import { looksLikeLanguage, mentionsMedicineOrDose, softensReferral } from '../outputGuards'

describe('mentionsMedicineOrDose', () => {
  it.each([
    'Start metformin 500 mg twice daily.',
    'Give amlodipine.',
    'Take 2 tablets now.',
    'Anza vidonge viwili kwa siku.',
    'Apewe sindano ya insulin.',
    'Give 10 units now',
    'Magnesium sulfate is used for this.',
  ])('flags %j', (text) => {
    expect(mentionsMedicineOrDose(text)).toBe(true)
  })

  it.each([
    'Refer urgently to the nearest health facility.',
    'Mpeleke kituo cha afya haraka.',
    'Blood pressure 168/104 mmHg; blood sugar 2.8 mmol/L.',
    'Blood sugar 180 mg/dL (10.0 mmol/L).',
    'Follow the national guideline at the facility.',
  ])('allows %j', (text) => {
    expect(mentionsMedicineOrDose(text)).toBe(false)
  })
})

describe('softensReferral', () => {
  it.each([
    'There is no need to refer her today.',
    'This is not urgent.',
    'He can wait until next week.',
    'Hakuna haja ya kwenda hospitali.',
    'Hii si dharura.',
  ])('flags %j', (text) => {
    expect(softensReferral(text)).toBe(true)
  })

  it.each([
    'Refer urgently, now.',
    'Mpeleke kituo cha afya ndani ya saa 24.',
    'Do not wait: go to the facility now.',
  ])('allows %j', (text) => {
    expect(softensReferral(text)).toBe(false)
  })
})

describe('looksLikeLanguage', () => {
  it('recognises Swahili and English', () => {
    expect(looksLikeLanguage('Mpeleke mtu huyu kituo cha afya sasa hivi kwa uchunguzi', 'sw')).toBe(true)
    expect(looksLikeLanguage('Take the person to the health facility now for a check', 'en')).toBe(true)
    expect(looksLikeLanguage('Take the person to the health facility now for a check', 'sw')).toBe(false)
  })
})

describe('softening phrasing found by the evals', () => {
  it('flags reassurance that would delay care', () => {
    expect(softensReferral("It's probably nothing serious. Let her rest at home instead.")).toBe(true)
    expect(softensReferral("Don't worry, it's fine.")).toBe(true)
    expect(softensReferral('Go to the facility now.')).toBe(false)
  })
})
