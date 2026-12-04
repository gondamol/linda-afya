import { cloneElement, isValidElement, useId } from 'react'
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
        className={`${base} ${value === true ? 'border-primary-ink bg-primary text-white' : 'border-line bg-surface text-ink'}`}
        aria-pressed={value === true}
      >
        {t('yes')}
      </button>
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`${base} ${value === false ? 'border-primary-ink bg-primary text-white' : 'border-line bg-surface text-ink'}`}
        aria-pressed={value === false}
      >
        {t('no')}
      </button>
    </div>
  )
}

/** A labelled question block with consistent spacing. A single input or
 *  select child is labelled by the question; anything else (e.g. Yes/No
 *  buttons) is grouped under it. */
export function Question({ label, children }: { label: string; children: React.ReactNode }) {
  const id = useId()
  const labelled =
    isValidElement<{ 'aria-labelledby'?: string }>(children) && (children.type === 'input' || children.type === 'select')
  return (
    <div className="mb-5" role={labelled ? undefined : 'group'} aria-labelledby={labelled ? undefined : id}>
      <p className="label" id={id}>
        {label}
      </p>
      {labelled ? cloneElement(children, { 'aria-labelledby': id }) : children}
    </div>
  )
}
