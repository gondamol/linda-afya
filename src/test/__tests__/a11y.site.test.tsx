import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import type { ComponentType } from 'react'
import { I18nProvider } from '../../i18n/I18nContext'
import { ThemeProvider } from '../../theme/ThemeContext'
import { Landing } from '../../pages/site/Landing'
import { Approach } from '../../pages/site/Approach'
import { Science } from '../../pages/site/Science'
import { Team } from '../../pages/site/Team'
import { Insights } from '../../pages/site/Insights'
import { DocsHub } from '../../pages/site/Docs'
import { DangerSelfCheck } from '../../pages/DangerSelfCheck'
import { axeViolations } from '../axe'

const PAGES: [string, string, ComponentType][] = [
  ['/about', 'Landing', Landing],
  ['/approach', 'Approach', Approach],
  ['/science', 'Science', Science],
  ['/team', 'Team', Team],
  ['/insights', 'Insights', Insights],
  ['/docs', 'Docs', DocsHub],
  ['/screen/danger', 'Danger self-check', DangerSelfCheck],
]

function renderAt(path: string, Page: ComponentType) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ThemeProvider>
        <I18nProvider>
          <Page />
        </I18nProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )
}

describe('axe: public site and self-check', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('linda-afya:lang', 'en')
  })

  for (const theme of ['light', 'dark'] as const) {
    it.each(PAGES)(`${theme}: %s (%s) has no axe violations`, async (path, _name, Page) => {
      localStorage.setItem('linda-afya:theme', theme)
      const { container } = renderAt(path, Page)
      expect(await axeViolations(container)).toEqual([])
    })
  }

  it('the open phone menu has no axe violations', async () => {
    const { container } = renderAt('/about', Landing)
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true')
    expect(await axeViolations(container)).toEqual([])
  })

  it('every page has exactly one h1', () => {
    for (const [path, , Page] of PAGES) {
      const { unmount } = renderAt(path, Page)
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      unmount()
    }
  })
})
