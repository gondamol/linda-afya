import { describe, expect, it } from 'vitest'
import { aggregate, demoAggregate, suppress, MIN_CELL, DEMO_WARDS } from '../demoData'
import type { DemoWard, WardTotals } from '../demoData'

describe('suppress (small-cell)', () => {
  it('hides counts below MIN_CELL and keeps the rest', () => {
    expect(suppress(MIN_CELL - 1)).toBeNull()
    expect(suppress(0)).toBeNull()
    expect(suppress(MIN_CELL)).toBe(MIN_CELL)
    expect(suppress(820)).toBe(820)
  })
})

describe('demoAggregate', () => {
  const a = demoAggregate()

  it('sums screened across wards', () => {
    expect(a.screened).toBe(DEMO_WARDS.reduce((s, w) => s + w.screened, 0))
  })

  it('produces a monotonic care-cascade funnel', () => {
    expect(a.cascade.screened).toBeGreaterThanOrEqual(a.cascade.referred)
    expect(a.cascade.referred).toBeGreaterThanOrEqual(a.cascade.linked)
    expect(a.cascade.linked).toBeGreaterThanOrEqual(a.cascade.treated)
    expect(a.cascade.treated).toBeGreaterThanOrEqual(a.cascade.controlled)
  })

  it('reports a BP control rate between 0 and 1', () => {
    expect(a.bpControlRate).not.toBeNull()
    expect(a.bpControlRate!).toBeGreaterThan(0)
    expect(a.bpControlRate!).toBeLessThanOrEqual(1)
  })

  it('suppresses the tiny ward tile but still counts it in the totals', () => {
    const sega = a.wardTiles.find((w) => w.ward === 'Sega')!
    expect(sega.screened).toBeNull() // 7 < 10 → hidden
    expect(sega.highPct).toBeNull()
    // ...but the aggregate still includes those 7.
    const tilesShown = a.wardTiles.filter((w) => w.screened != null).length
    expect(tilesShown).toBe(DEMO_WARDS.length - 1)
  })

  it('risk bands sum to the screened total', () => {
    expect(a.bands.low + a.bands.elevated + a.bands.high).toBe(a.screened)
  })
})

describe('aggregate (live feed path)', () => {
  it('uses provided totals for headline/cascade while tiles come from wards', () => {
    // Server sends only the visible (>=10) ward, but totals over ALL wards
    // (including a suppressed small ward) so headline figures stay accurate.
    const visibleWards: DemoWard[] = [
      { ward: 'Karemo', subCounty: 'Alego', screened: 300, elevated: 50, high: 30, referred: 80, linked: 60, treated: 40, controlled: 22, remission: 5 },
    ]
    const totals: WardTotals = {
      screened: 307, // 300 visible + 7 hidden small-ward
      elevated: 51,
      high: 31,
      referred: 82,
      linked: 61,
      treated: 41,
      controlled: 22,
      remission: 5,
    }
    const out = aggregate(visibleWards, 12, totals, 2 /* wardsSeen incl. the hidden ward */)
    // headline/cascade reflect the grand totals (incl. the hidden ward)...
    expect(out.screened).toBe(307)
    expect(out.cascade.referred).toBe(82)
    expect(out.wards).toBe(2)
    expect(out.chps).toBe(12)
    // ...but only the visible ward is tiled (no small cell leaks)
    expect(out.wardTiles).toHaveLength(1)
    expect(out.wardTiles[0].screened).toBe(300)
  })
})
