import 'fake-indexeddb/auto'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ComponentType } from 'react'
import { I18nProvider } from '../../i18n/I18nContext'
import { ThemeProvider } from '../../theme/ThemeContext'
import { AuthProvider } from '../../auth/AuthContext'
import { db } from '../../db/db'
import { AndroidHome } from '../../pages/AndroidHome'
import { MyProfile } from '../../pages/MyProfile'
import { Welcome } from '../../pages/Welcome'
import { SelfScreen } from '../../pages/SelfScreen'
import { SelfResult } from '../../pages/SelfResult'
import { DoctorNavigator } from '../../pages/DoctorNavigator'
import { AfricanMealAnalyzer } from '../../pages/AfricanMealAnalyzer'
import { MetabolicTwin } from '../../pages/MetabolicTwin'
import { LifestylePlan } from '../../pages/LifestylePlan'
import { axeViolations } from '../axe'

// Public app and self-screen flow (design refresh 3b), in both themes.
// Synthetic record only.
const SYNTHETIC_SCREEN = {
  id: 'syn-s1',
  created_at: '2026-11-20T09:00:00.000Z',
  dob: '1972-05-01',
  sex: 'male' as const,
  weight: 92,
  height: 170,
  waist: 104,
  is_smoker: false,
  has_diabetes: false,
  on_antihypertensives: false,
  history_high_glucose: true,
  sbp: 152,
  dbp: 96,
  findrisc_score: 15,
  cvd_colour: 'orange' as const,
  diabetes_band: 'raised' as const,
  bp_band: 'high' as const,
  cvd_band: 'raised' as const,
  worst_band: 'high' as const,
  next_screen_at: '2026-12-20T09:00:00.000Z',
}

const SCREENS: [string, string, string, ComponentType][] = [
  ['/dashboard', '/dashboard', 'Home', AndroidHome],
  ['/welcome', '/welcome', 'Welcome', Welcome],
  ['/screen/new', '/screen/new', 'Self-screen step 1', SelfScreen],
  ['/screen/result/syn-s1', '/screen/result/:id', 'Self-screen result', SelfResult],
  ['/doctor', '/doctor', 'Health coach', DoctorNavigator],
  ['/food', '/food', 'Meal analyser', AfricanMealAnalyzer],
  ['/twin', '/twin', 'Metabolic twin', MetabolicTwin],
  ['/plan', '/plan', '30-day plan', LifestylePlan],
  ['/me', '/me', 'My profile', MyProfile],
]

function renderAt(path: string, pattern: string, Page: ComponentType) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <Routes>
              <Route path={pattern} element={<Page />} />
            </Routes>
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )
}

describe('axe: public app and self-screen flow', () => {
  beforeAll(async () => {
    // jsdom lacks these browser APIs some screens touch on mount.
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    Element.prototype.scrollIntoView ??= () => {}
    window.matchMedia ??= ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia
    await db.selfScreens.put(SYNTHETIC_SCREEN)
  })
  afterAll(() => {
    vi.unstubAllGlobals()
  })
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('linda-afya:lang', 'en')
  })

  for (const theme of ['light', 'dark'] as const) {
    it.each(SCREENS)(`${theme}: %s has no axe violations`, async (path, pattern, name, Page) => {
      localStorage.setItem('linda-afya:theme', theme)
      const { container } = renderAt(path, pattern, Page)
      // Let IndexedDB-backed content render before scanning.
      if (name === 'Self-screen result') await screen.findAllByText(/high/i)
      else await screen.findAllByRole('button')
      expect(await axeViolations(container)).toEqual([])
    })
  }
})
