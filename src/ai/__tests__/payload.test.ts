import { describe, expect, it } from 'vitest'
import { buildLlmRequest, FORBIDDEN_KEYS, type BuildPayloadInput } from '../payload'

const input: BuildPayloadInput = {
  lang: 'sw',
  question: '  Should they reduce salt?  ',
  ageYears: 58,
  sex: 'male',
  bmi: 31.2,
  waistCm: 104,
  sbp: 150,
  dbp: 95,
  isSmoker: true,
  hasDiabetes: true,
  onAntihypertensives: true,
  findriscScore: 14,
  findriscBand: 'moderate',
  cvdColour: 'red',
  cvdRange: '30% to < 40%',
  htnCategory: 'stage2',
  combinedLevel: 'high',
  riskFactors: { alcohol: 'weekly', insurance: 'none', residenceType: 'urban' },
  offlineGuidance: [
    {
      id: 'smoking',
      category: 'smoking',
      priority: 80,
      titleKey: 'g_smoking_title',
      messageKey: 'g_smoking_msg',
      modifiable: true,
      rationale: 'smoker:true',
    },
  ],
}

describe('buildLlmRequest — privacy guard', () => {
  const req = buildLlmRequest(input)
  const json = JSON.stringify(req)

  it('contains no direct identifiers', () => {
    for (const key of FORBIDDEN_KEYS) {
      expect(json).not.toContain(`"${key}"`)
    }
  })

  it('rejects identifying values even if smuggled onto the input object', () => {
    // Simulate an accidental leak: extra identifier fields on the input.
    const dirty = {
      ...input,
      name: 'Member 00201',
      phone: '0700000123',
      study_id: 'STUDY-042',
      gps_lat: -0.06,
    } as unknown as BuildPayloadInput
    const out = JSON.stringify(buildLlmRequest(dirty))
    expect(out).not.toContain('Member 00201')
    expect(out).not.toContain('0700000123')
    expect(out).not.toContain('STUDY-042')
    expect(out).not.toContain('-0.06')
  })

  it('includes the clinical variables the model needs', () => {
    expect(req.profile.findriscScore).toBe(14)
    expect(req.profile.cvdColour).toBe('red')
    expect(req.profile.combinedLevel).toBe('high')
    expect(req.profile.riskFactors.alcohol).toBe('weekly')
    expect(req.offlineGuidance[0]).toEqual({
      id: 'smoking',
      category: 'smoking',
      rationale: 'smoker:true',
    })
  })

  it('trims the free-text question', () => {
    expect(req.question).toBe('Should they reduce salt?')
  })

  it('only carries id/category/rationale from offline guidance (no message text)', () => {
    expect(Object.keys(req.offlineGuidance[0]).sort()).toEqual(['category', 'id', 'rationale'])
  })
})
