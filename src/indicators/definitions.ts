// Typed view of definitions.json, the single source of indicator definitions
// shared by the app, /api/insights and the analytics pipeline (analytics/).

import defs from './definitions.json' with { type: 'json' }

export interface IndicatorDefinition {
  id: string
  name: string
  numerator: string
  denominator: string | null
  unit: string
}

export const INDICATORS_VERSION: string = defs.version
/** Small-cell suppression: counts below this are never shown or exported. */
export const SMALL_CELL_MIN: number = defs.small_cell_min
/** WHO HEARTS BP-control threshold: controlled = SBP < 140 and DBP < 90. */
export const BP_CONTROL = { sbpLt: defs.bp_control.sbp_lt, dbpLt: defs.bp_control.dbp_lt } as const
export const INDICATORS: readonly IndicatorDefinition[] = defs.indicators

/** Suppress a small cell: null when n < SMALL_CELL_MIN. */
export function suppress(n: number): number | null {
  return n < SMALL_CELL_MIN ? null : n
}
