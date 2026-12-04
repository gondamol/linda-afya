// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { combineRisk } from '../../../src/scoring/combined'
import { scoreCvd } from '../../../src/scoring/cvd'
import { evaluateDangerSigns } from '../../../src/scoring/dangerSigns'
import { findriscBand } from '../../../src/scoring/findrisc'
import { triageBp } from '../../../src/scoring/htn'
import { generate, snapshot } from '../src/generate'
import {
  AGE_BANDS,
  AGE_MIX,
  BMI_CATEGORY_PCT,
  DIABETES_PCT,
  MALE_SHARE,
  MEAN_SBP,
  MESSINESS,
  OVERWEIGHT_OR_OBESE_PCT,
  RAISED_BP_PCT,
  SMOKER_PCT,
  type Sex,
} from '../src/params'
import { expectedPrevalence, samplePerson } from '../src/population'
import { Rng } from '../src/rng'

const small = { seed: 7, members: 400 }

describe('reproducibility', () => {
  it('the same seed gives identical output', () => {
    expect(JSON.stringify(generate(small))).toBe(JSON.stringify(generate(small)))
  })

  it('a different seed gives different output', () => {
    expect(JSON.stringify(generate({ ...small, seed: 8 }).assessments)).not.toBe(JSON.stringify(generate(small).assessments))
  })

  it('turning messiness off leaves every untouched row identical', () => {
    const clean = generate({ ...small, messiness: false })
    const messy = generate(small)
    expect(messy.community_members).toEqual(clean.community_members)
    const touched = new Set(messy.issues.map((i) => i.row_id))
    const messyById = new Map(messy.assessments.map((a) => [a.id, a]))
    for (const a of clean.assessments) if (!touched.has(a.id)) expect(messyById.get(a.id)).toEqual(a)
  })

  it('rejects a follow-up period outside 12 to 24 months', () => {
    expect(() => generate({ ...small, months: 6 })).toThrow()
    expect(() => generate({ ...small, months: 30 })).toThrow()
  })
})

describe('calibration to Kenya STEPS 2015', () => {
  const N = 40_000
  const rng = new Rng(42)
  const people = Array.from({ length: N }, () => samplePerson(rng))
  const share = (f: (p: (typeof people)[number]) => boolean, of = people) => of.filter(f).length / of.length
  const bySex = (s: Sex) => people.filter((p) => p.sex === s)
  const ageTotal = AGE_BANDS.reduce((t, b) => t + AGE_MIX[b], 0)
  const mixMean = (value: (b: (typeof AGE_BANDS)[number]) => number) =>
    AGE_BANDS.reduce((t, b) => t + (AGE_MIX[b] / ageTotal) * value(b), 0)

  it('screens the STEPS sample mix of men and women', () => {
    expect(share((p) => p.sex === 'male')).toBeCloseTo(MALE_SHARE, 1)
  })

  it('raised blood pressure matches Table 3.8.6 over the screened mix', () => {
    expect(Math.abs(share((p) => p.raisedBp) - expectedPrevalence(RAISED_BP_PCT))).toBeLessThan(0.01)
    // And sits near the published weighted headline (23.8%); the gap is the
    // screened mix being the unweighted sample, which is older.
    expect(Math.abs(share((p) => p.raisedBp) - 0.238)).toBeLessThan(0.05)
  })

  it('diabetes matches Table 3.9.2', () => {
    expect(Math.abs(share((p) => p.glycaemia === 'diabetes') - expectedPrevalence(DIABETES_PCT))).toBeLessThan(0.003)
  })

  it('smoking matches Table 3.3.3 by sex', () => {
    for (const s of ['male', 'female'] as const) {
      expect(Math.abs(share((p) => p.smoker, bySex(s)) - mixMean((b) => SMOKER_PCT[s][b] / 100))).toBeLessThan(0.015)
    }
  })

  it('overweight or obese matches Table 3.8.2 by sex, near the Table 3.8.1 headline', () => {
    for (const s of ['male', 'female'] as const) {
      const expected = mixMean((b) => {
        const [u, n, o, ob] = BMI_CATEGORY_PCT[s][b]
        return (o + ob) / (u + n + o + ob)
      })
      const got = share((p) => p.bmi >= 25, bySex(s))
      expect(Math.abs(got - expected)).toBeLessThan(0.015)
      expect(Math.abs(got - OVERWEIGHT_OR_OBESE_PCT[s] / 100)).toBeLessThan(0.05)
    }
  })

  it('mean systolic BP is within 3 mmHg of Appendix Table B20 by sex', () => {
    for (const s of ['male', 'female'] as const) {
      const group = bySex(s)
      const mean = group.reduce((t, p) => t + (p.onBpMeds ? 0 : p.sbp), 0) / group.filter((p) => !p.onBpMeds).length
      expect(Math.abs(mean - mixMean((b) => MEAN_SBP[s][b]))).toBeLessThan(3)
    }
  })
})

describe('consistency with the app rules', () => {
  const ds = generate({ ...small, messiness: false })

  it('every risk level is what the app scoring gives for the recorded values', () => {
    const members = new Map(ds.community_members.map((m) => [m.id, m]))
    for (const a of ds.assessments) {
      const m = members.get(a.member_id)!
      const cvd = scoreCvd({ hasDiabetes: a.has_dm, sex: m.sex, isSmoker: a.is_smoker, ageYears: a.age_at_assessment, sbp: a.sbp! })
      expect(cvd.colour).toBe(a.cvd_risk_colour)
      const findrisc = { score: a.findrisc_score, band: findriscBand(a.findrisc_score), referForGlucoseTest: a.findrisc_score >= 7 }
      expect(combineRisk(findrisc, cvd, triageBp(a.sbp!, a.dbp!)).level).toBe(a.combined_risk_level)
      expect(a.referral_made).toBe(a.combined_risk_level !== 'low')
    }
  })

  it('every danger-sign referral level is what the app rules give', () => {
    expect(ds.danger_sign_checks.length).toBeGreaterThan(0)
    for (const c of ds.danger_sign_checks) {
      const r = evaluateDangerSigns({
        signs: Object.fromEntries(c.signs.map((s) => [s, true])),
        glucose: c.glucose_value !== null && c.glucose_unit ? { value: c.glucose_value, unit: c.glucose_unit } : null,
        sbp: c.sbp,
        dbp: c.dbp,
        pregnancyStatus: c.pregnancy_status,
      })
      expect(r.level).toBe(c.level)
    }
  })
})

describe('clean data integrity', () => {
  const ds = generate({ ...small, messiness: false, includePii: true })
  const ids = (rows: { id: string }[]) => new Set(rows.map((r) => r.id))

  it('links every row to an existing member, CHP and ward', () => {
    const members = ids(ds.community_members)
    const users = ids(ds.users)
    const wards = ids(ds.wards)
    for (const m of ds.community_members) {
      expect(users.has(m.chp_id)).toBe(true)
      expect(wards.has(m.ward_id!)).toBe(true)
    }
    for (const r of [...ds.assessments, ...ds.danger_sign_checks]) {
      expect(members.has(r.member_id)).toBe(true)
      expect(users.has(r.chp_id)).toBe(true)
    }
  })

  it('has plausible values, dates inside the study and no row before its own creation', () => {
    const { start } = ds.manifest.config
    for (const a of ds.assessments) {
      expect(a.sbp).toBeGreaterThanOrEqual(70)
      expect(a.sbp).toBeLessThanOrEqual(260)
      expect(a.dbp!).toBeLessThan(a.sbp!)
      expect(a.waist_cm).toBeGreaterThanOrEqual(50)
      expect(a.assessment_date >= start).toBe(true)
      expect(a.assessment_date < ds.manifest.exported_at).toBe(true)
      expect(a.updated_at >= a.created_at).toBe(true)
    }
    expect(ds.issues).toEqual([])
  })

  it('follows people over time: repeat visits, referrals and linkage', () => {
    const big = generate({ seed: 11, members: 1500, messiness: false })
    const visits = new Map<string, number>()
    for (const a of big.assessments) visits.set(a.member_id, (visits.get(a.member_id) ?? 0) + 1)
    const repeat = [...visits.values()].filter((n) => n > 1).length / big.community_members.length
    expect(repeat).toBeGreaterThan(0.5)
    expect(big.assessments.some((a) => a.outcomes?.referralCompleted === true)).toBe(true)
    expect(big.assessments.some((a) => a.outcomes?.referralCompleted === false)).toBe(true)
    expect(big.danger_sign_checks.some((c) => c.glucose_value !== null)).toBe(true)
  })
})

describe('fake identities only', () => {
  const ds = generate({ ...small, includePii: true })

  it('uses obviously fake names, phones and study ids, and no GPS', () => {
    for (const u of ds.users) {
      expect(u.name).toMatch(/^(CHP \d{3}|Supervisor \d{2})$/)
      expect(u.phone).toMatch(/^\+254700[12]00\d{3}$/)
    }
    for (const m of ds.community_members) {
      expect(m.study_id).toMatch(/^SYN-\d{6}$/)
      expect(m.gps_lat).toBeNull()
      expect(m.gps_lng).toBeNull()
    }
    for (const p of ds.member_pii!) {
      expect(p.name).toMatch(/^Member \d{5}$/)
      expect(p.phone).toMatch(/^\+2547000\d{5}$/)
    }
    expect(ds.wards.every((w) => /^Ward \d{2}$/.test(w.name) && w.county === 'Synthetic County')).toBe(true)
  })

  it('leaves member PII out unless asked (it never syncs in the real app)', () => {
    expect(generate(small).member_pii).toBeUndefined()
  })
})

describe('planted data problems', () => {
  const ds = generate({ seed: 3, members: 3000 })
  const count = (k: string) => ds.issues.filter((i) => i.kind === k).length
  const visits = ds.assessments.length

  it('plants each kind of problem at roughly its configured rate', () => {
    const near = (k: string, rate: number) => {
      const got = count(k) / visits
      expect(got, k).toBeGreaterThan(rate * 0.4)
      expect(got, k).toBeLessThan(rate * 2)
    }
    near('duplicate_visit', MESSINESS.duplicateVisit)
    near('missing_bp', MESSINESS.missingBp)
    near('late_sync', MESSINESS.lateSync)
    near('waist_in_inches', MESSINESS.waistInInches)
    for (const k of ['impossible_bp', 'swapped_bp', 'orphan_assessment', 'future_date']) expect(count(k), k).toBeGreaterThan(0)
  })

  it('logs every problem against a row in the export (or says it has not synced)', () => {
    const present = new Set([...ds.assessments, ...ds.danger_sign_checks].map((r) => r.id))
    for (const i of ds.issues) {
      if (i.kind === 'late_sync' && i.detail === 'not yet synced at export') expect(present.has(i.row_id)).toBe(false)
      else if (present.has(i.row_id) === false) {
        // A row can carry two issues; it is missing only if its sync was late.
        expect(ds.issues.some((j) => j.row_id === i.row_id && j.detail === 'not yet synced at export')).toBe(true)
      }
    }
    expect(ds.manifest.not_yet_synced).toBeGreaterThan(0)
  })

  it('later snapshots contain every row of earlier ones (for incremental loads)', () => {
    const early = snapshot(ds, '2025-06-01T00:00:00.000Z')
    const late = snapshot(ds, '2025-12-01T00:00:00.000Z')
    const lateIds = new Set(late.assessments.map((a) => a.id))
    expect(early.assessments.length).toBeGreaterThan(0)
    expect(early.assessments.length).toBeLessThan(late.assessments.length)
    for (const a of early.assessments) expect(lateIds.has(a.id)).toBe(true)
  })
})
