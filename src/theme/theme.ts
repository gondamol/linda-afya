// Light/dark theme logic (pure, testable). The phone's setting is the default;
// an explicit choice from the toggle overrides it and is remembered.
//
// Dark mode is applied only on routes whose screens use the design tokens.
// Screens not yet refreshed hard-code light colours and would be unreadable
// in dark mode, so they stay light until they are converted (PR 3b/3c add
// their prefixes here).

export type ThemePref = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

/** Route prefixes whose screens support dark mode. */
export const DARK_READY_PREFIXES = ['/about', '/approach', '/science', '/team', '/insights', '/docs'] as const

export function routeSupportsDark(pathname: string): boolean {
  return DARK_READY_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

export function resolveTheme(pref: ThemePref, systemPrefersDark: boolean): ResolvedTheme {
  if (pref === 'system') return systemPrefersDark ? 'dark' : 'light'
  return pref
}

export function parsePref(stored: string | null): ThemePref {
  return stored === 'light' || stored === 'dark' ? stored : 'system'
}

/** Whether <html> should carry the `dark` class. */
export function shouldApplyDark(pref: ThemePref, systemPrefersDark: boolean, pathname: string): boolean {
  return routeSupportsDark(pathname) && resolveTheme(pref, systemPrefersDark) === 'dark'
}
