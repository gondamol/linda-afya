import { useMemo, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { guidanceEngine } from '../../ai/guidance'
import { enrichGuidance, type LlmResult } from '../../ai/llm'
import { ageFromDob, isoToLocalInput, localInputToIso, nowLocalInput } from '../../db/ids'
import { computeNextFollowup } from '../../db/longitudinal'
import { BP_CONTROL_DBP, BP_CONTROL_SBP } from '../../db/careCascade'
import { normaliseOutcomes } from '../../db/outcomes'
import { createMember, saveAssessment } from '../../db/repo'
import { normaliseRiskFactors } from '../../db/riskFactors'
import { useI18n } from '../../i18n/I18nContext'
import type { StringKey } from '../../i18n/strings'
import { scoreCvd } from '../../scoring/cvd'
import { combineRisk } from '../../scoring/combined'
import { bmiFromMeasurements, scoreFindrisc } from '../../scoring/findrisc'
import { triageBp } from '../../scoring/htn'
import type { CombinedRiskLevel, FindriscBand, Sex } from '../../scoring/types'
import { CombinedBanner, CvdBadge } from '../RiskBadge'
import { RiskLenses } from '../RiskLenses'
import type { WizardState } from './types'
import { Ico } from '../Ico'

const FINDRISC_LABEL: Record<FindriscBand, StringKey> = {
  low: 'findrisc_low',
  slightly_elevated: 'findrisc_slightly_elevated',
  moderate: 'findrisc_moderate',
  high: 'findrisc_high',
}
const LEVEL_TITLE: Record<CombinedRiskLevel, StringKey> = {
  low: 'combined_low',
  elevated: 'combined_elevated',
  high: 'combined_high',
}
const LEVEL_ACTION: Record<CombinedRiskLevel, StringKey> = {
  low: 'action_low',
  elevated: 'action_elevated',
  high: 'action_high',
}
const HTN_LABEL: Record<string, StringKey> = {
  normal: 'htn_normal',
  elevated: 'htn_elevated',
  stage1: 'htn_stage1',
  stage2: 'htn_stage2',
  crisis: 'htn_crisis',
}
// Category-specific BP guidance shown under the HTN card.
const HTN_ADVICE: Partial<Record<string, StringKey>> = {
  stage1: 'htn_advice_stage1',
  stage2: 'htn_advice_stage2',
}

interface Props {
  state: WizardState
  set: (patch: Partial<WizardState>) => void
  onBack: () => void
  onSaved: () => void
}

/** Step 4 — combined result: runs all instruments, shows the traffic-light
 *  with bilingual action messages, captures a referral, and persists. */
export function ResultStep({ state, set, onBack, onSaved }: Props) {
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const [busy, setBusy] = useState(false)
  // Interview time — defaults to now, editable so a paper-recorded visit can be
  // entered with its true date/time. Stored as the assessment's date.
  const [interviewAt, setInterviewAt] = useState(() => nowLocalInput())
  // Next follow-up — tracks the risk-level default until the CHP overrides it.
  const [followupOverride, setFollowupOverride] = useState<string | null>(null)
  const [aiBusy, setAiBusy] = useState(false)
  const [aiResult, setAiResult] = useState<LlmResult | null>(null)
  const [question, setQuestion] = useState('')

  const computed = useMemo(() => {
    const sex = (state.sex || 'male') as Sex
    const age = ageFromDob(state.dob)
    const bmi = bmiFromMeasurements(parseFloat(state.weight), parseFloat(state.height))
    const waist = parseFloat(state.waist)
    const sbp = parseFloat(state.sbp)
    const dbp = state.dbp ? parseFloat(state.dbp) : null

    const findrisc = scoreFindrisc({
      ageYears: age,
      bmi,
      waistCm: waist,
      sex,
      onAntihypertensives: state.onAntihypertensives ?? false,
      historyHighGlucose: state.historyHighGlucose ?? false,
    })
    const cvd = scoreCvd({
      hasDiabetes: state.hasDiabetes ?? false,
      sex,
      isSmoker: state.isSmoker ?? false,
      ageYears: age,
      sbp,
    })
    const htn = state.hasBpDevice && dbp != null ? triageBp(sbp, dbp) : undefined
    const combined = combineRisk(findrisc, cvd, htn)

    // Adaptive guidance — personalised, prioritised actions for this person.
    const guidance = guidanceEngine.advise({
      sex,
      ageYears: age,
      bmi,
      waistCm: waist,
      isSmoker: state.isSmoker ?? false,
      hasDiabetes: state.hasDiabetes ?? false,
      onAntihypertensives: state.onAntihypertensives ?? false,
      findriscRefer: findrisc.referForGlucoseTest,
      cvdColour: cvd.colour,
      htnCategory: htn?.category,
      isCrisis: htn?.isCrisis ?? false,
      combinedLevel: combined.level,
      riskFactors: state.riskFactors,
    })

    return { sex, age, bmi, waist, sbp, dbp, findrisc, cvd, htn, combined, guidance }
  }, [state])

  // Default next-visit date follows the risk level and interview date until the
  // CHP overrides it (low 12mo / elevated 3mo / high 1mo).
  const followupDefault = isoToLocalInput(
    computeNextFollowup(computed.combined.level, localInputToIso(interviewAt)),
  )
  const followupLocal = followupOverride ?? followupDefault

  async function handleSave() {
    if (!user) return
    setBusy(true)
    try {
      let memberId = state.memberId
      if (!memberId) {
        const m = await createMember({
          study_id: state.study_id,
          chp_id: user.id,
          dob: state.dob,
          sex: computed.sex,
          ward_id: state.ward_id || null,
          name: state.name,
          phone: state.phone || null,
          national_id: state.national_id || null,
          gps_lat: state.gps_lat,
          gps_lng: state.gps_lng,
          consented: state.consented,
        })
        memberId = m.id
      }
      await saveAssessment({
        member_id: memberId,
        chp_id: user.id,
        findrisc_score: computed.findrisc.score,
        cvd_risk_colour: computed.cvd.colour,
        combined_risk_level: computed.combined.level,
        sbp: Number.isFinite(computed.sbp) ? computed.sbp : null,
        dbp: computed.dbp,
        has_dm: state.hasDiabetes ?? false,
        is_smoker: state.isSmoker ?? false,
        bmi: computed.bmi,
        waist_cm: computed.waist,
        age_at_assessment: computed.age,
        referral_made: state.referral_made,
        referral_facility: state.referral_facility || null,
        risk_factors: normaliseRiskFactors(state.riskFactors),
        outcomes: normaliseOutcomes(state.outcomes),
        next_followup_at: localInputToIso(followupLocal),
        assessment_date: localInputToIso(interviewAt),
      })
      onSaved()
    } finally {
      setBusy(false)
    }
  }

  const { findrisc, cvd, htn, combined, guidance } = computed
  const topGuidance = guidance.slice(0, 5)
  const URGENT = new Set(['emergency', 'referral', 'blood_pressure', 'glucose'])

  async function handleAi() {
    setAiBusy(true)
    setAiResult(null)
    const result = await enrichGuidance({
      lang,
      question,
      ageYears: computed.age,
      sex: computed.sex,
      bmi: computed.bmi,
      waistCm: computed.waist,
      sbp: Number.isFinite(computed.sbp) ? computed.sbp : null,
      dbp: computed.dbp,
      isSmoker: state.isSmoker ?? false,
      hasDiabetes: state.hasDiabetes ?? false,
      onAntihypertensives: state.onAntihypertensives ?? false,
      findriscScore: findrisc.score,
      findriscBand: findrisc.band,
      cvdColour: cvd.colour,
      cvdRange: cvd.riskRange,
      htnCategory: htn?.category ?? null,
      combinedLevel: combined.level,
      riskFactors: state.riskFactors,
      offlineGuidance: guidance,
    })
    setAiResult(result)
    setAiBusy(false)
  }

  return (
    <div>
      <CombinedBanner
        level={combined.level}
        title={t(LEVEL_TITLE[combined.level])}
        action={t(LEVEL_ACTION[combined.level])}
      />

      {htn?.isCrisis ? (
        <p className="mt-3 rounded-xl bg-risk-urgent p-3 text-center font-bold text-risk-on-urgent">
          <Ico e="⚠" /> {t('crisis_warning')}
        </p>
      ) : null}

      <RiskLenses findrisc={findrisc} cvd={cvd} htn={htn} />

      {/* Derived BP-control status — only meaningful for someone already on BP
          treatment, where < 140/90 means controlled (WHO HEARTS threshold). */}
      {state.outcomes.onBpMeds && Number.isFinite(computed.sbp) && computed.dbp != null
        ? (() => {
            const controlled = computed.sbp < BP_CONTROL_SBP && computed.dbp < BP_CONTROL_DBP
            return (
              <p
                className={`mt-3 rounded-xl px-4 py-2 text-center text-sm font-semibold ${
                  controlled ? 'bg-risk-low/15 text-risk-low-ink' : 'bg-risk-urgent/10 text-risk-urgent-ink'
                }`}
              >
                {controlled ? <><Ico e="✓" /> {t('result_bp_controlled')}</> : <><Ico e="⚠" /> {t('result_bp_uncontrolled')}</>}
              </p>
            )
          })()
        : null}

      <div className="card mt-4">
        <h3 className="mb-1 font-bold">{t('diabetes_risk')}</h3>
        <p className="text-2xl font-extrabold text-primary-ink">{findrisc.score}/18</p>
        <p className="text-ink">{t(FINDRISC_LABEL[findrisc.band])}</p>
        {findrisc.referForGlucoseTest ? (
          <p className="mt-2 font-semibold text-risk-high-ink">→ {t('refer_glucose')}</p>
        ) : null}
      </div>

      <div className="card mt-4">
        <h3 className="mb-2 font-bold">{t('cvd_risk')}</h3>
        <CvdBadge colour={cvd.colour} label={cvd.riskRange} />
        {cvd.ageBelowChart ? (
          <p className="mt-2 text-sm text-muted">{t('cvd_age_caveat')}</p>
        ) : null}
      </div>

      {htn ? (
        <div className="card mt-4">
          <h3 className="mb-1 font-bold">{t('htn_title')}</h3>
          <p className="text-lg font-semibold">{t(HTN_LABEL[htn.category])}</p>
          {HTN_ADVICE[htn.category] ? (
            <p className="mt-1 text-sm font-semibold text-risk-high-ink">
              {t(HTN_ADVICE[htn.category]!)}
            </p>
          ) : null}
          {htn.category === 'stage1' || htn.category === 'stage2' ? (
            <p className="mt-1 text-xs text-muted">{t('bp_confirm_note')}</p>
          ) : null}
        </div>
      ) : null}

      <section className="mt-5">
        <h3 className="font-bold"><Ico e="🧭" /> {t('guidance_title')}</h3>
        <p className="mb-2 text-sm text-muted">{t('guidance_subtitle')}</p>
        <ul className="space-y-2">
          {topGuidance.map((g) => {
            const urgent = URGENT.has(g.category)
            return (
              <li
                key={g.id}
                className={`flex gap-2.5 rounded-xl border bg-surface p-3 shadow-sm ${
                  urgent ? 'border-risk-high/40' : 'border-line'
                }`}
              >
                <span
                  className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${
                    urgent ? 'bg-risk-high' : 'bg-primary'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">{t(g.titleKey)}</p>
                  <p className="text-sm text-ink">{t(g.messageKey)}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-5">
        <h3 className="font-bold"><Ico e="✨" /> {t('ai_title')}</h3>
        <input
          className="field mt-2"
          placeholder={t('ai_ask_placeholder')}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button
          type="button"
          className="btn-secondary mt-2 w-full"
          onClick={() => void handleAi()}
          disabled={aiBusy}
        >
          {aiBusy ? t('ai_loading') : t('ai_get')}
        </button>

        {aiResult?.ok ? (
          <div className="mt-3 whitespace-pre-line rounded-2xl border border-line bg-primary-soft p-4 text-sm">
            {aiResult.text}
            <p className="mt-2 text-xs text-muted">{t('ai_disclaimer')}</p>
          </div>
        ) : null}
        {aiResult && !aiResult.ok ? (
          <p className="mt-2 text-sm text-muted">
            {aiResult.reason === 'offline' ? t('ai_offline') : t('ai_unavailable')}
          </p>
        ) : null}
      </section>

      <div className="card mt-4">
        <label className="label" htmlFor="interview-time">
          <Ico e="🕒" /> {t('interview_time')}
        </label>
        <input
          id="interview-time"
          type="datetime-local"
          className="field"
          value={interviewAt}
          max={nowLocalInput()}
          onChange={(e) => setInterviewAt(e.target.value)}
        />
        <p className="mt-1 text-xs text-muted">{t('interview_time_hint')}</p>

        <label className="label mt-4" htmlFor="followup-date">
          <Ico e="🔔" /> {t('next_followup')}
        </label>
        <input
          id="followup-date"
          type="date"
          className="field"
          value={followupLocal.slice(0, 10)}
          onChange={(e) => setFollowupOverride(`${e.target.value}T09:00`)}
        />
        <p className="mt-1 text-xs text-muted">{t('followup_hint')}</p>
      </div>

      <div className="card mt-4">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="h-6 w-6"
            checked={state.referral_made}
            onChange={(e) => set({ referral_made: e.target.checked })}
          />
          <span className="font-semibold">{t('record_referral')}</span>
        </label>
        {state.referral_made ? (
          <div className="mt-3">
            <label className="label" htmlFor="facility">
              {t('referral_facility')}
            </label>
            <input
              id="facility"
              className="field"
              value={state.referral_facility}
              onChange={(e) => set({ referral_facility: e.target.value })}
            />
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex gap-3">
        <button type="button" className="btn-secondary flex-1" onClick={onBack}>
          {t('back')}
        </button>
        <button type="button" className="btn-primary flex-1" disabled={busy} onClick={handleSave}>
          {busy ? t('loading') : t('finish')}
        </button>
      </div>
    </div>
  )
}
