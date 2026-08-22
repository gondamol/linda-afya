import { describe, expect, it } from 'vitest'
import {
  addMonthsIso,
  buildTrajectory,
  computeNextFollowup,
  daysUntil,
  followupStatus,
  isInRemission,
  latestAssessment,
  memberNextFollowup,
  riskTrend,
} from '../longitudinal'
import { hasAnyComplication, hasAnyOutcome, isRemissionFlagged, normaliseOutcomes } from '../outcomes'
import type { Assessment } from '../types'
import type { CombinedRiskLevel } from '../../scoring/types'

function visit(date: string, level: CombinedRiskLevel, extra: Partial<Assessment> = {}): Assessment {
  return {
    id: `a-${date}`,
    member_id: 'm1',
    chp_id: 'chp1',
    assessment_date: date,
    instrument_version: 'test',
    findrisc_score: 6,
    cvd_risk_colour: 'green',
    sbp: 120,
    dbp: 78,
    has_dm: false,
    is_smoker: false,
    bmi: 25,
    waist_cm: 85,
    age_at_assessment: 50,
    combined_risk_level: level,
    referral_made: false,
    referral_facility: null,
    created_at: date,
    ...extra,
  }
}

describe('follow-up cadence', () => {
  it('uses 12 / 3 / 1 months by risk level', () => {
    const from = '2026-01-01T00:00:00.000Z'
    expect(computeNextFollowup('low', from)).toBe(addMonthsIso(from, 12))
    expect(computeNextFollowup('elevated', from)).toBe(addMonthsIso(from, 3))
    expect(computeNextFollowup('high', from)).toBe(addMonthsIso(from, 1))
  })

  it('classifies overdue / due_soon / scheduled / none', () => {
    const now = new Date('2026-06-13T00:00:00.000Z')
    expect(followupStatus('2026-06-01T00:00:00.000Z', now)).toBe('overdue')
    expect(followupStatus('2026-06-20T00:00:00.000Z', now)).toBe('due_soon')
    expect(followupStatus('2026-12-01T00:00:00.000Z', now)).toBe('scheduled')
    expect(followupStatus(null, now)).toBe('none')
  })

  it('daysUntil is negative when overdue', () => {
    const now = new Date('2026-06-13T00:00:00.000Z')
    expect(daysUntil('2026-06-03T00:00:00.000Z', now)).toBe(-10)
    expect(daysUntil('2026-06-23T00:00:00.000Z', now)).toBe(10)
  })

  it('memberNextFollowup prefers an explicit override, else derives from the latest visit', () => {
    const derived = memberNextFollowup([visit('2026-01-01T00:00:00.000Z', 'high')])
    expect(derived).toBe(addMonthsIso('2026-01-01T00:00:00.000Z', 1))

    const override = '2026-09-09T00:00:00.000Z'
    const explicit = memberNextFollowup([
      visit('2026-01-01T00:00:00.000Z', 'high', { next_followup_at: override }),
    ])
    expect(explicit).toBe(override)
  })

  it('derives from the LATEST visit when there are several', () => {
    const next = memberNextFollowup([
      visit('2026-01-01T00:00:00.000Z', 'high'),
      visit('2026-05-01T00:00:00.000Z', 'low'),
    ])
    expect(next).toBe(addMonthsIso('2026-05-01T00:00:00.000Z', 12))
  })
})

describe('latestAssessment', () => {
  it('returns the most recent by date', () => {
    const latest = latestAssessment([
      visit('2026-01-01T00:00:00.000Z', 'low'),
      visit('2026-03-01T00:00:00.000Z', 'high'),
      visit('2026-02-01T00:00:00.000Z', 'elevated'),
    ])
    expect(latest?.assessment_date.slice(0, 10)).toBe('2026-03-01')
  })

  it('returns undefined for an empty history', () => {
    expect(latestAssessment([])).toBeUndefined()
  })
})

describe('riskTrend', () => {
  it('reports single for one visit', () => {
    expect(riskTrend([visit('2026-01-01T00:00:00.000Z', 'high')])).toBe('single')
  })
  it('improved when latest is lower risk than first', () => {
    expect(
      riskTrend([
        visit('2026-01-01T00:00:00.000Z', 'high'),
        visit('2026-04-01T00:00:00.000Z', 'low'),
      ]),
    ).toBe('improved')
  })
  it('worsened when latest is higher risk than first', () => {
    expect(
      riskTrend([
        visit('2026-01-01T00:00:00.000Z', 'low'),
        visit('2026-04-01T00:00:00.000Z', 'elevated'),
      ]),
    ).toBe('worsened')
  })
  it('stable when first and latest match (order-independent)', () => {
    expect(
      riskTrend([
        visit('2026-04-01T00:00:00.000Z', 'elevated'),
        visit('2026-01-01T00:00:00.000Z', 'elevated'),
      ]),
    ).toBe('stable')
  })
})

describe('buildTrajectory', () => {
  it('returns an oldest-first series of the key metrics', () => {
    const traj = buildTrajectory([
      visit('2026-03-01T00:00:00.000Z', 'low', { findrisc_score: 4, bmi: 23 }),
      visit('2026-01-01T00:00:00.000Z', 'high', { findrisc_score: 10, bmi: 29 }),
    ])
    expect(traj.map((p) => p.date.slice(0, 10))).toEqual(['2026-01-01', '2026-03-01'])
    expect(traj.map((p) => p.findrisc)).toEqual([10, 4])
    expect(traj.map((p) => p.level)).toEqual(['high', 'low'])
  })
})

describe('remission (explicit flag only)', () => {
  it('counts only the latest visit flag, not a derived risk drop', () => {
    // Risk dropped high→low but no flag → NOT remission under the agreed rule.
    expect(
      isInRemission([
        visit('2026-01-01T00:00:00.000Z', 'high'),
        visit('2026-06-01T00:00:00.000Z', 'low'),
      ]),
    ).toBe(false)

    // Explicit flag on the latest visit → remission.
    expect(
      isInRemission([
        visit('2026-01-01T00:00:00.000Z', 'high'),
        visit('2026-06-01T00:00:00.000Z', 'low', { outcomes: { diabetesRemission: true } }),
      ]),
    ).toBe(true)
  })
})

describe('outcomes helpers', () => {
  it('hasAnyOutcome detects any filled field including complications', () => {
    expect(hasAnyOutcome(undefined)).toBe(false)
    expect(hasAnyOutcome({})).toBe(false)
    expect(hasAnyOutcome({ confirmedDiabetes: false })).toBe(true) // explicit "no" still counts
    expect(hasAnyOutcome({ complications: { foot: true } })).toBe(true)
  })

  it('hasAnyComplication and isRemissionFlagged', () => {
    expect(hasAnyComplication({ eye: false, foot: false })).toBe(false)
    expect(hasAnyComplication({ eye: true })).toBe(true)
    expect(isRemissionFlagged({ htnRemission: true })).toBe(true)
    expect(isRemissionFlagged({})).toBe(false)
  })

  it('normaliseOutcomes drops empty complications and returns undefined when empty', () => {
    expect(normaliseOutcomes({})).toBeUndefined()
    expect(normaliseOutcomes({ complications: { foot: false } })).toBeUndefined()
    const out = normaliseOutcomes({ confirmedHypertension: true, complications: { foot: false } })
    expect(out).toEqual({ confirmedHypertension: true })
  })
})
