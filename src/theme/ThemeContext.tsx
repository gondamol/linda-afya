import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { STORAGE_KEYS } from '../lib/storageKeys'
import { parsePref, resolveTheme, routeSupportsDark, shouldApplyDark, type ResolvedTheme, type ThemePref } from './theme'

interface ThemeValue {
  pref: ThemePref
  /** The theme in effect for the current screen. */
  resolved: ResolvedTheme
  /** False on screens that are light-only for now. */
  darkAvailable: boolean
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
  const { pathname } = useLocation()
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
    document.documentElement.classList.toggle('dark', shouldApplyDark(pref, systemDark, pathname))
  }, [pref, systemDark, pathname])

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
    const darkAvailable = routeSupportsDark(pathname)
    const resolved: ResolvedTheme = darkAvailable ? resolveTheme(pref, systemDark) : 'light'
    return {
      pref,
      resolved,
      darkAvailable,
      setPref,
      toggle: () => setPref(resolveTheme(pref, systemDark) === 'dark' ? 'light' : 'dark'),
    }
  }, [pref, systemDark, pathname, setPref])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme(): ThemeValue {
  const v = useContext(ThemeContext)
  if (!v) throw new Error('useTheme must be used inside ThemeProvider')
  return v
}
