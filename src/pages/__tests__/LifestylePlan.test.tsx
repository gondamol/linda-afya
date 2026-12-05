import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n/I18nContext'
import { ThemeProvider } from '../../theme/ThemeContext'
import { AuthProvider } from '../../auth/AuthContext'
import { LifestylePlan } from '../LifestylePlan'

const renderPage = () =>
  render(
    <MemoryRouter>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <LifestylePlan />
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )

describe('LifestylePlan', () => {
  beforeEach(() => {
    localStorage.clear()
    // Offline: the server plan never arrives.
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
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
  })
  afterEach(() => vi.unstubAllGlobals())

  it('shows the built-in plan with tasks when offline', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Staple shift' })).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox')).toHaveLength(4)
    expect(screen.getByText('0 of 16 done')).toBeInTheDocument()
  })

  it('ticks a task, saves it and moves between weeks', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Drink water instead of sugary drinks' }))
    expect(screen.getByText('1 of 16 done')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Week 2' }))
    expect(screen.getByRole('heading', { name: 'Less salt, more greens' })).toBeInTheDocument()
  })

  it('is in Kiswahili when chosen', () => {
    localStorage.setItem('linda-afya:lang', 'sw')
    renderPage()
    expect(screen.getByRole('heading', { name: 'Badilisha vyakula vikuu' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Kunywa maji badala ya vinywaji vyenye sukari' })).toBeInTheDocument()
  })
})
