import { useI18n } from '../../i18n/I18nContext'
import { Question, YesNo } from './Controls'
import type { WizardState } from './types'

interface Props {
  state: WizardState
  set: (patch: Partial<WizardState>) => void
  onNext: () => void
  onBack: () => void
}

/** Step 3 — WHO/ISH CVD inputs plus optional HTN triage. SBP is required for
 *  the CVD chart; DBP is captured only when a BP device is available. */
export function CvdStep({ state, set, onNext, onBack }: Props) {
  const { t } = useI18n()

  const sbp = parseFloat(state.sbp)
  const ready =
    state.hasDiabetes !== null &&
    state.isSmoker !== null &&
    state.hasBpDevice !== null &&
    Number.isFinite(sbp)

  return (
    <div>
      <Question label={t('q_diabetes')}>
        <YesNo value={state.hasDiabetes} onChange={(v) => set({ hasDiabetes: v })} />
      </Question>

      <Question label={t('q_smoker')}>
        <YesNo value={state.isSmoker} onChange={(v) => set({ isSmoker: v })} />
      </Question>

      <Question label={t('q_has_bp_device')}>
        <YesNo value={state.hasBpDevice} onChange={(v) => set({ hasBpDevice: v })} />
      </Question>

      <Question label={t('q_sbp')}>
        <input
          className="field"
          type="number"
          inputMode="numeric"
          min="0"
          value={state.sbp}
          onChange={(e) => set({ sbp: e.target.value })}
        />
      </Question>

      {state.hasBpDevice ? (
        <Question label={t('q_dbp')}>
          <input
            className="field"
            type="number"
            inputMode="numeric"
            min="0"
            value={state.dbp}
            onChange={(e) => set({ dbp: e.target.value })}
          />
        </Question>
      ) : null}

      <div className="flex gap-3">
        <button type="button" className="btn-secondary flex-1" onClick={onBack}>
          {t('back')}
        </button>
        <button type="button" className="btn-primary flex-1" disabled={!ready} onClick={onNext}>
          {t('next')}
        </button>
      </div>
    </div>
  )
}
