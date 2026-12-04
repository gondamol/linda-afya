import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { ExpandableTips } from '../ExpandableTips'
import { I18nProvider } from '../../i18n/I18nContext'
import { DAILY_HEALTH_BYTES } from '../../data/dailyHealthBytes'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('ExpandableTips Component', () => {
  beforeEach(() => {
    localStorage.setItem('linda-afya:lang', 'en')
    mockNavigate.mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders expandable health tips without navigating to a new page', () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <ExpandableTips />
        </I18nProvider>
      </MemoryRouter>
    )

    expect(screen.getByText(/Expandable Health Tips/i)).toBeInTheDocument()
    expect(screen.getByText(/10-Minute Post-Meal Walk/i)).toBeInTheDocument()
  })

  it('expands a health tip card on tap to reveal detailed mechanism and action items in-place', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <I18nProvider>
          <ExpandableTips tips={DAILY_HEALTH_BYTES} />
        </I18nProvider>
      </MemoryRouter>
    )

    // The biological mechanism should initially not be visible for the first tip
    expect(screen.queryByText(/GLUT-4 transporters/i)).not.toBeInTheDocument()

    // Tap on the first card
    const tipHeader = screen.getByText(/10-Minute Post-Meal Walk/i)
    await user.click(tipHeader)

    // Now the in-depth mechanism, action item, and doctor CTA are expanded in-place!
    expect(screen.getByText(/GLUT-4 transporters/i)).toBeInTheDocument()
    expect(screen.getByText(/Take a gentle stroll around your compound/i)).toBeInTheDocument()
    expect(screen.getByText(/Biological Mechanism & Physiology:/i)).toBeInTheDocument()

    // Tap again to collapse
    await user.click(tipHeader)
    expect(screen.queryByText(/GLUT-4 transporters/i)).not.toBeInTheDocument()
  })

  it('expands all and collapses all tips with the header toggle button', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <I18nProvider>
          <ExpandableTips tips={DAILY_HEALTH_BYTES.slice(0, 3)} />
        </I18nProvider>
      </MemoryRouter>
    )

    const toggleAllBtn = screen.getByRole('button', { name: /Expand All/i })
    await user.click(toggleAllBtn)

    // All should be expanded
    expect(screen.getByText(/GLUT-4 transporters/i)).toBeInTheDocument()
    expect(screen.getByText(/protective viscous mesh/i)).toBeInTheDocument()

    // Button should change to "Collapse All"
    const collapseAllBtn = screen.getByRole('button', { name: /Collapse All/i })
    await user.click(collapseAllBtn)

    expect(screen.queryByText(/GLUT-4 transporters/i)).not.toBeInTheDocument()
  })

  it('filters tips when tapping category filter chips', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <I18nProvider>
          <ExpandableTips tips={DAILY_HEALTH_BYTES} allowFilter={true} />
        </I18nProvider>
      </MemoryRouter>
    )

    // Tap 'Blood Pressure' filter chip
    const bpFilterBtn = screen.getByRole('button', { name: /Blood Pressure/i, pressed: false })
    await user.click(bpFilterBtn)

    // Should show blood pressure tip
    expect(screen.getByText(/Potassium Counteracts Salt/i)).toBeInTheDocument()
    // Should filter out activity tip
    expect(screen.queryByText(/10-Minute Post-Meal Walk/i)).not.toBeInTheDocument()
  })

  it('triggers Linda Afya Coach consultation when clicking "Ask the Linda Afya Coach"', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <I18nProvider>
          <ExpandableTips defaultExpandedId="post-meal-walk" />
        </I18nProvider>
      </MemoryRouter>
    )

    const askDoctorBtn = screen.getByRole('button', { name: /Ask the Linda Afya Coach/i })
    await user.click(askDoctorBtn)

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining('/doctor?prompt=')
    )
  })

  it('supports Swahili localization', () => {
    localStorage.setItem('linda-afya:lang', 'sw')
    render(
      <MemoryRouter>
        <I18nProvider>
          <ExpandableTips defaultExpandedId="post-meal-walk" />
        </I18nProvider>
      </MemoryRouter>
    )

    expect(screen.getByText(/Dondoo za Afya Zinazopanuka/i)).toBeInTheDocument()
    expect(screen.getByText(/Matembezi ya Dakika 10 Baada ya Mlo/i)).toBeInTheDocument()
    expect(screen.getByText(/⚡ Kitendo cha Leo \(Action Item\):/i)).toBeInTheDocument()
    expect(screen.getByText(/Muulize Kocha wa Linda Afya/i)).toBeInTheDocument()
  })
})
