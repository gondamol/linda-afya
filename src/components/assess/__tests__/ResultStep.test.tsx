// Integration test: renders the result step with a high-risk profile,
// verifies the scoring engine drives the UI correctly, and confirms that
// "Finish" persists a member + assessment to the (in-memory) store.
import 'fake-indexeddb/auto'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../../../auth/AuthContext'
import { db } from '../../../db/db'
import { nowIso } from '../../../db/ids'
import { I18nProvider } from '../../../i18n/I18nContext'
import { ResultStep } from '../ResultStep'
import { emptyWizard, type WizardState } from '../types'

const CHP_ID = 'chp-test-1'

// High combined risk: FINDRISC = 18 and CVD = red (male, smoker, diabetic).
const highRisk: WizardState = {
  ...emptyWizard,
  study_id: 'STUDY-001',
  name: 'Test Member',
  dob: '1958-01-01', // ~age 68 → age band 60+, FINDRISC age 4 pts
  sex: 'male',
  consented: true,
  weight: '95',
  height: '165', // BMI 34.9 → 3 pts
  waist: '110', // male >102 → 4 pts
  onAntihypertensives: true, // 2 pts
  historyHighGlucose: true, // 5 pts
  hasDiabetes: true,
  isSmoker: true,
  hasBpDevice: true,
  sbp: '185', // band 180
  dbp: '125', // crisis
}

beforeEach(async () => {
  await db.delete()
  await db.open()
  await db.users.add({
    id: CHP_ID,
    phone: '0700000000',
    role: 'chp',
    name: 'Test CHP',
    ward_id: null,
    pin_hash: 'x',
    created_at: nowIso(),
  })
  localStorage.setItem('linda-afya:session-uid', CHP_ID)
  // These checks use the Swahili referral wording.
  localStorage.setItem('linda-afya:lang', 'sw')
})

function renderStep(onSaved = vi.fn()) {
  render(
    <MemoryRouter>
      <I18nProvider>
        <AuthProvider>
          <ResultStep state={highRisk} set={() => {}} onBack={() => {}} onSaved={onSaved} />
        </AuthProvider>
      </I18nProvider>
    </MemoryRouter>,
  )
  return onSaved
}

describe('ResultStep — high-risk integration', () => {
  it('shows the HIGH-risk banner with the exact Swahili referral message', () => {
    renderStep()
    expect(screen.getByText('HATARI KUBWA')).toBeInTheDocument()
    expect(screen.getByText('Tafadhali nenda hospitali leo.')).toBeInTheDocument()
  })

  it('shows FINDRISC 18/18 and the red CVD range, plus the crisis warning', () => {
    renderStep()
    expect(screen.getByText('18/18')).toBeInTheDocument()
    expect(screen.getByText('30% to < 40%')).toBeInTheDocument() // red
    expect(screen.getByText(/Shinikizo la damu liko juu sana/)).toBeInTheDocument()
  })

  it('persists a member and assessment on Finish', async () => {
    const onSaved = renderStep()
    // Wait until AuthProvider has restored the session user.
    await waitFor(() => expect(localStorage.getItem('linda-afya:session-uid')).toBe(CHP_ID))

    await userEvent.click(screen.getByText('Maliza na hifadhi'))

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    const members = await db.members.toArray()
    const assessments = await db.assessments.toArray()
    expect(members).toHaveLength(1)
    expect(assessments).toHaveLength(1)
    expect(assessments[0].findrisc_score).toBe(18)
    expect(assessments[0].cvd_risk_colour).toBe('red')
    expect(assessments[0].combined_risk_level).toBe('high')
    // PII stays in its own table, not on the clinical record.
    const pii = await db.memberPii.get(members[0].id)
    expect(pii?.name).toBe('Test Member')
  })
})
