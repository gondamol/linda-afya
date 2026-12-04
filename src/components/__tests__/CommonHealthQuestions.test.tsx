import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { CommonHealthQuestions } from '../doctor/CommonHealthQuestions'
import { I18nProvider } from '../../i18n/I18nContext'
import type { UserBiometricProfile } from '../../types/navigator'

const mockProfile: UserBiometricProfile = {
  age: 48,
  sex: 'female',
  heightCm: 165,
  weightKg: 76,
  waistCm: 88,
  bpSystolic: 144,
  bpDiastolic: 92,
  fastingGlucoseMmol: 6.8,
  riskCategory: 'High Risk',
  findriscScore: 17,
  cvdRiskScore: 14,
  medications: ['Amlodipine 5mg'],
  familyHistory: ['diabetes'],
}

describe('CommonHealthQuestions Component', () => {
  beforeEach(() => {
    localStorage.setItem('linda-afya:lang', 'en')
  })

  it('renders common NCD health questions and category filters in English', () => {
    const onConsultAI = vi.fn()
    render(
      <I18nProvider>
        <CommonHealthQuestions profile={mockProfile} onConsultAI={onConsultAI} />
      </I18nProvider>
    )

    // Heading and badge
    expect(screen.getByText(/Common Health Questions/i)).toBeInTheDocument()
    expect(screen.getByText(/Zero Data Required/i)).toBeInTheDocument()

    // Questions visible
    expect(
      screen.getByText(/What do my Blood Pressure numbers/i)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Can Type 2 Diabetes actually be put into remission/i)
    ).toBeInTheDocument()
    expect(
      screen.getByText(/What are the best Kenyan whole-grain swaps for sifted white maize ugali/i)
    ).toBeInTheDocument()
  })

  it('filters questions when typing in the search bar', async () => {
    const user = userEvent.setup()
    const onConsultAI = vi.fn()
    render(
      <I18nProvider>
        <CommonHealthQuestions profile={mockProfile} onConsultAI={onConsultAI} />
      </I18nProvider>
    )

    const searchInput = screen.getByPlaceholderText(/Search questions or keywords/i)
    await user.type(searchInput, 'ugali')

    expect(
      screen.getByText(/What are the best Kenyan whole-grain swaps for sifted white maize ugali/i)
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/What do my Blood Pressure numbers/i)
    ).not.toBeInTheDocument()
  })

  it('filters questions by category pill click', async () => {
    const user = userEvent.setup()
    const onConsultAI = vi.fn()
    render(
      <I18nProvider>
        <CommonHealthQuestions profile={mockProfile} onConsultAI={onConsultAI} />
      </I18nProvider>
    )

    const medCategoryBtn = screen.getByRole('button', { name: /Medications/i })
    await user.click(medCategoryBtn)

    expect(
      screen.getByText(/Can I stop taking my blood pressure or diabetes medication/i)
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/Can Type 2 Diabetes actually be put into remission/i)
    ).not.toBeInTheDocument()
  })

  it('triggers onConsultAI when clicking "Ask the Coach with my readings"', async () => {
    const user = userEvent.setup()
    const onConsultAI = vi.fn()
    render(
      <I18nProvider>
        <CommonHealthQuestions profile={mockProfile} onConsultAI={onConsultAI} />
      </I18nProvider>
    )

    // The first item (bp-reading-meaning) is expanded by default
    const consultBtn = screen.getByRole('button', { name: /Ask the Coach with my readings/i })
    await user.click(consultBtn)

    expect(onConsultAI).toHaveBeenCalledTimes(1)
    expect(onConsultAI).toHaveBeenCalledWith(
      expect.stringContaining('My blood pressure is currently recorded in my profile'),
      'hypertension'
    )
  })

  it('renders in Swahili when lang is sw', () => {
    localStorage.setItem('linda-afya:lang', 'sw')
    const onConsultAI = vi.fn()
    render(
      <I18nProvider>
        <CommonHealthQuestions profile={mockProfile} onConsultAI={onConsultAI} />
      </I18nProvider>
    )

    expect(screen.getByText(/Maswali ya Kawaida ya Afya/i)).toBeInTheDocument()
    expect(screen.getByText(/Bila Bando/i)).toBeInTheDocument()
    expect(
      screen.getByText(/Nambari za kipimo cha shinikizo la damu/i)
    ).toBeInTheDocument()
  })
})
