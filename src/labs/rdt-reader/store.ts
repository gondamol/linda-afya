// Readings the CHP confirmed or overrode, kept on this device only. Results
// only: the photo is never stored, uploaded or synced.

import { STORAGE_KEYS } from '../../lib/storageKeys'
import type { StripReading } from './types'

export interface SavedStripReading {
  id: string
  savedAt: string
  /** What the reader suggested. */
  suggested: StripReading
  suggestedConfidence: 'high' | 'low'
  /** What the CHP decided, which is what counts. */
  confirmed: StripReading
  overridden: boolean
  source: 'sample' | 'photo'
}

export function loadReadings(): SavedStripReading[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.labsRdtReadings) ?? '[]') as SavedStripReading[]
  } catch {
    return []
  }
}

export function saveReading(r: Omit<SavedStripReading, 'id' | 'savedAt'>): SavedStripReading {
  const row: SavedStripReading = { ...r, id: crypto.randomUUID(), savedAt: new Date().toISOString() }
  localStorage.setItem(STORAGE_KEYS.labsRdtReadings, JSON.stringify([row, ...loadReadings()].slice(0, 200)))
  return row
}
