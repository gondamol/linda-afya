import { describe, expect, it } from 'vitest'
import { analyzeMealOffline } from '../mealGuide'
import { mentionsMedicineOrDose } from '../../ai/outputGuards'

describe('offline meal guide', () => {
  it('rates refined staples and sugar as raising blood sugar more', () => {
    const r = analyzeMealOffline('Mandazi and sweet tea', 'en')
    expect(r.glycemicIndex).toBe('High')
    expect(r.recognised).toEqual(expect.arrayContaining(['Mandazi']))
    expect(r.swaps.length).toBeGreaterThan(0)
  })

  it('rates beans, greens and fish as lower', () => {
    const r = analyzeMealOffline('tilapia with managu and beans', 'en')
    expect(r.glycemicIndex).toBe('Low')
    expect(r.sodiumRating).toBeNull()
  })

  it('flags salt from processed meat or added salt', () => {
    expect(analyzeMealOffline('smokies and chips', 'en').sodiumRating).toBe('High')
    expect(analyzeMealOffline('githeri with a lot of salt', 'en').sodiumRating).toBe('High')
  })

  it('does not mistake lemon juice for a sugary drink or bean stew for meat', () => {
    const r = analyzeMealOffline('bean stew with lemon juice', 'en')
    expect(r.recognised).toEqual(['Beans and lentils'])
    expect(r.glycemicIndex).toBe('Low')
  })

  it('says so when it recognises nothing', () => {
    const r = analyzeMealOffline('something', 'en')
    expect(r.glycemicIndex).toBeNull()
    expect(r.summary).toMatch(/could not recognise/)
  })

  it('works in Kiswahili', () => {
    const r = analyzeMealOffline('ugali na sukuma', 'sw')
    expect(r.glycemicIndex).toBe('High')
    expect(r.summary).toMatch(/sukari/)
  })

  it('never gives a number, a medicine or a dose', () => {
    const meals = ['ugali, fried beef and sukuma', 'chapati with beans', 'mandazi and sweet tea', 'rice and smokies with salt', 'uji wa wimbi', 'githeri with avocado']
    for (const lang of ['en', 'sw'] as const) {
      for (const m of meals) {
        const r = analyzeMealOffline(m, lang)
        const text = [r.summary, ...r.swaps.flatMap((s) => [s.original, s.alternative, s.benefit])].join(' ')
        expect(text).not.toMatch(/\d/)
        expect(mentionsMedicineOrDose(text)).toBe(false)
      }
    }
  })
})
