import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { DangerSelfCheck } from '../DangerSelfCheck'

const renderPage = () =>
  render(
    <MemoryRouter>
      <DangerSelfCheck />
    </MemoryRouter>,
  )

describe('DangerSelfCheck (public)', () => {
  it('starts in English with no danger found', () => {
    renderPage()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Check for danger signs')
    expect(screen.getByRole('status')).toHaveTextContent('No danger signs found')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('switches to Swahili with no danger found', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Kiswahili' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Angalia dalili za hatari')
    expect(screen.getByRole('status')).toHaveTextContent('Hakuna dalili za hatari')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows an urgent banner with emergency numbers when a sign is ticked', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Kiswahili' }))
    await userEvent.click(screen.getByLabelText('Maumivu au kubanwa kifuani'))
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Mpeleke hospitali haraka')
    expect(screen.getByRole('link', { name: /999/ })).toHaveAttribute('href', 'tel:999')
    expect(screen.getByRole('link', { name: /112/ })).toHaveAttribute('href', 'tel:112')
  })

  it('switches to English and evaluates readings', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'English' }))
    await userEvent.click(screen.getByLabelText('Not pregnant'))
    await userEvent.type(screen.getByLabelText('Blood sugar (finger-prick)'), '3.2')
    expect(screen.getByRole('alert')).toHaveTextContent('Blood sugar reading is low')
  })

  it('hides pregnancy signs once "not pregnant" is chosen but keeps fits', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByLabelText('Pain in the upper belly')).toBeInTheDocument()
    await userEvent.click(screen.getByLabelText('Not pregnant'))
    expect(screen.queryByLabelText('Pain in the upper belly')).toBeNull()
    expect(screen.getByLabelText('Fits or convulsions')).toBeInTheDocument()
  })

  it('never shows a medicine name', async () => {
    const { container } = renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Kiswahili' }))
    await userEvent.click(screen.getByLabelText('Anatokwa jasho jingi (jasho baridi)'))
    expect(container.textContent).not.toMatch(/insulin|metformin|glucose tablet|vidonge/i)
  })
})
