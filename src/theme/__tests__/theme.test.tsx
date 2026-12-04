import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n/I18nContext'
import { ThemeToggle } from '../../components/ThemeToggle'
import { ThemeProvider } from '../ThemeContext'
import { parsePref, resolveTheme } from '../theme'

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

  it('prints in the light theme and restores dark afterwards', () => {
    mockSystemDark(true)
    renderAt('/about')
    const root = document.documentElement
    expect(root.classList.contains('dark')).toBe(true)
    window.dispatchEvent(new Event('beforeprint'))
    expect(root.classList.contains('dark')).toBe(false)
    window.dispatchEvent(new Event('afterprint'))
    expect(root.classList.contains('dark')).toBe(true)
  })

  it('applies the theme on every screen, including the CHP app', () => {
    mockSystemDark(true)
    renderAt('/app')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument()
  })
})
