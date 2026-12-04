import { describe, expect, it } from 'vitest'
import {
  cascadeCounts,
  careStage,
  isBpControlled,
  isUncontrolledOnTreatment,
  needsLinkage,
} from '../careCascade'
import { hasAnyOutcome, normaliseOutcomes } from '../outcomes'
import type { Assessment, DangerSignCheck } from '../types'
import type { Outcomes } from '../outcomes'

function visit(date: string, extra: Partial<Assessment> = {}): Assessment {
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
    combined_risk_level: 'low',
    referral_made: false,
    referral_facility: null,
    created_at: date,
    ...extra,
  }
}

describe('isBpControlled', () => {
  it('is controlled below 140/90', () => {
    expect(isBpControlled(visit('2026-01-01', { sbp: 139, dbp: 89 }))).toBe(true)
    expect(isBpControlled(visit('2026-01-01', { sbp: 120, dbp: 80 }))).toBe(true)
  })

  it('is uncontrolled at or above the threshold on either number', () => {
    expect(isBpControlled(visit('2026-01-01', { sbp: 140, dbp: 80 }))).toBe(false)
    expect(isBpControlled(visit('2026-01-01', { sbp: 120, dbp: 90 }))).toBe(false)
    expect(isBpControlled(visit('2026-01-01', { sbp: 160, dbp: 100 }))).toBe(false)
  })

  it('is null when BP was not measured', () => {
    expect(isBpControlled(visit('2026-01-01', { sbp: null, dbp: null }))).toBeNull()
    expect(isBpControlled(visit('2026-01-01', { sbp: 130, dbp: null }))).toBeNull()
  })
})

describe('careStage', () => {
  it('is screened with no referral or outcomes', () => {
    expect(careStage([visit('2026-01-01')])).toBe('screened')
    expect(careStage([])).toBe('screened')
  })

  it('is referred once a referral is made', () => {
    expect(careStage([visit('2026-01-01', { referral_made: true })])).toBe('referred')
  })

  it('is linked when the referral is completed, a dx is confirmed, or ever on meds', () => {
    const oc = (o: Outcomes) => ({ outcomes: o })
    expect(
      careStage([visit('2026-01-01', { referral_made: true, ...oc({ referralCompleted: true }) })]),
    ).toBe('linked')
    expect(careStage([visit('2026-01-01', oc({ confirmedHypertension: true }))])).toBe('linked')
  })

  it('is treated when the latest visit records current medication', () => {
    const h = [
      visit('2026-01-01', { referral_made: true }),
      visit('2026-03-01', { outcomes: { onBpMeds: true }, sbp: 150, dbp: 95 }),
    ]
    expect(careStage(h)).toBe('treated')
  })

  it('is controlled when on BP meds and latest BP is below 140/90', () => {
    const h = [
      visit('2026-01-01', { referral_made: true }),
      visit('2026-03-01', { outcomes: { onBpMeds: true }, sbp: 130, dbp: 82 }),
    ]
    expect(careStage(h)).toBe('controlled')
  })

  it('requires control on every treated condition', () => {
    // On both meds; BP controlled but diabetes not flagged controlled → treated.
    const h = [
      visit('2026-03-01', {
        outcomes: { onBpMeds: true, onDiabetesMeds: true, diabetesControlled: false },
        sbp: 130,
        dbp: 80,
      }),
    ]
    expect(careStage(h)).toBe('treated')
  })

  it('treats diabetes control via the clinician flag', () => {
    const h = [
      visit('2026-03-01', {
        outcomes: { onDiabetesMeds: true, diabetesControlled: true },
      }),
    ]
    expect(careStage(h)).toBe('controlled')
  })

  it('uses the LATEST visit for treatment/control (regression need not persist)', () => {
    const h = [
      visit('2026-03-01', { outcomes: { onBpMeds: true }, sbp: 130, dbp: 80 }),
      visit('2026-06-01', { outcomes: { onBpMeds: true }, sbp: 160, dbp: 100 }),
    ]
    expect(careStage(h)).toBe('treated') // latest is uncontrolled, but linkage history holds
  })
})

describe('needsLinkage', () => {
  it('flags a referred person who has not reached care', () => {
    expect(needsLinkage([visit('2026-01-01', { referral_made: true })])).toBe(true)
  })

  it('does not flag once linked or never referred', () => {
    expect(needsLinkage([visit('2026-01-01')])).toBe(false)
    expect(
      needsLinkage([
        visit('2026-01-01', { referral_made: true, outcomes: { referralCompleted: true } }),
      ]),
    ).toBe(false)
  })
})

describe('isUncontrolledOnTreatment', () => {
  it('flags on BP meds with a measured high BP', () => {
    expect(
      isUncontrolledOnTreatment([visit('2026-03-01', { outcomes: { onBpMeds: true }, sbp: 150, dbp: 95 })]),
    ).toBe(true)
  })

  it('flags on diabetes meds reported not controlled', () => {
    expect(
      isUncontrolledOnTreatment([
        visit('2026-03-01', { outcomes: { onDiabetesMeds: true, diabetesControlled: false } }),
      ]),
    ).toBe(true)
  })

  it('does not flag when controlled, or when BP is unknown', () => {
    expect(
      isUncontrolledOnTreatment([visit('2026-03-01', { outcomes: { onBpMeds: true }, sbp: 130, dbp: 80 })]),
    ).toBe(false)
    // On meds but BP not measured this visit → unknown, not flagged.
    expect(
      isUncontrolledOnTreatment([
        visit('2026-03-01', { outcomes: { onBpMeds: true }, sbp: null, dbp: null }),
      ]),
    ).toBe(false)
    // Not on any treatment.
    expect(isUncontrolledOnTreatment([visit('2026-03-01', { sbp: 160, dbp: 100 })])).toBe(false)
  })
})

describe('cascadeCounts', () => {
  it('produces a monotonic funnel and a BP control rate', () => {
    const histories: Assessment[][] = [
      [visit('2026-01-01')], // screened only
      [visit('2026-01-01', { referral_made: true })], // referred
      [visit('2026-01-01', { outcomes: { confirmedHypertension: true } })], // linked
      [visit('2026-03-01', { outcomes: { onBpMeds: true }, sbp: 150, dbp: 95 })], // treated, uncontrolled
      [visit('2026-03-01', { outcomes: { onBpMeds: true }, sbp: 130, dbp: 82 })], // controlled
    ]
    const c = cascadeCounts(histories)
    expect(c.screened).toBe(5)
    expect(c.referred).toBe(4) // all but screened-only
    expect(c.linked).toBe(3)
    expect(c.treated).toBe(2)
    expect(c.controlled).toBe(1)
    // Monotonic.
    expect(c.screened).toBeGreaterThanOrEqual(c.referred)
    expect(c.referred).toBeGreaterThanOrEqual(c.linked)
    expect(c.linked).toBeGreaterThanOrEqual(c.treated)
    expect(c.treated).toBeGreaterThanOrEqual(c.controlled)
    // 2 people on BP meds w/ measured BP; 1 controlled → 0.5.
    expect(c.bpControlRate).toBe(0.5)
  })

  it('reports a null control rate when nobody is on BP meds with a measured BP', () => {
    expect(cascadeCounts([[visit('2026-01-01')]]).bpControlRate).toBeNull()
  })

  it('ignores empty histories', () => {
    expect(cascadeCounts([[], [visit('2026-01-01')]]).screened).toBe(1)
  })
})

describe('outcomes persistence of new fields', () => {
  it('counts referralCompleted and diabetesControlled as meaningful', () => {
    expect(hasAnyOutcome({ referralCompleted: true })).toBe(true)
    expect(hasAnyOutcome({ diabetesControlled: false })).toBe(true)
    expect(normaliseOutcomes({ referralCompleted: true })).toEqual({ referralCompleted: true })
    expect(normaliseOutcomes({})).toBeUndefined()
  })
})

function danger(extra: Partial<DangerSignCheck> = {}): DangerSignCheck {
  return {
    id: 'd1',
    member_id: 'm1',
    chp_id: 'chp1',
    assessment_id: null,
    check_date: '2026-03-01T00:00:00.000Z',
    rules_version: 'test',
    pregnancy_status: 'not_applicable',
    sbp: null,
    dbp: null,
    glucose_value: null,
    glucose_unit: null,
    glucose_mmol: null,
    signs: ['foot_ulcer'],
    level: 'URGENT_REFERRAL',
    reasons: ['diabetic_foot'],
    source_ids: [],
    referral_facility: null,
    referral_outcome: 'pending',
    outcome_at: null,
    created_at: '2026-03-01T00:00:00.000Z',
    ...extra,
  }
}

describe('danger-sign checks in the cascade', () => {
  const screenedOnly = [visit('2026-01-01')]

  it('a danger-sign referral counts as referred and needs linkage', () => {
    expect(careStage(screenedOnly, [danger()])).toBe('referred')
    expect(needsLinkage(screenedOnly, [danger()])).toBe(true)
  })

  it('reached care counts as linked', () => {
    expect(careStage(screenedOnly, [danger({ referral_outcome: 'reached_care' })])).toBe('linked')
  })

  it('not reached stays referred; home follow-up is not a referral', () => {
    expect(careStage(screenedOnly, [danger({ referral_outcome: 'not_reached' })])).toBe('referred')
    expect(careStage(screenedOnly, [danger({ level: 'HOME_FOLLOW_UP', referral_outcome: 'not_referred' })])).toBe('screened')
  })

  it('never lowers a stage reached through visits', () => {
    const treated = [visit('2026-01-01', { outcomes: { onBpMeds: true } as Outcomes, sbp: 150, dbp: 95 })]
    expect(careStage(treated, [danger()])).toBe('treated')
  })

  it('works with danger checks only', () => {
    expect(careStage([], [danger()])).toBe('referred')
  })

  it('cascadeCounts aligns danger checks by person and stays monotonic', () => {
    const c = cascadeCounts(
      [screenedOnly, screenedOnly, [], []],
      [[danger()], [danger({ referral_outcome: 'reached_care' })], [danger()]],
    )
    expect(c.screened).toBe(3)
    expect(c.referred).toBe(3)
    expect(c.linked).toBe(1)
    expect(c.referred).toBeGreaterThanOrEqual(c.linked)
  })

  it('cascadeCounts without danger checks is unchanged', () => {
    expect(cascadeCounts([screenedOnly, []]).screened).toBe(1)
  })
})
