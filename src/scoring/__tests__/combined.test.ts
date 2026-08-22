import { describe, expect, it } from 'vitest'
import { combineRisk } from '../combined'
import { triageBp } from '../htn'
import type { CvdResult, FindriscResult } from '../types'

function fr(score: number): FindriscResult {
  return {
    score,
    band: score < 7 ? 'low' : 'slightly_elevated',
    referForGlucoseTest: score >= 7,
  }
}
function cvd(colour: CvdResult['colour']): CvdResult {
  return { colour, riskRange: '', ageBand: 50, sbpBand: 140, ageBelowChart: false }
}

describe('combineRisk — decision rules', () => {
  it('HIGH: FINDRISC ≥ 7 AND CVD ≥ orange', () => {
    expect(combineRisk(fr(8), cvd('orange')).level).toBe('high')
    expect(combineRisk(fr(7), cvd('red')).level).toBe('high')
    expect(combineRisk(fr(12), cvd('deepred')).level).toBe('high')
  })

  it('ELEVATED: FINDRISC ≥ 7 OR CVD ≥ yellow (but not both at high)', () => {
    expect(combineRisk(fr(8), cvd('green')).level).toBe('elevated') // DM only
    expect(combineRisk(fr(3), cvd('yellow')).level).toBe('elevated') // CVD only
    expect(combineRisk(fr(8), cvd('yellow')).level).toBe('elevated') // DM + yellow (not orange)
  })

  it('LOW: FINDRISC < 7 AND CVD green', () => {
    expect(combineRisk(fr(0), cvd('green')).level).toBe('low')
    expect(combineRisk(fr(6), cvd('green')).level).toBe('low')
  })

  it('hypertensive crisis always escalates to HIGH', () => {
    const crisis = triageBp(190, 100)
    expect(crisis.isCrisis).toBe(true)
    expect(combineRisk(fr(0), cvd('green'), crisis).level).toBe('high')
  })
})

describe('combineRisk — blood-pressure escalation', () => {
  it('Stage 2 HTN escalates an otherwise-LOW result to ELEVATED (regression)', () => {
    // The exact scenario from the field screenshot: FINDRISC 3 (low),
    // CVD green (<10%), but BP is Stage 2 — must NOT be told "reassess in 12m".
    const stage2 = triageBp(150, 95)
    expect(stage2.category).toBe('stage2')
    const r = combineRisk(fr(3), cvd('green'), stage2)
    expect(r.level).toBe('elevated')
    expect(r.drivers.bloodPressure).toBe(true)
    expect(r.drivers.diabetes).toBe(false)
    expect(r.drivers.cvd).toBe(false)
  })

  it('Stage 2 from SBP alone (≥140) escalates', () => {
    const stage2 = triageBp(145, 70)
    expect(stage2.category).toBe('stage2')
    expect(combineRisk(fr(0), cvd('green'), stage2).level).toBe('elevated')
  })

  it('Stage 1 / Elevated / Normal do NOT escalate by themselves', () => {
    expect(combineRisk(fr(0), cvd('green'), triageBp(135, 85)).level).toBe('low') // stage1
    expect(combineRisk(fr(0), cvd('green'), triageBp(125, 78)).level).toBe('low') // elevated
    expect(combineRisk(fr(0), cvd('green'), triageBp(115, 70)).level).toBe('low') // normal
  })

  it('BP escalation never downgrades a higher score-based level', () => {
    // Score says HIGH; a normal BP must not pull it down.
    expect(combineRisk(fr(9), cvd('orange'), triageBp(115, 70)).level).toBe('high')
  })

  it('result is the most severe of score-based and BP-based levels', () => {
    // Score ELEVATED (DM only) + crisis BP → HIGH
    expect(combineRisk(fr(8), cvd('green'), triageBp(190, 130)).level).toBe('high')
  })
})

describe('combineRisk — driver flags', () => {
  it('reports which inputs crossed their thresholds', () => {
    const r = combineRisk(fr(8), cvd('yellow'), triageBp(150, 95))
    expect(r.drivers).toEqual({ diabetes: true, cvd: true, bloodPressure: true })
  })
})
