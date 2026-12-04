import { describe, expect, it } from 'vitest'
import defs from '../definitions.json'
import { BP_CONTROL, INDICATORS, SMALL_CELL_MIN, suppress } from '../definitions'
import { BP_CONTROL_DBP, BP_CONTROL_SBP } from '../../db/careCascade'
import { MIN_CELL } from '../../insights/demoData'
import { PLAUSIBLE } from '../../scoring/dangerSigns'

// definitions.json is the single source shared with analytics/ (Python reads
// the same file). These checks stop the app drifting from it.
describe('shared indicator definitions', () => {
  it('drive the care-cascade BP-control threshold and small-cell suppression', () => {
    expect([BP_CONTROL_SBP, BP_CONTROL_DBP]).toEqual([BP_CONTROL.sbpLt, BP_CONTROL.dbpLt])
    expect([BP_CONTROL_SBP, BP_CONTROL_DBP]).toEqual([140, 90])
    expect(MIN_CELL).toBe(SMALL_CELL_MIN)
    expect(suppress(SMALL_CELL_MIN - 1)).toBeNull()
    expect(suppress(SMALL_CELL_MIN)).toBe(SMALL_CELL_MIN)
  })

  it('use the same plausibility ranges as the danger-sign rules', () => {
    expect(defs.plausible.sbp).toEqual([PLAUSIBLE.sbpMin, PLAUSIBLE.sbpMax])
    expect(defs.plausible.dbp).toEqual([PLAUSIBLE.dbpMin, PLAUSIBLE.dbpMax])
    expect(defs.plausible.glucose_mmol).toEqual([PLAUSIBLE.glucoseMmolMin, PLAUSIBLE.glucoseMmolMax])
  })

  it('define every indicator once, with a numerator', () => {
    const ids = INDICATORS.map((i) => i.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const i of INDICATORS) expect(i.numerator.length).toBeGreaterThan(10)
  })

  it('/api/insights takes its threshold from the shared file', async () => {
    const { readFileSync } = await import('node:fs')
    const src = readFileSync('api/insights.ts', 'utf8')
    expect(src).toMatch(/const MIN_CELL = SMALL_CELL_MIN/)
  })
})
