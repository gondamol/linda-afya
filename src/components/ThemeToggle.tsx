import { useI18n } from '../i18n/I18nContext'
import { useTheme } from '../theme/ThemeContext'

/** Light/dark switch. Hidden on screens that are light-only for now. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolved, darkAvailable, toggle } = useTheme()
  const { lang } = useI18n()
  if (!darkAvailable) return null
  const dark = resolved === 'dark'
  const label =
    lang === 'sw'
      ? dark
        ? 'Badilisha kwenda mwanga'
        : 'Badilisha kwenda giza'
      : dark
        ? 'Switch to light mode'
        : 'Switch to dark mode'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`inline-flex min-h-tap min-w-tap items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:bg-primary-soft ${className}`}
    >
      {dark ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  )
}
