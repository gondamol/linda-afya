import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { buildAssessmentsCsv } from '../export'
import { db } from '../db'
import { createMember, saveAssessment } from '../repo'

beforeEach(async () => {
  await db.delete()
  await db.open()
})

describe('buildAssessmentsCsv — de-identification', () => {
  it('includes the study_id but never the member name or phone', async () => {
    const m = await createMember({
      study_id: 'STUDY-042',
      chp_id: 'chp1',
      dob: '1970-01-01',
      sex: 'female',
      ward_id: null,
      name: 'Member 00201', // PII — must NOT appear
      phone: '0700000123', // PII — must NOT appear
      consented: true,
    })
    await saveAssessment({
      member_id: m.id,
      chp_id: 'chp1',
      findrisc_score: 9,
      cvd_risk_colour: 'yellow',
      combined_risk_level: 'elevated',
      sbp: 145,
      dbp: 88,
      has_dm: false,
      is_smoker: false,
      bmi: 28.3,
      waist_cm: 90,
      age_at_assessment: 56,
      referral_made: true,
      referral_facility: 'Siaya County Referral',
      risk_factors: { alcohol: 'weekly', insurance: 'none', residenceType: 'urban' },
    })

    const csv = await buildAssessmentsCsv()
    const [header, row] = csv.trim().split('\n')
    expect(header).toContain('study_id')
    expect(header).toContain('alcohol')
    expect(header).toContain('insurance')
    expect(header).toContain('migrated_rural_to_urban')
    expect(row).toContain('STUDY-042')
    expect(row).toContain('elevated')
    expect(row).toContain('weekly') // captured risk factor
    expect(csv).not.toContain('Member 00201')
    expect(csv).not.toContain('0700000123')
    // One header + one data row.
    expect(csv.trim().split('\n')).toHaveLength(2)
  })

  it('includes de-identified clinical outcomes and the follow-up date', async () => {
    const m = await createMember({
      study_id: 'STUDY-099',
      chp_id: 'chp1',
      dob: '1965-01-01',
      sex: 'male',
      ward_id: null,
      name: 'Outcome Person',
      phone: null,
      consented: true,
    })
    await saveAssessment({
      member_id: m.id,
      chp_id: 'chp1',
      findrisc_score: 12,
      cvd_risk_colour: 'orange',
      combined_risk_level: 'high',
      sbp: 160,
      dbp: 100,
      has_dm: true,
      is_smoker: false,
      bmi: 31,
      waist_cm: 102,
      age_at_assessment: 61,
      referral_made: true,
      referral_facility: null,
      outcomes: {
        confirmedDiabetes: true,
        onDiabetesMeds: true,
        adherence: 'poor',
        complications: { foot: true },
        htnRemission: true,
      },
      next_followup_at: '2026-07-13T09:00:00.000Z',
    })

    const csv = await buildAssessmentsCsv()
    const [header, row] = csv.trim().split('\n')
    expect(header).toContain('confirmed_diabetes')
    expect(header).toContain('comp_foot')
    expect(header).toContain('htn_remission')
    expect(header).toContain('next_followup_at')
    const cells = header.split(',')
    const val = (col: string) => row.split(',')[cells.indexOf(col)]
    expect(val('confirmed_diabetes')).toBe('true')
    expect(val('adherence')).toBe('poor')
    expect(val('comp_foot')).toBe('true')
    expect(val('htn_remission')).toBe('true')
    expect(val('next_followup_at')).toContain('2026-07-13')
  })
})
