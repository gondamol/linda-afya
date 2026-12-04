import { useI18n } from '../i18n/I18nContext'

/** Two-state language switch (SW / EN). Persisted by the i18n provider.
 *  `onColor` (default) sits on a coloured header; `plain` on a light/dark surface. */
export function LangToggle({ variant = 'onColor' }: { variant?: 'onColor' | 'plain' }) {
  const { lang, setLang } = useI18n()
  const wrap =
    variant === 'plain'
      ? 'flex overflow-hidden rounded-full border border-control text-sm'
      : 'flex overflow-hidden rounded-full border-2 border-white/40 text-sm'
  const btn = (active: boolean) =>
    variant === 'plain'
      ? `min-h-tap px-3 font-semibold ${active ? 'bg-primary text-white' : 'text-ink'}`
      : `min-h-tap px-3 font-semibold ${active ? 'bg-white text-brand' : 'text-white'}`
  return (
    <div className={wrap} role="group" aria-label={lang === 'sw' ? 'Lugha' : 'Language'}>
      <button type="button" onClick={() => setLang('sw')} className={btn(lang === 'sw')} aria-pressed={lang === 'sw'} lang="sw">
        SW
      </button>
      <button type="button" onClick={() => setLang('en')} className={btn(lang === 'en')} aria-pressed={lang === 'en'} lang="en">
        EN
      </button>
    </div>
  )
}
