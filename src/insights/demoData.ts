// Public insights dashboard data. The /insights page is public (no login), so a
// fresh visitor's device has no cohort to show — we render a clearly-labelled,
// de-identified DEMO dataset of realistic Siaya/Kisumu figures until a governed
// real-data aggregate feed is approved (see docs/DATA_GOVERNANCE.md). All public
// figures obey SMALL-CELL SUPPRESSION: any per-ward count below MIN_CELL is
// hidden to prevent re-identification.

import { SMALL_CELL_MIN, suppress } from '../indicators/definitions'

/** Minimum cell size for any published per-ward count (Kenya DPA 2019 posture).
 *  Defined once in src/indicators/definitions.json (shared with analytics/). */
export const MIN_CELL = SMALL_CELL_MIN

/** Suppress a small cell: returns null when n < MIN_CELL, else n. */
export { suppress }

export interface DemoWard {
  ward: string
  subCounty: string
  screened: number
  elevated: number
  high: number
  referred: number
  linked: number
  treated: number
  controlled: number
  remission: number
}

// Illustrative figures only — NOT real patient data. Internally consistent: the
// cascade is monotonic per ward (screened >= referred >= linked >= treated >=
// controlled) and elevated + high <= screened. "Sega" is intentionally tiny to
// demonstrate small-cell suppression in the ward tiles.
export const DEMO_WARDS: DemoWard[] = [
  { ward: 'Karemo', subCounty: 'Alego Usonga', screened: 820, elevated: 150, high: 85, referred: 210, linked: 160, treated: 120, controlled: 64, remission: 9 },
  { ward: "Nyang'oma", subCounty: 'Bondo', screened: 610, elevated: 110, high: 60, referred: 150, linked: 110, treated: 82, controlled: 45, remission: 7 },
  { ward: 'Yala Township', subCounty: 'Gem', screened: 540, elevated: 96, high: 52, referred: 130, linked: 95, treated: 70, controlled: 38, remission: 6 },
  { ward: 'Ukwala', subCounty: 'Ugenya', screened: 470, elevated: 88, high: 47, referred: 118, linked: 84, treated: 60, controlled: 31, remission: 4 },
  { ward: 'Usigu', subCounty: 'Bondo', screened: 290, elevated: 52, high: 28, referred: 70, linked: 50, treated: 36, controlled: 18, remission: 3 },
  { ward: 'Sega', subCounty: 'Ugenya', screened: 7, elevated: 1, high: 1, referred: 3, linked: 2, treated: 1, controlled: 0, remission: 0 },
]

export const DEMO_CHPS = 42

export interface WardTile {
  ward: string
  subCounty: string
  /** Suppressed (null) when the ward cohort is below MIN_CELL. */
  screened: number | null
  /** Share at high risk, only when the ward is large enough to publish. */
  highPct: number | null
}

export interface InsightsAggregate {
  screened: number
  chps: number
  wards: number
  elevatedPct: number
  highPct: number
  remission: number
  /** Combined-risk distribution counts (low / elevated / high). */
  bands: { low: number; elevated: number; high: number }
  /** Care cascade funnel (monotonic). */
  cascade: { screened: number; referred: number; linked: number; treated: number; controlled: number }
  /** Controlled among those on treatment (0–1), or null if none treated. */
  bpControlRate: number | null
  /** Per-ward tiles with small-cell suppression applied. */
  wardTiles: WardTile[]
}

/** Grand totals across all wards (incl. small cells) — used for headline/cascade
 *  numbers so they stay accurate even when small wards are suppressed in tiles. */
export interface WardTotals {
  screened: number
  elevated: number
  high: number
  referred: number
  linked: number
  treated: number
  controlled: number
  remission: number
}

function sumWards(wards: DemoWard[]): WardTotals {
  return wards.reduce<WardTotals>(
    (a, w) => ({
      screened: a.screened + w.screened,
      elevated: a.elevated + w.elevated,
      high: a.high + w.high,
      referred: a.referred + w.referred,
      linked: a.linked + w.linked,
      treated: a.treated + w.treated,
      controlled: a.controlled + w.controlled,
      remission: a.remission + w.remission,
    }),
    { screened: 0, elevated: 0, high: 0, referred: 0, linked: 0, treated: 0, controlled: 0, remission: 0 },
  )
}

/**
 * Build the de-identified dashboard aggregate from per-ward rows.
 * - Headline/bands/cascade come from `totals` (defaults to the sum of `wards`).
 *   For the LIVE feed the server passes totals over ALL wards while sending only
 *   wards with screened ≥ MIN_CELL, so small cells never leak yet headline
 *   figures stay accurate.
 * - Ward tiles apply small-cell suppression defensively.
 * - `wardsSeen` is the true ward count (may exceed the tiles shown).
 */
export function aggregate(
  wards: DemoWard[],
  chps: number,
  totals?: WardTotals,
  wardsSeen?: number,
): InsightsAggregate {
  const t = totals ?? sumWards(wards)
  return {
    screened: t.screened,
    chps,
    wards: wardsSeen ?? wards.length,
    elevatedPct: t.screened ? t.elevated / t.screened : 0,
    highPct: t.screened ? t.high / t.screened : 0,
    remission: t.remission,
    bands: { low: Math.max(0, t.screened - t.elevated - t.high), elevated: t.elevated, high: t.high },
    cascade: {
      screened: t.screened,
      referred: t.referred,
      linked: t.linked,
      treated: t.treated,
      controlled: t.controlled,
    },
    bpControlRate: t.treated ? t.controlled / t.treated : null,
    wardTiles: wards.map((w) => ({
      ward: w.ward,
      subCounty: w.subCounty,
      screened: suppress(w.screened),
      highPct: w.screened >= MIN_CELL ? w.high / w.screened : null,
    })),
  }
}

/** Compute the de-identified aggregate for the public dashboard from the demo set. */
export function demoAggregate(): InsightsAggregate {
  return aggregate(DEMO_WARDS, DEMO_CHPS)
}
