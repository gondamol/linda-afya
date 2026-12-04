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

describe('askCoach — identifiers never leave the device', () => {
  it('redacts typed names and phone numbers before sending', async () => {
    const { askCoach } = await import('../coach')
    let sent = ''
    const original = globalThis.fetch
    globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
      sent = String(init?.body ?? '')
      return new Response(JSON.stringify({ text: 'ok' }), { status: 200 })
    }) as typeof fetch
    try {
      await askCoach([{ role: 'user', content: 'My name is Juma Otieno, 0712345678. Is 150/95 high?' }], 'en')
    } finally {
      globalThis.fetch = original
    }
    expect(sent).not.toMatch(/Juma|Otieno|0712345678/)
    expect(sent).toContain('150/95')
  })
})
