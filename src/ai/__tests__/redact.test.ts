import { describe, expect, it } from 'vitest'
import { redactIdentifiers } from '../redact'

const r = (s: string) => redactIdentifiers(s).text

describe('redactIdentifiers', () => {
  it('removes Kenyan phone numbers in common formats', () => {
    for (const p of ['0712345678', '0712 345 678', '+254712345678', '254 712-345-678', '0110123456']) {
      expect(r(`call me on ${p} please`)).not.toMatch(/\d{6}/)
      expect(redactIdentifiers(`call ${p}`).found).toContain('phone')
    }
  })

  it('removes names after a cue, in English and Swahili', () => {
    expect(r('Hello, my name is Amina Otieno and my BP is 150/95')).toBe('Hello, my name is [name] and my BP is 150/95')
    expect(r('Jina langu ni Wanjiru, nina kisukari')).toBe('Jina langu ni [name], nina kisukari')
    expect(r('Naitwa Baraka Kiprop')).toBe('Naitwa [name]')
  })

  it('removes ID numbers, emails, dates of birth and GPS', () => {
    expect(r('My ID is 23456789')).toBe('My ID is [id number]')
    expect(r('email me at someone@example.org')).toBe('email me at [email]')
    expect(r('I was born on 12/03/1980')).toBe('I was born on [date]')
    expect(r('born in 1975, sugar high')).toBe('[date], sugar high')
    expect(r('nilizaliwa 1968')).toBe('[date]')
    expect(r('I live at -0.0917, 34.7680')).toBe('I live at [location]')
  })

  it('keeps clinical readings and ordinary numbers', () => {
    const s = 'My BP is 182/124, sugar 14.2 mmol/L, I am 54 years old and walk 30 minutes'
    expect(r(s)).toBe(s)
    expect(redactIdentifiers(s).found).toEqual([])
  })
})
