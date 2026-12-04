import { render, screen, act, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, beforeEach } from 'vitest'
import { I18nProvider } from '../../i18n/I18nContext'
import { OfflineQueueToast } from '../OfflineQueueToast'

describe('OfflineQueueToast', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders offline alert when offline event triggers', async () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <OfflineQueueToast />
        </I18nProvider>
      </MemoryRouter>
    )

    // Trigger offline event
    act(() => {
      window.dispatchEvent(new Event('offline'))
    })

    expect(screen.getByText(/Offline Mode Active|Hali ya Nje ya Mtandao/i)).toBeInTheDocument()
    expect(screen.getByText(/Kocha wa Linda Afya|the Linda Afya Coach/i)).toBeInTheDocument()
  })

  it('shows queued questions count when items exist in localStorage', async () => {
    localStorage.setItem(
      'afya_expert_offline_queue',
      JSON.stringify([
        { id: 'q1', status: 'queued_offline', question: 'Test question' },
        { id: 'q2', status: 'queued_offline', question: 'Second question' },
      ])
    )

    render(
      <MemoryRouter>
        <I18nProvider>
          <OfflineQueueToast />
        </I18nProvider>
      </MemoryRouter>
    )

    act(() => {
      window.dispatchEvent(new Event('offline'))
    })

    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('allows user to dismiss toast with Dismiss button', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <I18nProvider>
          <OfflineQueueToast />
        </I18nProvider>
      </MemoryRouter>
    )

    act(() => {
      window.dispatchEvent(new Event('offline'))
    })

    const dismissBtn = screen.getByRole('button', { name: /Dismiss|Nimeelewa/i })
    await user.click(dismissBtn)

    await waitFor(() => {
      expect(screen.queryByText(/Offline Mode Active|Hali ya Nje ya Mtandao/i)).not.toBeInTheDocument()
    })
  })
})
