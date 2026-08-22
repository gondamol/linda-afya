import { describe, expect, it } from 'vitest'
import { hasAnyRiskFactor, normaliseRiskFactors } from '../riskFactors'

describe('normaliseRiskFactors', () => {
  it('returns undefined when nothing was captured', () => {
    expect(normaliseRiskFactors(undefined)).toBeUndefined()
    expect(normaliseRiskFactors({})).toBeUndefined()
  })

  it('derives the rural→urban migration flag from residence fields', () => {
    const out = normaliseRiskFactors({ bornResidenceType: 'rural', residenceType: 'urban' })
    expect(out?.migratedRuralToUrban).toBe(true)
  })

  it('does not set migration flag for non rural→urban moves', () => {
    const out = normaliseRiskFactors({ bornResidenceType: 'urban', residenceType: 'urban' })
    expect(out?.migratedRuralToUrban).toBeUndefined()
  })

  it('hasAnyRiskFactor detects captured values', () => {
    expect(hasAnyRiskFactor({})).toBe(false)
    expect(hasAnyRiskFactor({ alcohol: 'none' })).toBe(true)
    expect(hasAnyRiskFactor({ fruitVegDaily: false })).toBe(true)
  })
})
