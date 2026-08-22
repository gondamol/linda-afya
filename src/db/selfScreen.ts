// Public self-screening — a person screens themselves on their own device.
// Stored LOCAL-ONLY (never synced, no PII leaves the device); the consumer can
// track their own trajectory over time and gets re-screen reminders. Reuses the
// exact same validated engine as the CHP tool.

import { db } from './db'
import { newId, nowIso } from './ids'
import { addMonthsIso } from './longitudinal'
import type { RiskBand } from '../scoring/perCondition'
import type { CvdColour, Sex } from '../scoring/types'

export interface SelfScreen {
  id: string
  created_at: string
  // --- Inputs the person entered ---
  dob: string
  sex: Sex
  weight: number
  height: number
  waist: number | null
  is_smoker: boolean
  has_diabetes: boolean
  on_antihypertensives: boolean
  history_high_glucose: boolean
  sbp: number | null
  dbp: number | null
  // --- Computed summary (for history/trends without recomputing) ---
  findrisc_score: number
  cvd_colour: CvdColour
  diabetes_band: RiskBand
  bp_band: RiskBand | null
  cvd_band: RiskBand
  /** Worst band across conditions — drives the re-screen reminder cadence. */
  worst_band: RiskBand
  /** When the person should screen again. */
  next_screen_at: string
}

/** Re-screen cadence (months) by the person's worst current band. */
const REMINDER_MONTHS: Record<RiskBand, number> = {
  low: 12,
  borderline: 6,
  raised: 3,
  high: 1,
  very_high: 1,
}

export function nextScreenDate(worst: RiskBand, fromIso: string = nowIso()): string {
  return addMonthsIso(fromIso, REMINDER_MONTHS[worst])
}

export type NewSelfScreen = Omit<SelfScreen, 'id' | 'created_at' | 'next_screen_at'>

export async function saveSelfScreen(input: NewSelfScreen): Promise<SelfScreen> {
  const created_at = nowIso()
  const record: SelfScreen = {
    ...input,
    id: newId(),
    created_at,
    next_screen_at: nextScreenDate(input.worst_band, created_at),
  }
  await db.selfScreens.add(record)
  return record
}

export function listSelfScreens(): Promise<SelfScreen[]> {
  return db.selfScreens.orderBy('created_at').reverse().toArray()
}

export function getSelfScreen(id: string): Promise<SelfScreen | undefined> {
  return db.selfScreens.get(id)
}

export async function latestSelfScreen(): Promise<SelfScreen | undefined> {
  const all = await db.selfScreens.orderBy('created_at').reverse().limit(1).toArray()
  return all[0]
}

export async function deleteSelfScreen(id: string): Promise<void> {
  await db.selfScreens.delete(id)
}
