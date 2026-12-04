import 'fake-indexeddb/auto'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n/I18nContext'
import { ThemeProvider } from '../../theme/ThemeContext'
import { db } from '../../db/db'
import { createMember } from '../../db/repo'

vi.mock('../../auth/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'chp1', role: 'chp', name: 'Test CHP' } }),
}))
vi.mock('../../db/sync', async (orig) => ({
  ...(await orig<typeof import('../../db/sync')>()),
  flushSyncQueue: vi.fn().mockResolvedValue({ pushed: 0, remaining: 0, skipped: true }),
}))

const { DangerCheck } = await import('../DangerCheck')
const { ReferralNoteView } = await import('../ReferralNoteView')

beforeEach(async () => {
  await db.delete()
  await db.open()
  localStorage.clear()
  localStorage.setItem('linda-afya:lang', 'en')
})

describe('CHP danger-sign check → referral note', () => {
  it('saves an urgent check, opens the note with identity, and records the outcome', async () => {
    const m = await createMember({
      study_id: 'LA-SYN-77',
      chp_id: 'chp1',
      dob: '1970-01-01',
      sex: 'male',
      ward_id: null,
      name: 'Synthetic Person',
      phone: '0700000000',
      consented: true,
    })
    render(
      <MemoryRouter initialEntries={[`/danger-check/${m.id}`]}>
        <ThemeProvider>
        <I18nProvider>
          <Routes>
            <Route path="/danger-check/:memberId" element={<DangerCheck />} />
            <Route path="/referral/:checkId" element={<ReferralNoteView />} />
          </Routes>
        </I18nProvider>
        </ThemeProvider>
      </MemoryRouter>,
    )

    // Male: no pregnancy question.
    await screen.findByText('Signs now')
    expect(screen.queryByText('Pregnant or gave birth recently?')).toBeNull()

    await userEvent.click(screen.getByLabelText('Open sore (ulcer) on the foot'))
    expect(screen.getByRole('alert')).toHaveTextContent('Refer urgently, now')
    await userEvent.type(screen.getByLabelText('Referred to (facility)'), 'Facility (synthetic)')
    await userEvent.click(screen.getByRole('button', { name: 'Save and make referral note' }))

    await screen.findByRole('article')
    expect(screen.getByRole('article')).toHaveTextContent('Synthetic Person')
    expect(screen.getByRole('article')).toHaveTextContent('Foot sore, infection or poor blood flow')
    expect(screen.getByRole('button', { name: /Print/ })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Reached care' }))
    await waitFor(async () => {
      const [c] = await db.dangerChecks.toArray()
      expect(c.referral_outcome).toBe('reached_care')
    })
    const [c] = await db.dangerChecks.toArray()
    expect(c.level).toBe('URGENT_REFERRAL')
    expect(c.pregnancy_status).toBe('not_applicable')
    expect(JSON.stringify(c)).not.toContain('Synthetic Person')
  })
})
