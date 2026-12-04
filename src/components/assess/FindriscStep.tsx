import { ageFromDob } from '../../db/ids'
import { useI18n } from '../../i18n/I18nContext'
import { bmiFromMeasurements, scoreFindrisc } from '../../scoring/findrisc'
import type { Sex } from '../../scoring/types'
import { Question, YesNo } from './Controls'
import type { WizardState } from './types'

interface Props {
  state: WizardState
  set: (patch: Partial<WizardState>) => void
  onNext: () => void
  onBack: () => void
}

/** Step 2 — simplified Kenyan FINDRISC. BMI is auto-computed from weight and
 *  height; a running score is shown so the CHP sees the impact of each item. */
export function FindriscStep({ state, set, onNext, onBack }: Props) {
  const { t } = useI18n()

  const weight = parseFloat(state.weight)
  const height = parseFloat(state.height)
  const waist = parseFloat(state.waist)
  const age = state.dob ? ageFromDob(state.dob) : NaN
  const bmi =
    weight > 0 && height > 0 ? bmiFromMeasurements(weight, height) : NaN

  const ready =
    Number.isFinite(bmi) &&
    Number.isFinite(waist) &&
    state.onAntihypertensives !== null &&
    state.historyHighGlucose !== null

  // Running score uses 0 for not-yet-answered items so the CHP sees it climb.
  const runningScore = scoreFindrisc({
    ageYears: Number.isFinite(age) ? age : 0,
    bmi: Number.isFinite(bmi) ? bmi : 0,
    waistCm: Number.isFinite(waist) ? waist : 0,
    sex: (state.sex || 'male') as Sex,
    onAntihypertensives: state.onAntihypertensives ?? false,
    historyHighGlucose: state.historyHighGlucose ?? false,
  }).score

  return (
    <div>
      <div className="card mb-4 flex items-center justify-between bg-primary-soft">
        <span className="font-semibold">{t('q_age')}</span>
        <span className="text-xl font-bold">{Number.isFinite(age) ? age : '—'}</span>
      </div>

      <Question label={t('q_weight')}>
        <input
          className="field"
          type="number"
          inputMode="decimal"
          min="0"
          value={state.weight}
          onChange={(e) => set({ weight: e.target.value })}
        />
      </Question>

      <Question label={t('q_height')}>
        <input
          className="field"
          type="number"
          inputMode="decimal"
          min="0"
          value={state.height}
          onChange={(e) => set({ height: e.target.value })}
        />
      </Question>

      <div className="card mb-5 flex items-center justify-between bg-primary-soft">
        <span className="font-semibold">{t('q_bmi')}</span>
        <span className="text-xl font-bold">{Number.isFinite(bmi) ? bmi.toFixed(1) : '—'}</span>
      </div>

      <Question label={t('q_waist')}>
        <input
          className="field"
          type="number"
          inputMode="decimal"
          min="0"
          value={state.waist}
          onChange={(e) => set({ waist: e.target.value })}
        />
      </Question>

      <Question label={t('q_bp_meds')}>
        <YesNo value={state.onAntihypertensives} onChange={(v) => set({ onAntihypertensives: v })} />
      </Question>

      <Question label={t('q_high_glucose')}>
        <YesNo value={state.historyHighGlucose} onChange={(v) => set({ historyHighGlucose: v })} />
      </Question>

      <div className="sticky bottom-0 -mx-4 border-t bg-surface px-4 py-3">
        <p className="mb-2 text-center font-semibold text-primary-ink">
          {t('running_score', { score: runningScore })}
        </p>
        <div className="flex gap-3">
          <button type="button" className="btn-secondary flex-1" onClick={onBack}>
            {t('back')}
          </button>
          <button type="button" className="btn-primary flex-1" disabled={!ready} onClick={onNext}>
            {t('next')}
          </button>
        </div>
      </div>
    </div>
  )
}
