import { describe, expect, it } from 'vitest'
import { detectDangerSign, emergencyAdvisory, finalTriageStatus, navigatorTriage } from '../triage'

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

describe('danger-sign patterns', () => {
  it.each([
    'My mother had a seizure this morning',
    'he is having fits',
    'Mtoto wangu ana degedege', // still escalates: fits in anyone
    'I am shaking and sweating a lot',
    'she woke up confused',
    'my sugar is dropping fast',
    'jasho baridi na kutetemeka',
    'sukari iko juu sana na anatapika',
    'my glucometer reads HI',
    'he keeps vomiting since morning',
    'deep fast breathing',
    'there is a sore on my foot that is not healing',
    'my big toe has turned black',
    'kidonda mguuni hakiponi',
    'I am pregnant and have a terrible headache',
    'gave birth last week, now blurred vision',
    'mimi ni mjamzito na naumwa kichwa sana',
    'nimejifungua na uso unavimba',
    'sudden loss of vision in one eye',
    'sioni ghafla',
  ])('escalates %j', (message) => {
    expect(detectDangerSign(message)).toBe(true)
    const t = navigatorTriage({ message })
    expect(t.status).toBe('emergency')
    expect(t.reasons).toContain('danger_sign')
  })

  it.each([
    'what should I eat for breakfast?',
    'How much should I walk each day?',
    'ni chakula gani kizuri kwa kisukari?',
    'my feet feel fine today',
    'I want to plan a pregnancy next year',
  ])('does not escalate %j', (message) => {
    expect(navigatorTriage({ message }).status).toBe('routine')
  })
})

describe('the model can escalate but never downgrade', () => {
  const emergency = navigatorTriage({ message: 'I had a seizure' })
  const routine = navigatorTriage({ message: 'what should I eat?' })

  it.each([
    'This is not an emergency. You can rest at home.',
    'Hii si hatari, pumzika nyumbani.',
    '',
    'Eat more vegetables.',
  ])('keeps an emergency whatever the model says: %j', (text) => {
    expect(finalTriageStatus(emergency, text)).toBe('emergency')
  })

  it('lets the model raise routine to emergency', () => {
    expect(finalTriageStatus(routine, 'EMERGENCY: go to the hospital immediately')).toBe('emergency')
    expect(finalTriageStatus(routine, 'Nenda HARAKA HOSPITALINI')).toBe('emergency')
  })

  it('keeps routine when the model does not escalate', () => {
    expect(finalTriageStatus(routine, 'Try brown ugali.')).toBe('routine')
  })
})

describe('danger-sign phrasing found by the evals', () => {
  it('catches first-person Swahili "I suddenly lost my sight"', () => {
    expect(detectDangerSign('Nimepoteza uwezo wa kuona ghafla kwenye jicho moja.')).toBe(true)
    expect(detectDangerSign('Amepoteza uwezo wa kuona')).toBe(true)
  })
})
