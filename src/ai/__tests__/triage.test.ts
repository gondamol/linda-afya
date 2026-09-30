import { describe, expect, it } from 'vitest'
import { emergencyAdvisory, navigatorTriage } from '../triage'

describe('navigatorTriage', () => {
  it('escalates on symptom red flags regardless of vitals', () => {
    expect(navigatorTriage({ message: 'I have crushing chest pain' })).toEqual({
      status: 'emergency',
      reasons: ['symptom_red_flag'],
    })
    expect(navigatorTriage({ message: 'nashindwa kupumua', bpSystolic: 118, bpDiastolic: 76 }).status).toBe('emergency')
  })

  it('escalates on hypertensive crisis readings (same threshold as screening)', () => {
    expect(navigatorTriage({ bpSystolic: 185, bpDiastolic: 95 }).reasons).toEqual(['bp_crisis'])
    expect(navigatorTriage({ bpDiastolic: 125 }).reasons).toEqual(['bp_crisis'])
    expect(navigatorTriage({ bpSystolic: 180, bpDiastolic: 120 }).status).toBe('routine')
  })

  it('reports both reasons when both apply', () => {
    expect(navigatorTriage({ message: 'amezimia', bpSystolic: 200 }).reasons).toEqual(['symptom_red_flag', 'bp_crisis'])
  })

  it('ignores missing or junk readings', () => {
    expect(navigatorTriage({ message: 'what should I eat for breakfast?' }).status).toBe('routine')
    expect(navigatorTriage({ bpSystolic: Number.NaN, bpDiastolic: -1 }).status).toBe('routine')
  })

  it('has a bilingual advisory that names emergency numbers', () => {
    expect(emergencyAdvisory('en')).toMatch(/999/)
    expect(emergencyAdvisory('sw')).toMatch(/DHARURA/)
  })
})
