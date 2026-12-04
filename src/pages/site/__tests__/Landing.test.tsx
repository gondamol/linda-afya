import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { I18nProvider } from '../../../i18n/I18nContext'
import { ThemeProvider } from '../../../theme/ThemeContext'
import { Landing } from '../Landing'
import { STATS } from '../../../site/content'

function renderLanding() {
  localStorage.setItem('linda-afya:lang', 'en')
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <I18nProvider>
        <Landing />
      </I18nProvider>
        </ThemeProvider>
    </MemoryRouter>,
  )
}

describe('public landing page (ported from afya-risk)', () => {
  it('every headline statistic carries a source', () => {
    for (const s of STATS) {
      expect(s.source.trim()).not.toBe('')
      expect(s.sourceId).toMatch(/^(10\.\d{4,}\/\S+|https:\/\/\S+)$/)
    }
  })

  it('renders each statistic with a link to its source', () => {
    renderLanding()
    for (const s of STATS) {
      expect(screen.getByText(s.value)).toBeInTheDocument()
    }
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    for (const s of STATS) {
      const href = s.sourceId.startsWith('http') ? s.sourceId : `https://doi.org/${s.sourceId}`
      expect(links).toContain(href)
    }
  })

  it('offers partner and funder calls to action and links into the app', () => {
    renderLanding()
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href') ?? '')
    expect(hrefs.some((h) => h.startsWith('mailto:') && h.includes('Partnership'))).toBe(true)
    expect(hrefs).toContain('/screen/new')
    expect(hrefs).toContain('/app')
  })
})
