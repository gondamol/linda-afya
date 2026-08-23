import { useI18n } from '../../i18n/I18nContext'
import type { Complications, Outcomes } from '../../db/outcomes'
import { COMPLICATION_KEYS } from '../../db/outcomes'
import type { StringKey } from '../../i18n/strings'
import { Question, YesNo } from './Controls'
import type { WizardState } from './types'

interface Props {
  state: WizardState
  set: (patch: Partial<WizardState>) => void
  onNext: () => void
  onBack: () => void
}

const COMP_LABEL: Record<(typeof COMPLICATION_KEYS)[number], StringKey> = {
  renal: 'comp_renal',
  eye: 'comp_eye',
  foot: 'comp_foot',
  cardiac: 'comp_cardiac',
  stroke: 'comp_stroke',
}

/** Step 5 — longitudinal clinical outcomes (diagnoses, meds, complications,
 *  remission). Everything is optional; skip if not known. These build the
 *  progression/remission picture across visits. */
export function OutcomesStep({ state, set, onNext, onBack }: Props) {
  const { t } = useI18n()
  const oc = state.outcomes

  const setOc = (patch: Partial<Outcomes>) => set({ outcomes: { ...oc, ...patch } })
  const toggleComp = (key: keyof Complications, v: boolean) =>
    setOc({ complications: { ...oc.complications, [key]: v } })

  const hasAnyDiagnosis = Boolean(oc.confirmedDiabetes || oc.confirmedHypertension)
  const isTakingMeds = Boolean(oc.onDiabetesMeds || oc.onBpMeds)

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">{t('outcomes_subtitle')}</p>

      {/* 1. Diagnoses Section */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
        <Heading>{t('oc_diag_heading')}</Heading>
        <Question label={t('oc_confirmed_dm')}>
          <YesNo value={oc.confirmedDiabetes ?? null} onChange={(v) => setOc({ confirmedDiabetes: v })} />
        </Question>
        <Question label={t('oc_confirmed_htn')}>
          <YesNo
            value={oc.confirmedHypertension ?? null}
            onChange={(v) => setOc({ confirmedHypertension: v })}
          />
        </Question>
      </div>

      {/* 2. Medications & Adherence (Skip logic: highlighted if diagnosed or taking meds) */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
        <Heading>{t('oc_meds_heading')}</Heading>
        <Question label={t('oc_on_dm_meds')}>
          <YesNo value={oc.onDiabetesMeds ?? null} onChange={(v) => setOc({ onDiabetesMeds: v })} />
        </Question>
        <Question label={t('oc_on_bp_meds')}>
          <YesNo value={oc.onBpMeds ?? null} onChange={(v) => setOc({ onBpMeds: v })} />
        </Question>

        {isTakingMeds && (
          <Question label={t('oc_adherence')}>
            <select
              className="field"
              value={oc.adherence ?? ''}
              onChange={(e) => setOc({ adherence: (e.target.value || undefined) as Outcomes['adherence'] })}
            >
              <option value="">{t('opt_select')}</option>
              <option value="good">{t('adh_good')}</option>
              <option value="poor">{t('adh_poor')}</option>
            </select>
          </Question>
        )}
      </div>

      {/* 3. Linkage & Care Referral */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
        <Heading>{t('oc_linkage_heading')}</Heading>
        <p className="-mt-1 text-xs text-gray-500">{t('oc_linkage_hint')}</p>
        <Question label={t('oc_referral_completed')}>
          <YesNo value={oc.referralCompleted ?? null} onChange={(v) => setOc({ referralCompleted: v })} />
        </Question>
        {(oc.confirmedDiabetes || oc.onDiabetesMeds) && (
          <Question label={t('oc_dm_controlled')}>
            <YesNo value={oc.diabetesControlled ?? null} onChange={(v) => setOc({ diabetesControlled: v })} />
          </Question>
        )}
      </div>

      {/* 4. Target Organ Complications */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm space-y-3">
        <Heading>{t('oc_comp_heading')}</Heading>
        <p className="-mt-1 text-xs text-gray-500">{t('oc_comp_hint')}</p>
        <div className="grid grid-cols-2 gap-2">
          {COMPLICATION_KEYS.map((key) => {
            const on = oc.complications?.[key] ?? false
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleComp(key, !on)}
                className={`min-h-tap rounded-xl border-2 px-3 py-2 text-sm font-semibold transition ${
                  on ? 'border-rose-600 bg-rose-600 text-white shadow-sm' : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                {t(COMP_LABEL[key])}
              </button>
            )
          })}
        </div>
      </div>

      {/* 5. Remission (Only shown if member had a prior confirmed diagnosis) */}
      {hasAnyDiagnosis && (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm space-y-3 animate-in fade-in">
          <Heading>{t('oc_remission_heading')}</Heading>
          <p className="-mt-1 text-xs text-gray-500">{t('oc_remission_hint')}</p>
          {oc.confirmedDiabetes && (
            <Question label={t('oc_dm_remission')}>
              <YesNo value={oc.diabetesRemission ?? null} onChange={(v) => setOc({ diabetesRemission: v })} />
            </Question>
          )}
          {oc.confirmedHypertension && (
            <Question label={t('oc_htn_remission')}>
              <YesNo value={oc.htnRemission ?? null} onChange={(v) => setOc({ htnRemission: v })} />
            </Question>
          )}
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <button type="button" className="btn-secondary flex-1" onClick={onBack}>
          {t('back')}
        </button>
        <button type="button" className="btn-primary flex-1" onClick={onNext}>
          {t('next')}
        </button>
      </div>
    </div>
  )
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-2 mt-5 border-b pb-1 font-bold text-brand">{children}</h3>
}
