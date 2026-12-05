import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { STRINGS, type Lang, type StringKey } from './strings'
import { STORAGE_KEYS } from '../lib/storageKeys'

type Vars = Record<string, string | number>

interface I18nValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: StringKey, vars?: Vars) => string
}

const I18nContext = createContext<I18nValue | null>(null)
const STORAGE_KEY = STORAGE_KEYS.lang

function initialLang(): Lang {
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'sw') return saved
  }
  return 'en' // English by default; Kiswahili is one tap away (LangToggle)
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  // Keep <html lang> in step with the language shown (index.html defaults to en).
  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, l)
    if (typeof document !== 'undefined') document.documentElement.lang = l
  }, [])

  const t = useCallback(
    (key: StringKey, vars?: Vars) => {
      let s: string = STRINGS[key][lang]
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v))
        }
      }
      return s
    },
    [lang],
  )

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
