import { describe, expect, it } from 'vitest'
import { detectEmergency } from '../coach'

describe('detectEmergency', () => {
  it('flags emergency red flags in English', () => {
    expect(detectEmergency('I have crushing chest pain')).toBe(true)
    expect(detectEmergency("I can't breathe properly")).toBe(true)
    expect(detectEmergency('my face is drooping and speech is slurred')).toBe(true)
    expect(detectEmergency('he fainted and is unconscious')).toBe(true)
  })

  it('flags emergency red flags in Swahili', () => {
    expect(detectEmergency('nina maumivu ya kifua')).toBe(true)
    expect(detectEmergency('nashindwa kupumua')).toBe(true)
    expect(detectEmergency('dalili za kiharusi')).toBe(true)
    expect(detectEmergency('amezimia ghafla')).toBe(true)
  })

  it('does not flag ordinary lifestyle questions', () => {
    expect(detectEmergency('how can I lower my blood sugar?')).toBe(false)
    expect(detectEmergency('naweza kupunguzaje shinikizo la damu?')).toBe(false)
    expect(detectEmergency('what should I eat for breakfast?')).toBe(false)
  })
})
