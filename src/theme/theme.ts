// Light/dark theme logic (pure, testable). The phone's setting is the default;
// an explicit choice from the toggle overrides it and is remembered.
//
// Every screen uses the design tokens, so the theme applies app-wide.

export type ThemePref = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

export function resolveTheme(pref: ThemePref, systemPrefersDark: boolean): ResolvedTheme {
  if (pref === 'system') return systemPrefersDark ? 'dark' : 'light'
  return pref
}

export function parsePref(stored: string | null): ThemePref {
  return stored === 'light' || stored === 'dark' ? stored : 'system'
}
