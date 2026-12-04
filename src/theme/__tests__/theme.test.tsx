import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n/I18nContext'
import { ThemeToggle } from '../../components/ThemeToggle'
import { ThemeProvider } from '../ThemeContext'
import { parsePref, resolveTheme, routeSupportsDark, shouldApplyDark } from '../theme'

function mockSystemDark(dark: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: dark && q.includes('dark'),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

describe('theme logic', () => {
  it('follows the phone unless the user chose', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('parses stored values defensively', () => {
    expect(parsePref('dark')).toBe('dark')
    expect(parsePref('light')).toBe('light')
    expect(parsePref(null)).toBe('system')
    expect(parsePref('purple')).toBe('system')
  })

  it('applies dark only on refreshed routes', () => {
    expect(routeSupportsDark('/about')).toBe(true)
    expect(routeSupportsDark('/docs/privacy')).toBe(true)
    expect(routeSupportsDark('/aboutx')).toBe(false)
    expect(routeSupportsDark('/app')).toBe(false)
    // Public app (3b): '/' is exact, /screen/account is still light-only.
    expect(routeSupportsDark('/')).toBe(true)
    expect(routeSupportsDark('/screen/result/abc')).toBe(true)
    expect(routeSupportsDark('/screen/account')).toBe(false)
    expect(routeSupportsDark('/library')).toBe(false)
    expect(routeSupportsDark('/member/1')).toBe(false)
    expect(shouldApplyDark('dark', false, '/science')).toBe(true)
    expect(shouldApplyDark('dark', true, '/app')).toBe(false)
  })
})

describe('ThemeProvider + ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('linda-afya:lang', 'en')
    document.documentElement.classList.remove('dark')
  })

  const renderAt = (path: string) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <ThemeProvider>
          <I18nProvider>
            <ThemeToggle />
          </I18nProvider>
        </ThemeProvider>
      </MemoryRouter>,
    )

  it('uses the phone setting by default and remembers a toggle', async () => {
    mockSystemDark(true)
    renderAt('/about')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }))
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('linda-afya:theme')).toBe('light')
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()
  })

  it('stays light and hides the toggle on screens not yet refreshed', () => {
    mockSystemDark(true)
    renderAt('/app')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
