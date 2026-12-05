import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import type { StringKey } from '../../i18n/strings'
import type { RiskFactors } from '../../db/riskFactors'
import { Question, YesNo } from './Controls'
import type { WizardState } from './types'
import { Ico } from '../Ico'

interface Props {
  state: WizardState
  set: (patch: Partial<WizardState>) => void
  onNext: () => void
  onBack: () => void
}

type Opt = { value: string; labelKey: StringKey }

/** Step 4 — comprehensive risk-factor capture (WHO STEPS + determinants).
 *  Everything is optional; sections are grouped in collapsible accordions. */
export function LifestyleStep({ state, set, onNext, onBack }: Props) {
  const { t } = useI18n()
  const rf = state.riskFactors

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    diet: true,
    activity: true,
    substances: false,
    social: false,
    residence: false,
  })

  const toggle = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  const setRf = (patch: Partial<RiskFactors>) => set({ riskFactors: { ...rf, ...patch } })

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{t('lifestyle_subtitle')}</p>

      {/* 1. Diet Section */}
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm">
        <button
          type="button"
          onClick={() => toggle('diet')}
          className="flex w-full items-center justify-between font-bold text-ink"
        >
          <span><Ico e="🥗" /> {t('rf_diet_heading')}</span>
          {openSections.diet ? <ChevronUp className="h-5 w-5 text-muted" /> : <ChevronDown className="h-5 w-5 text-muted" />}
        </button>

        {openSections.diet && (
          <div className="mt-3 space-y-3 pt-2 border-t border-line">
            <Question label={t('rf_fruitveg')}>
              <YesNo value={rf.fruitVegDaily ?? null} onChange={(v) => setRf({ fruitVegDaily: v })} />
            </Question>
            <Select
              label={t('rf_sugary')}
              value={rf.sugaryDrinks ?? ''}
              onChange={(v) => setRf({ sugaryDrinks: (v || undefined) as RiskFactors['sugaryDrinks'] })}
              options={[
                { value: 'none', labelKey: 'opt_none' },
                { value: 'sometimes', labelKey: 'opt_sometimes' },
                { value: 'daily', labelKey: 'opt_daily' },
              ]}
            />
            <Question label={t('rf_salt')}>
              <YesNo value={rf.addedSalt ?? null} onChange={(v) => setRf({ addedSalt: v })} />
            </Question>
            <Select
              label={t('rf_fried')}
              value={rf.friedProcessed ?? ''}
              onChange={(v) => setRf({ friedProcessed: (v || undefined) as RiskFactors['friedProcessed'] })}
              options={[
                { value: 'rarely', labelKey: 'opt_rarely' },
                { value: 'weekly', labelKey: 'opt_weekly' },
                { value: 'daily', labelKey: 'opt_daily' },
              ]}
            />
          </div>
        )}
      </div>

      {/* 2. Physical Activity */}
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm">
        <button
          type="button"
          onClick={() => toggle('activity')}
          className="flex w-full items-center justify-between font-bold text-ink"
        >
          <span><Ico e="🏃‍♂️" /> {t('rf_activity_heading')}</span>
          {openSections.activity ? <ChevronUp className="h-5 w-5 text-muted" /> : <ChevronDown className="h-5 w-5 text-muted" />}
        </button>

        {openSections.activity && (
          <div className="mt-3 space-y-3 pt-2 border-t border-line">
            <Question label={t('rf_activity_q')}>
              <YesNo value={rf.meetsActivity ?? null} onChange={(v) => setRf({ meetsActivity: v })} />
            </Question>
          </div>
        )}
      </div>

      {/* 3. Tobacco & Alcohol */}
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm">
        <button
          type="button"
          onClick={() => toggle('substances')}
          className="flex w-full items-center justify-between font-bold text-ink"
        >
          <span><Ico e="🚭" /> {t('rf_substances_heading')}</span>
          {openSections.substances ? <ChevronUp className="h-5 w-5 text-muted" /> : <ChevronDown className="h-5 w-5 text-muted" />}
        </button>

        {openSections.substances && (
          <div className="mt-3 space-y-3 pt-2 border-t border-line">
            <Select
              label={t('rf_tobacco')}
              value={rf.tobaccoType ?? ''}
              onChange={(v) => setRf({ tobaccoType: (v || undefined) as RiskFactors['tobaccoType'] })}
              options={[
                { value: 'none', labelKey: 'opt_none' },
                { value: 'cigarettes', labelKey: 'opt_cigarettes' },
                { value: 'smokeless', labelKey: 'opt_smokeless' },
                { value: 'other', labelKey: 'opt_other' },
              ]}
            />
            <Select
              label={t('rf_alcohol')}
              value={rf.alcohol ?? ''}
              onChange={(v) => setRf({ alcohol: (v || undefined) as RiskFactors['alcohol'] })}
              options={[
                { value: 'none', labelKey: 'opt_none' },
                { value: 'occasional', labelKey: 'opt_occasional' },
                { value: 'weekly', labelKey: 'opt_weekly' },
                { value: 'daily', labelKey: 'opt_daily' },
              ]}
            />
          </div>
        )}
      </div>

      {/* 4. Social & Economic */}
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm">
        <button
          type="button"
          onClick={() => toggle('social')}
          className="flex w-full items-center justify-between font-bold text-ink"
        >
          <span><Ico e="💼" /> {t('rf_social_heading')}</span>
          {openSections.social ? <ChevronUp className="h-5 w-5 text-muted" /> : <ChevronDown className="h-5 w-5 text-muted" />}
        </button>

        {openSections.social && (
          <div className="mt-3 space-y-3 pt-2 border-t border-line">
            <Select
              label={t('rf_education')}
              value={rf.education ?? ''}
              onChange={(v) => setRf({ education: (v || undefined) as RiskFactors['education'] })}
              options={[
                { value: 'none', labelKey: 'opt_none' },
                { value: 'primary', labelKey: 'edu_primary' },
                { value: 'secondary', labelKey: 'edu_secondary' },
                { value: 'tertiary', labelKey: 'edu_tertiary' },
              ]}
            />
            <Select
              label={t('rf_income')}
              value={rf.incomeBand ?? ''}
              onChange={(v) => setRf({ incomeBand: (v || undefined) as RiskFactors['incomeBand'] })}
              options={[
                { value: 'low', labelKey: 'inc_low' },
                { value: 'middle', labelKey: 'inc_middle' },
                { value: 'high', labelKey: 'inc_high' },
              ]}
            />
            <Select
              label={t('rf_insurance')}
              value={rf.insurance ?? ''}
              onChange={(v) => setRf({ insurance: (v || undefined) as RiskFactors['insurance'] })}
              options={[
                { value: 'none', labelKey: 'opt_none' },
                { value: 'sha', labelKey: 'ins_sha' },
                { value: 'private', labelKey: 'ins_private' },
                { value: 'other', labelKey: 'opt_other' },
              ]}
            />
            <Select
              label={t('rf_foodsec')}
              value={rf.foodSecurity ?? ''}
              onChange={(v) => setRf({ foodSecurity: (v || undefined) as RiskFactors['foodSecurity'] })}
              options={[
                { value: 'secure', labelKey: 'fs_secure' },
                { value: 'sometimes', labelKey: 'opt_sometimes' },
                { value: 'insecure', labelKey: 'fs_insecure' },
              ]}
            />
          </div>
        )}
      </div>

      {/* 5. Residence */}
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm">
        <button
          type="button"
          onClick={() => toggle('residence')}
          className="flex w-full items-center justify-between font-bold text-ink"
        >
          <span><Ico e="🏡" /> {t('rf_residence_heading')}</span>
          {openSections.residence ? <ChevronUp className="h-5 w-5 text-muted" /> : <ChevronDown className="h-5 w-5 text-muted" />}
        </button>

        {openSections.residence && (
          <div className="mt-3 space-y-3 pt-2 border-t border-line">
            <Select
              label={t('rf_residence_now')}
              value={rf.residenceType ?? ''}
              onChange={(v) => setRf({ residenceType: (v || undefined) as RiskFactors['residenceType'] })}
              options={SETTLEMENTS}
            />
            <Select
              label={t('rf_born')}
              value={rf.bornResidenceType ?? ''}
              onChange={(v) => setRf({ bornResidenceType: (v || undefined) as RiskFactors['bornResidenceType'] })}
              options={SETTLEMENTS}
            />
          </div>
        )}
      </div>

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

const SETTLEMENTS: Opt[] = [
  { value: 'rural', labelKey: 'set_rural' },
  { value: 'periurban', labelKey: 'set_periurban' },
  { value: 'urban', labelKey: 'set_urban' },
]

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Opt[]
}) {
  const { t } = useI18n()
  return (
    <Question label={label}>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{t('opt_select')}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {t(o.labelKey)}
          </option>
        ))}
      </select>
    </Question>
  )
}
