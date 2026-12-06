import 'fake-indexeddb/auto'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../App'
import { I18nProvider } from '../../i18n/I18nContext'
import { ThemeProvider } from '../../theme/ThemeContext'
import { AuthProvider } from '../../auth/AuthContext'
import { db } from '../../db/db'
import { STORAGE_KEYS } from '../../lib/storageKeys'

// Accounts are required when the build has them. CI has no Supabase config,
// so the flag is forced on here; `accountsOn` toggles it per test.
let accountsOn = true
vi.mock('../../auth/publicAuth', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../auth/publicAuth')>()
  return { ...real, publicAuthAvailable: () => accountsOn }
})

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

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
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

describe('accounts required', () => {
  beforeEach(async () => {
    accountsOn = true
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    Element.prototype.scrollIntoView ??= () => {}
    localStorage.clear()
    localStorage.setItem(STORAGE_KEYS.lang, 'en')
    stubDisplayMode(true)
    await db.selfScreens.clear()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('sends a signed-out visitor from the check to sign in', async () => {
    renderAt('/screen/new')
    expect(await screen.findByText(/sign in or create a free account to use the app/i, {}, { timeout: 5000 })).toBeInTheDocument()
  })

  it('gates every personal tool', async () => {
    for (const path of ['/dashboard', '/doctor', '/food', '/plan', '/twin', '/me']) {
      const { unmount } = renderAt(path)
      expect(await screen.findByText(/sign in or create a free account/i, {}, { timeout: 5000 }), path).toBeInTheDocument()
      unmount()
    }
  })

  it('keeps the danger-sign check open without an account', async () => {
    renderAt('/screen/danger')
    await screen.findAllByRole('button', {}, { timeout: 5000 })
    expect(screen.queryByText(/sign in or create a free account/i)).not.toBeInTheDocument()
  })

  it('shows the installed-app welcome with account buttons, even with checks on the phone', async () => {
    await db.selfScreens.put(SYNTHETIC_SCREEN)
    renderAt('/')
    expect(await screen.findByRole('button', { name: /create a free account/i }, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /start the free check/i })).not.toBeInTheDocument()
  })

  it('needs consent before an account is created', async () => {
    renderAt('/screen/account')
    fireEvent.click(await screen.findByRole('button', { name: /new here/i }, { timeout: 5000 }))
    fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: 'test@example.org' } })
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'not-a-real-pass' } })
    fireEvent.click(screen.getByRole('button', { name: /^create account$/i }))
    expect(await screen.findByText(/tick the box to agree/i)).toBeInTheDocument()
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('lets someone who signed in on this phone keep using it offline', async () => {
    localStorage.setItem(STORAGE_KEYS.publicAccount, 'synthetic-user')
    renderAt('/me')
    expect(await screen.findByRole('heading', { name: /app version/i }, { timeout: 5000 })).toBeInTheDocument()
  })
})

describe('home and profile', () => {
  beforeEach(async () => {
    accountsOn = false
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    Element.prototype.scrollIntoView ??= () => {}
    localStorage.clear()
    localStorage.setItem(STORAGE_KEYS.lang, 'en')
    stubDisplayMode(true)
    await db.selfScreens.clear()
    await db.selfScreens.put(SYNTHETIC_SCREEN)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('opens on home, not on the last result', async () => {
    renderAt('/')
    expect(await screen.findByRole('button', { name: /my profile/i }, { timeout: 5000 })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /start a new check/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /full result/i })).not.toBeInTheDocument()
  })

  it('shows the result, history and version on My profile', async () => {
    renderAt('/me')
    expect(await screen.findByRole('button', { name: /full result/i }, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getByText(/earlier checks/i)).toBeInTheDocument()
    expect(screen.getByTestId('app-version')).toHaveTextContent(/^Version \d+\.\d+\.\d+ · \d{4}-\d{2}-\d{2}/)
  })

  it('check for updates explains itself where updates are not available', async () => {
    renderAt('/me')
    fireEvent.click(await screen.findByRole('button', { name: /check for updates/i }, { timeout: 5000 }))
    expect(await screen.findByRole('status')).toHaveTextContent(/install automatically|offline/i)
  })
})
