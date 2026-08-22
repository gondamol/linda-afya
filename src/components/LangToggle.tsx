import { useI18n } from '../i18n/I18nContext'

/** Two-state language switch (SW / EN). Persisted by the i18n provider. */
export function LangToggle() {
  const { lang, setLang } = useI18n()
  return (
    <div className="flex overflow-hidden rounded-full border-2 border-white/40 text-sm">
      <button
        type="button"
        onClick={() => setLang('sw')}
        className={`min-h-tap px-3 font-semibold ${lang === 'sw' ? 'bg-white text-brand' : 'text-white'}`}
        aria-pressed={lang === 'sw'}
      >
        SW
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`min-h-tap px-3 font-semibold ${lang === 'en' ? 'bg-white text-brand' : 'text-white'}`}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
    </div>
  )
}
