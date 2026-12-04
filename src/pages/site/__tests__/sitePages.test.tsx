import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { I18nProvider } from '../../../i18n/I18nContext'
import { ThemeProvider } from '../../../theme/ThemeContext'
import { Science } from '../Science'
import { Approach } from '../Approach'
import { Team } from '../Team'
import { Insights } from '../Insights'
import { DocsHub, DocsTopic } from '../Docs'
import { DOC_TOPICS } from '../../../site/docs'

function renderAt(path: string, element: React.ReactNode, pattern = path) {
  localStorage.setItem('linda-afya:lang', 'en')
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ThemeProvider>
        <I18nProvider>
        <Routes>
          <Route path={pattern} element={element} />
        </Routes>
      </I18nProvider>
        </ThemeProvider>
    </MemoryRouter>,
  )
}

describe('public site pages', () => {
  // Insights asks /api/insights for live aggregates; with no server it falls
  // back to labelled demo data.
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))

  it.each([
    ['/science', <Science />],
    ['/approach', <Approach />],
    ['/team', <Team />],
    ['/insights', <Insights />],
    ['/docs', <DocsHub />],
  ])('%s renders inside the site shell with the disclaimer', (path, el) => {
    renderAt(path, el)
    expect(screen.getAllByText(/Linda Afya/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/not a diagnosis/i).length).toBeGreaterThan(0)
  })

  it('renders a docs topic by id', () => {
    renderAt(`/docs/${DOC_TOPICS[0].id}`, <DocsTopic />, '/docs/:topicId')
    expect(screen.getAllByRole('heading').length).toBeGreaterThan(0)
  })
})
