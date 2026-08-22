import { describe, expect, it } from 'vitest'
import { triageBp } from '../htn'

describe('HTN triage — ACC/AHA categories', () => {
  it.each([
    [110, 70, 'normal'],
    [119, 79, 'normal'],
    [120, 79, 'elevated'],
    [129, 79, 'elevated'],
    [130, 70, 'stage1'],
    [139, 70, 'stage1'],
    [125, 85, 'stage1'], // DBP 80–89 drives stage 1 even with SBP < 130
    [140, 70, 'stage2'],
    [120, 90, 'stage2'], // DBP ≥ 90 drives stage 2
    [185, 100, 'crisis'], // SBP > 180
    [150, 125, 'crisis'], // DBP > 120
  ] as const)('SBP %i / DBP %i → %s', (sbp, dbp, cat) => {
    expect(triageBp(sbp, dbp).category).toBe(cat)
  })

  it('flags crisis correctly', () => {
    expect(triageBp(200, 90).isCrisis).toBe(true)
    expect(triageBp(160, 95).isCrisis).toBe(false)
  })
})
