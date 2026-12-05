import { useEffect } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { generateStudyId } from '../../db/ids'
import { useI18n } from '../../i18n/I18nContext'
import type { Sex } from '../../scoring/types'
import { Question } from './Controls'
import type { WizardState } from './types'
import { Ico } from '../Ico'

interface Props {
  state: WizardState
  set: (patch: Partial<WizardState>) => void
  onNext: () => void
}

/** Step 1 — register the community member: study id, demographics, consent,
 *  optional PII (kept local), and optional GPS. Consent is mandatory. */
export function MemberStep({ state, set, onNext }: Props) {
  const { t } = useI18n()
  const wards = useLiveQuery(() => db.wards.toArray(), [], [])
  const wardName = wards?.find((w) => w.id === state.ward_id)?.name

  // Auto-assign a study id ("cord") for a brand-new registration. The CHP can
  // regenerate it or type a pre-printed card number instead.
  useEffect(() => {
    if (state.study_id.trim() === '') set({ study_id: generateStudyId(wardName) })
    // Only on first mount — never overwrite a typed/generated id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const canProceed =
    state.study_id.trim() !== '' &&
    state.dob !== '' &&
    state.sex !== '' &&
    state.consented

  function captureGps() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition((pos) => {
      set({ gps_lat: pos.coords.latitude, gps_lng: pos.coords.longitude })
    })
  }

  return (
    <div>
      <Question label={t('study_id')}>
        <div className="flex gap-2">
          <input
            className="field flex-1"
            value={state.study_id}
            onChange={(e) => set({ study_id: e.target.value })}
            required
          />
          <button
            type="button"
            className="btn-secondary whitespace-nowrap px-3"
            onClick={() => set({ study_id: generateStudyId(wardName) })}
          >
            <Ico e="🔄" /> {t('regenerate')}
          </button>
        </div>
      </Question>

      <Question label={`${t('full_name')} (${t('pii_hint')})`}>
        <input className="field" value={state.name} onChange={(e) => set({ name: e.target.value })} />
      </Question>

      <Question label={`${t('phone')} (${t('pii_hint')})`}>
        <input
          className="field"
          type="tel"
          inputMode="tel"
          value={state.phone}
          onChange={(e) => set({ phone: e.target.value })}
        />
      </Question>

      <Question label={`${t('national_id')} (${t('pii_hint')})`}>
        <input
          className="field"
          inputMode="numeric"
          value={state.national_id}
          onChange={(e) => set({ national_id: e.target.value })}
        />
      </Question>

      <Question label={t('dob')}>
        <input
          className="field"
          type="date"
          value={state.dob}
          max={new Date().toISOString().slice(0, 10)}
          onChange={(e) => set({ dob: e.target.value })}
          required
        />
      </Question>

      <Question label={t('sex')}>
        <select
          className="field"
          value={state.sex}
          onChange={(e) => set({ sex: e.target.value as Sex })}
          required
        >
          <option value="">—</option>
          <option value="male">{t('male')}</option>
          <option value="female">{t('female')}</option>
        </select>
      </Question>

      <Question label={t('ward')}>
        <select className="field" value={state.ward_id} onChange={(e) => set({ ward_id: e.target.value })}>
          <option value="">—</option>
          {wards?.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </Question>

      <button type="button" className="btn-secondary mb-5 w-full" onClick={captureGps}>
        <Ico e="📍" /> {state.gps_lat != null ? t('gps_captured') : t('capture_gps')}
      </button>

      <label className="card mb-5 flex items-start gap-3">
        <input
          type="checkbox"
          className="mt-1 h-6 w-6 flex-shrink-0"
          checked={state.consented}
          onChange={(e) => set({ consented: e.target.checked })}
        />
        <span>
          <span className="font-semibold">{t('consent_title')}</span>
          <span className="mt-1 block text-sm text-muted">{t('consent_text')}</span>
        </span>
      </label>

      {!state.consented ? (
        <p className="mb-3 text-sm text-risk-high-ink">{t('consent_required')}</p>
      ) : null}

      <button type="button" className="btn-primary w-full" disabled={!canProceed} onClick={onNext}>
        {t('next')}
      </button>
    </div>
  )
}
