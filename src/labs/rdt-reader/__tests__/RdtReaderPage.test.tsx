import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEYS } from '../../../lib/storageKeys'
import { axeViolations } from '../../../test/axe'
import { RdtReaderPage } from '../RdtReaderPage'

const renderPage = () => render(<MemoryRouter><RdtReaderPage /></MemoryRouter>)

describe('test-strip reader prototype', () => {
  let fetchSpy: ReturnType<typeof vi.fn>
  beforeEach(() => {
    localStorage.clear()
    fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('is off by default and always shows the research-prototype label', () => {
    renderPage()
    expect(screen.getByText('Research prototype. Not for clinical decisions.')).toBeTruthy()
    expect(screen.getByText(/turned off/i)).toBeTruthy()
    expect(screen.queryByLabelText(/synthetic sample/i)).toBeNull()
  })

  it('suggests a reading, but saves nothing until the CHP confirms or overrides', async () => {
    localStorage.setItem(STORAGE_KEYS.labsRdtReader, 'on')
    const { container } = renderPage()
    fireEvent.change(screen.getByLabelText(/synthetic sample/i), { target: { value: 'control_only' } })
    expect(screen.getByTestId('rdt-suggested').textContent).toBe('Control line seen, no test line')

    const save = screen.getByRole('button', { name: /save/i }) as HTMLButtonElement
    expect(save.disabled).toBe(true)
    expect(localStorage.getItem(STORAGE_KEYS.labsRdtReadings)).toBeNull()

    // The CHP overrides the suggestion.
    fireEvent.click(screen.getByLabelText(/^Control line seen, test line seen/))
    expect(screen.getByRole('button', { name: /overrides the suggestion/i })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /save/i }))

    const rows = JSON.parse(localStorage.getItem(STORAGE_KEYS.labsRdtReadings)!)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ suggested: 'control_only', confirmed: 'control_and_test', overridden: true, source: 'sample' })
    // Results only: no image data is stored, and nothing is sent anywhere.
    expect(JSON.stringify(rows)).not.toMatch(/data:image|base64|pixels/i)
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(await axeViolations(container)).toEqual([])
  })

  it('never uses diagnosis words', () => {
    localStorage.setItem(STORAGE_KEYS.labsRdtReader, 'on')
    const { container } = renderPage()
    fireEvent.change(screen.getByLabelText(/synthetic sample/i), { target: { value: 'clear_two_lines' } })
    expect(container.textContent).not.toMatch(/\b(positive|negative|diagnos(is|ed)|malaria|diabetes|dose)\b/i)
  })
})
