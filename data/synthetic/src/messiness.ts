// Realistic data problems, planted on purpose so the pipeline's cleaning and
// quality checks have something real to catch. Every change is logged in
// `issues` with the affected row, so tests can check what was caught.

import type { Assessment, DangerSignCheck } from '../../../src/db/types'
import { MGDL_PER_MMOL } from '../../../src/scoring/dangerSigns'
import { MESSINESS } from './params'
import type { Rng } from './rng'

type Synced<T> = T & { updated_at: string }

export type IssueKind =
  | 'duplicate_visit'
  | 'impossible_bp'
  | 'swapped_bp'
  | 'missing_bp'
  | 'waist_in_inches'
  | 'glucose_unit_mislabel'
  | 'late_sync'
  | 'orphan_assessment'
  | 'future_date'

export interface PlantedIssue {
  table: 'assessments' | 'danger_sign_checks'
  row_id: string
  kind: IssueKind
  detail: string
}

const DAY = 86_400_000
const iso = (ms: number) => new Date(ms).toISOString()

export function applyMessiness(
  rng: Rng,
  data: { assessments: Synced<Assessment>[]; checks: Synced<DangerSignCheck>[] },
  exportMs: number,
): { assessments: Synced<Assessment>[]; checks: Synced<DangerSignCheck>[]; issues: PlantedIssue[] } {
  const issues: PlantedIssue[] = []
  const log = (table: PlantedIssue['table'], row_id: string, kind: IssueKind, detail: string) =>
    issues.push({ table, row_id, kind, detail })

  const assessments: Synced<Assessment>[] = []
  for (const original of data.assessments) {
    const a: Synced<Assessment> = { ...original }

    // At most one value problem per row, so each is attributable.
    const r = rng.next()
    let edge = 0
    const hit = (rate: number) => r >= edge && r < (edge += rate)
    if (a.sbp !== null && a.dbp !== null && hit(MESSINESS.impossibleBp)) {
      const before = a.sbp
      a.sbp = rng.chance(0.5) ? a.sbp * 10 : Math.floor(a.sbp / 10)
      log('assessments', a.id, 'impossible_bp', `sbp ${before} -> ${a.sbp}`)
    } else if (a.sbp !== null && a.dbp !== null && hit(MESSINESS.swappedBp)) {
      ;[a.sbp, a.dbp] = [a.dbp, a.sbp]
      log('assessments', a.id, 'swapped_bp', `sbp/dbp entered as ${a.sbp}/${a.dbp}`)
    } else if (hit(MESSINESS.missingBp)) {
      a.sbp = null
      a.dbp = null
      log('assessments', a.id, 'missing_bp', 'sbp and dbp missing')
    } else if (hit(MESSINESS.waistInInches)) {
      const cm = a.waist_cm
      a.waist_cm = Math.round((cm / 2.54) * 10) / 10
      log('assessments', a.id, 'waist_in_inches', `waist ${cm} cm saved as ${a.waist_cm}`)
    } else if (hit(MESSINESS.futureDate)) {
      const shift = rng.uniform(30, 365) * DAY
      a.assessment_date = iso(Date.parse(a.assessment_date) + shift)
      a.created_at = a.assessment_date
      log('assessments', a.id, 'future_date', 'phone clock ahead: visit dated after it reached the server')
    }

    if (rng.chance(MESSINESS.orphanAssessment)) {
      a.member_id = rng.uuid()
      log('assessments', a.id, 'orphan_assessment', 'member record never synced')
    }
    if (rng.chance(MESSINESS.lateSync)) {
      a.updated_at = iso(Date.parse(original.created_at) + rng.uniform(30, 120) * DAY)
      log('assessments', a.id, 'late_sync', Date.parse(a.updated_at) > exportMs ? 'not yet synced at export' : 'synced 30-120 days late')
    }
    assessments.push(a)

    if (rng.chance(MESSINESS.duplicateVisit)) {
      const shift = rng.uniform(1, 10) * 60_000
      const dup: Synced<Assessment> = {
        ...a,
        id: rng.uuid(),
        assessment_date: iso(Date.parse(a.assessment_date) + shift),
        created_at: iso(Date.parse(a.created_at) + shift),
        updated_at: iso(Date.parse(a.updated_at) + shift),
      }
      assessments.push(dup)
      log('assessments', dup.id, 'duplicate_visit', `copy of ${a.id}`)
      // A copy of an unsynced visit (or one shifted past the export) is unsynced too.
      if (Date.parse(dup.updated_at) > exportMs) log('assessments', dup.id, 'late_sync', 'not yet synced at export')
    }
  }

  const checks = data.checks.map((original) => {
    const c: Synced<DangerSignCheck> = { ...original }
    if (c.glucose_value !== null && c.glucose_unit === 'mmol/L' && rng.chance(MESSINESS.glucoseUnitMislabel)) {
      // Meter set to mg/dL, CHP picked mmol/L: the number is mg/dL.
      const mgdl = Math.round(c.glucose_value * MGDL_PER_MMOL)
      c.glucose_value = mgdl
      c.glucose_mmol = mgdl
      log('danger_sign_checks', c.id, 'glucose_unit_mislabel', `mg/dL value ${mgdl} saved as mmol/L`)
    }
    return c
  })

  return { assessments, checks, issues }
}
