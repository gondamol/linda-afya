import { describe, expect, it } from 'vitest'
import { readStrip } from '../analyze'
import { SAMPLES, syntheticStrip } from '../synthetic'

describe('readStrip on the named synthetic samples', () => {
  const read = (k: keyof typeof SAMPLES) => readStrip(syntheticStrip(SAMPLES[k]))

  it('two clear lines', () => {
    const r = read('clear_two_lines')
    expect(r.reading).toBe('control_and_test')
    expect(r.confidence).toBe('high')
  })
  it('a faint test line is flagged for a second look', () => {
    const r = read('faint_test')
    expect(r.notes).toContain('faint_test_line')
    expect(r.confidence).toBe('low')
  })
  it('control line only', () => {
    expect(read('control_only')).toMatchObject({ reading: 'control_only', confidence: 'high' })
  })
  it('no control line is invalid, even with a test line', () => {
    expect(read('no_control')).toMatchObject({ reading: 'invalid', notes: ['no_control_line'] })
  })
  it('a dark photo is unreadable', () => {
    expect(read('too_dark')).toMatchObject({ reading: 'unreadable', notes: ['too_dark'] })
  })
  it('a blurry photo is unreadable', () => {
    expect(read('blurry')).toMatchObject({ reading: 'unreadable', notes: ['blurry'] })
  })
  it('tiny and blank images are unreadable', () => {
    expect(readStrip(syntheticStrip({ control: 1, test: 1, width: 20, height: 10 })).notes).toEqual(['too_small'])
    expect(readStrip(syntheticStrip({ control: 0, test: 0, noise: 0 })).reading).toBe('unreadable')
  })
})

describe('readStrip across many synthetic strips', () => {
  // Synthetic sweep: random line strengths and noise. Not evidence about real strips.
  it('reads clear cases correctly and never calls a missing control line valid', () => {
    let clear = 0
    let clearCorrect = 0
    for (let seed = 1; seed <= 300; seed++) {
      const control = seed % 5 === 0 ? 0 : 0.5 + (seed % 7) / 14
      const test = seed % 3 === 0 ? 0 : 0.35 + (seed % 11) / 22
      const r = readStrip(syntheticStrip({ control, test, noise: 2 + (seed % 6), seed }))
      if (control === 0) {
        expect(['invalid', 'unreadable']).toContain(r.reading)
        continue
      }
      clear++
      const expected = test > 0 ? 'control_and_test' : 'control_only'
      if (r.reading === expected) clearCorrect++
    }
    expect(clearCorrect / clear).toBeGreaterThanOrEqual(0.97)
  }, 30_000) // 300 images: slow when the whole suite runs in parallel
})
