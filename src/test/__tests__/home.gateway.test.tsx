import 'fake-indexeddb/auto'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../App'
import { I18nProvider } from '../../i18n/I18nContext'
import { ThemeProvider } from '../../theme/ThemeContext'
import { AuthProvider } from '../../auth/AuthContext'
import { db } from '../../db/db'

// What "/" shows a first-time visitor: the public site in a browser tab,
// the app welcome when opened as an installed app.

function stubDisplayMode(standalone: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: standalone && query.includes('standalone'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

function renderRoot() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )
}

describe('root gateway', () => {
  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    Element.prototype.scrollIntoView ??= () => {}
    localStorage.clear()
    localStorage.setItem('linda-afya:lang', 'en')
    await db.selfScreens.clear()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('shows a first-time browser visitor the public site', async () => {
    stubDisplayMode(false)
    renderRoot()
    expect(await screen.findByRole('link', { name: /open the app/i }, { timeout: 5000 })).toHaveAttribute('href', '/welcome')
  })

  it('shows a first-time installed-app user the app welcome', async () => {
    stubDisplayMode(true)
    renderRoot()
    expect(await screen.findByRole('button', { name: /start the free check/i }, { timeout: 5000 })).toBeInTheDocument()
  })
})
