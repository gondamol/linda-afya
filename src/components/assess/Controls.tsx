import { useI18n } from '../../i18n/I18nContext'

/** Large Yes/No toggle (>=44px tap targets) for FINDRISC/CVD boolean items. */
export function YesNo({
  value,
  onChange,
}: {
  value: boolean | null
  onChange: (v: boolean) => void
}) {
  const { t } = useI18n()
  const base = 'btn flex-1 border-2'
  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`${base} ${value === true ? 'border-brand bg-brand text-white' : 'border-gray-300 bg-white text-gray-700'}`}
        aria-pressed={value === true}
      >
        {t('yes')}
      </button>
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`${base} ${value === false ? 'border-brand bg-brand text-white' : 'border-gray-300 bg-white text-gray-700'}`}
        aria-pressed={value === false}
      >
        {t('no')}
      </button>
    </div>
  )
}

/** A labelled question block with consistent spacing. */
export function Question({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <p className="label">{label}</p>
      {children}
    </div>
  )
}
