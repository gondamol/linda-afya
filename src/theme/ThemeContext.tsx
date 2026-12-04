import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { STORAGE_KEYS } from '../lib/storageKeys'
import { parsePref, resolveTheme, type ResolvedTheme, type ThemePref } from './theme'

interface ThemeValue {
  pref: ThemePref
  /** The theme in effect for the current screen. */
  resolved: ResolvedTheme
  setPref: (p: ThemePref) => void
  toggle: () => void
}

const ThemeContext = createContext<ThemeValue | null>(null)

const query = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null)

function readPref(): ThemePref {
  try {
    return parsePref(localStorage.getItem(STORAGE_KEYS.theme))
  } catch {
    return 'system'
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [pref, setPrefState] = useState<ThemePref>(readPref)
  const [systemDark, setSystemDark] = useState(() => query()?.matches ?? false)

  useEffect(() => {
    const mq = query()
    if (!mq) return
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // Layout effect: set the class before the browser paints the new screen.
  useLayoutEffect(() => {
    const dark = resolveTheme(pref, systemDark) === 'dark'
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    // Paper is white: print (referral notes, reports) always uses the light theme.
    const light = () => root.classList.remove('dark')
    const restore = () => root.classList.toggle('dark', dark)
    window.addEventListener('beforeprint', light)
    window.addEventListener('afterprint', restore)
    return () => {
      window.removeEventListener('beforeprint', light)
      window.removeEventListener('afterprint', restore)
    }
  }, [pref, systemDark])

  const setPref = useCallback((p: ThemePref) => {
    setPrefState(p)
    try {
      if (p === 'system') localStorage.removeItem(STORAGE_KEYS.theme)
      else localStorage.setItem(STORAGE_KEYS.theme, p)
    } catch {
      /* private mode: keep it for this session only */
    }
  }, [])

  const value = useMemo<ThemeValue>(() => {
    const resolved: ResolvedTheme = resolveTheme(pref, systemDark)
    return {
      pref,
      resolved,
      setPref,
      toggle: () => setPref(resolveTheme(pref, systemDark) === 'dark' ? 'light' : 'dark'),
    }
  }, [pref, systemDark, setPref])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme(): ThemeValue {
  const v = useContext(ThemeContext)
  if (!v) throw new Error('useTheme must be used inside ThemeProvider')
  return v
}
