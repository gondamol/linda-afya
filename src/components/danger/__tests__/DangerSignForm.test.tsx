import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DangerSignForm } from '../DangerSignForm'
import type { DangerSignInput } from '../../../scoring/dangerSignTypes'

function Harness({ lang = 'en' as const }) {
  const [value, setValue] = useState<DangerSignInput>({ signs: {}, sex: 'female' })
  return <DangerSignForm lang={lang} value={value} onChange={setValue} />
}

describe('DangerSignForm glucose units', () => {
  it('shows the reading in both units so a wrong unit is easy to spot', () => {
    render(<Harness />)
    fireEvent.change(screen.getByLabelText(/sugar|glucose/i), { target: { value: '45' } })
    // 45 "mmol/L" is implausible as a real reading; showing 810 mg/dL makes the slip visible.
    expect(screen.getByTestId('glucose-both-units').textContent).toContain('45.0 mmol/L = 810 mg/dL')
    fireEvent.change(screen.getByLabelText('Unit'), { target: { value: 'mg/dL' } })
    expect(screen.getByTestId('glucose-both-units').textContent).toContain('2.5 mmol/L = 45 mg/dL')
  })
})
