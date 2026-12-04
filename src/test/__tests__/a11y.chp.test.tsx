import 'fake-indexeddb/auto'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ComponentType } from 'react'
import { I18nProvider } from '../../i18n/I18nContext'
import { ThemeProvider } from '../../theme/ThemeContext'
import { axeViolations } from '../axe'

// CHP app and supervisor dashboard (design refresh 3c), in both themes.
const auth = vi.hoisted(() => ({ role: 'chp' as 'chp' | 'supervisor' }))
vi.mock('../../auth/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'chp-syn', role: auth.role, name: 'Demo CHP', ward_id: null },
    signOut: () => {},
  }),
}))

const { Dashboard } = await import('../../pages/Dashboard')
const { MemberList } = await import('../../pages/MemberList')
const { Find } = await import('../../pages/Find')
const { Learn } = await import('../../pages/Learn')
const { More } = await import('../../pages/More')
const { Saved } = await import('../../pages/Saved')
const { SupervisorDashboard } = await import('../../pages/SupervisorDashboard')

const SCREENS: [string, ComponentType, 'chp' | 'supervisor'][] = [
  ['/app', Dashboard, 'chp'],
  ['/members', MemberList, 'chp'],
  ['/find', Find, 'chp'],
  ['/learn', Learn, 'chp'],
  ['/more', More, 'chp'],
  ['/saved', Saved, 'chp'],
  ['/supervisor', SupervisorDashboard, 'supervisor'],
]

describe('axe: CHP app and supervisor dashboard', () => {
  beforeAll(() => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
  })
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('linda-afya:lang', 'en')
  })

  for (const theme of ['light', 'dark'] as const) {
    it.each(SCREENS)(`${theme}: %s has no axe violations`, async (path, Page, role) => {
      auth.role = role
      localStorage.setItem('linda-afya:theme', theme)
      const { container } = render(
        <MemoryRouter initialEntries={[path]}>
          <ThemeProvider>
            <I18nProvider>
              <Routes>
                <Route path={path} element={<Page />} />
              </Routes>
            </I18nProvider>
          </ThemeProvider>
        </MemoryRouter>,
      )
      await screen.findAllByRole('heading', { level: 1 })
      expect(await axeViolations(container)).toEqual([])
    })
  }
})
