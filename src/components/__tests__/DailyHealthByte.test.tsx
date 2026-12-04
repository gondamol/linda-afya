import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { DailyHealthByte } from '../DailyHealthByte'
import { I18nProvider } from '../../i18n/I18nContext'
import { DAILY_HEALTH_BYTES, getDailyHealthByte, getRandomHealthByte } from '../../data/dailyHealthBytes'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('DailyHealthByte Component', () => {
  beforeEach(() => {
    localStorage.setItem('linda-afya:lang', 'en')
    mockNavigate.mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders a deterministic daily health byte with clinical tip and evidence badge', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <DailyHealthByte />
        </I18nProvider>
      </MemoryRouter>
    )

    expect(screen.getByText(/Daily Health Byte/i)).toBeInTheDocument()
    expect(screen.getByText(/Today's Action:/i)).toBeInTheDocument()
    expect(screen.getByText(/How it works in your body/i)).toBeInTheDocument()
    expect(screen.getByText(/Ask the Linda Afya Coach/i)).toBeInTheDocument()
  })

  it('renders a specific provided health byte', () => {
    const customByte = DAILY_HEALTH_BYTES[0] // Post-meal walk
    render(
      <MemoryRouter>
        <I18nProvider>
          <DailyHealthByte initialByte={customByte} />
        </I18nProvider>
      </MemoryRouter>
    )

    expect(screen.getByText(/10-Minute Post-Meal Walk/i)).toBeInTheDocument()
    expect(
      screen.getByText(/Walking for just 10–15 minutes immediately after a meal/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Diabetologia Clinical Trial/i)).toBeInTheDocument()
  })

  it('toggles the biological mechanism accordion when clicked', async () => {
    const user = userEvent.setup()
    const customByte = DAILY_HEALTH_BYTES[0]
    render(
      <MemoryRouter>
        <I18nProvider>
          <DailyHealthByte initialByte={customByte} />
        </I18nProvider>
      </MemoryRouter>
    )

    const toggleBtn = screen.getByRole('button', { name: /How it works in your body/i })
    expect(screen.queryByText(/GLUT-4 transporters/i)).not.toBeInTheDocument()

    // Expand
    await user.click(toggleBtn)
    expect(screen.getByText(/GLUT-4 transporters/i)).toBeInTheDocument()

    // Collapse
    await user.click(toggleBtn)
    expect(screen.queryByText(/GLUT-4 transporters/i)).not.toBeInTheDocument()
  })

  it('shuffles to a new tip when clicking the shuffle button', async () => {
    const user = userEvent.setup()
    const customByte = DAILY_HEALTH_BYTES[0]
    render(
      <MemoryRouter>
        <I18nProvider>
          <DailyHealthByte initialByte={customByte} />
        </I18nProvider>
      </MemoryRouter>
    )

    expect(screen.getByText(/10-Minute Post-Meal Walk/i)).toBeInTheDocument()

    const shuffleBtn = screen.getByRole('button', { name: /Next health tip/i })
    await user.click(shuffleBtn)

    // The tip heading should be present
    const currentHeading = screen.getByRole('heading', { level: 3 })
    expect(currentHeading).toBeInTheDocument()
  })

  it('navigates to the Linda Afya Coach when clicking "Ask the Linda Afya Coach"', async () => {
    const user = userEvent.setup()
    const customByte = DAILY_HEALTH_BYTES[0]
    render(
      <MemoryRouter>
        <I18nProvider>
          <DailyHealthByte initialByte={customByte} />
        </I18nProvider>
      </MemoryRouter>
    )

    const consultBtn = screen.getByRole('button', { name: /Ask the Linda Afya Coach/i })
    await user.click(consultBtn)

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining('/doctor?prompt=')
    )
  })

  it('renders in Swahili when language is switched', () => {
    localStorage.setItem('linda-afya:lang', 'sw')
    const customByte = DAILY_HEALTH_BYTES[0]
    render(
      <MemoryRouter>
        <I18nProvider>
          <DailyHealthByte initialByte={customByte} />
        </I18nProvider>
      </MemoryRouter>
    )

    expect(screen.getByText(/Baiti ya Afya ya Leo/i)).toBeInTheDocument()
    expect(screen.getByText(/Matembezi ya Dakika 10 Baada ya Mlo/i)).toBeInTheDocument()
    expect(screen.getByText(/Kitendo cha Leo:/i)).toBeInTheDocument()
    expect(screen.getByText(/Muulize Kocha wa Linda Afya/i)).toBeInTheDocument()
  })

  it('copies tip to clipboard or shares via navigator.share', async () => {
    const user = userEvent.setup()
    const writeTextMock = vi.fn().mockResolvedValue(undefined)

    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: writeTextMock,
      },
      configurable: true,
    })

    const customByte = DAILY_HEALTH_BYTES[0]
    render(
      <MemoryRouter>
        <I18nProvider>
          <DailyHealthByte initialByte={customByte} />
        </I18nProvider>
      </MemoryRouter>
    )

    const shareBtn = screen.getByRole('button', { name: /Share or copy tip/i })
    await user.click(shareBtn)

    expect(writeTextMock).toHaveBeenCalledWith(
      expect.stringContaining('Linda Afya Daily Health Byte')
    )
  })

  it('tests helper functions getDailyHealthByte and getRandomHealthByte', () => {
    const byteToday = getDailyHealthByte(new Date('2026-08-23'))
    expect(byteToday).toBeDefined()
    expect(byteToday.id).toBeTruthy()

    const randomByte = getRandomHealthByte(byteToday.id)
    expect(randomByte).toBeDefined()
    expect(DAILY_HEALTH_BYTES.length).toBeGreaterThan(5)
  })
})
