import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DARK, LIGHT, REQUIRED_PAIRS, WHITE, contrast, cssVar, hexToChannels, type Palette } from '../tokens'

const themes: [string, Palette][] = [
  ['light', LIGHT],
  ['dark', DARK],
]

describe('WCAG AA contrast for every text/background pair', () => {
  for (const [name, p] of themes) {
    it.each(REQUIRED_PAIRS)(`${name}: %s on %s ≥ %d:1`, (fg, bg, min) => {
      const fgHex = fg === 'white' ? WHITE : p[fg]
      expect(contrast(fgHex, p[bg])).toBeGreaterThanOrEqual(min)
    })
  }
})

describe('contrast()', () => {
  it('matches known WCAG values', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 1)
    expect(contrast('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5)
    expect(contrast('#767676', '#FFFFFF')).toBeCloseTo(4.54, 1)
  })
})

describe('index.css mirrors tokens.ts', () => {
  const css = readFileSync('src/index.css', 'utf8')
  const block = (selector: string) => {
    const m = css.match(new RegExp(`${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`))
    if (!m) throw new Error(`no ${selector} block`)
    return m[1]
  }
  for (const [selector, p] of [
    [':root', LIGHT],
    ['.dark', DARK],
  ] as const) {
    it(`${selector} defines every token with the same value`, () => {
      const body = block(selector)
      for (const key of Object.keys(p) as (keyof Palette)[]) {
        expect(body, `${selector} ${cssVar(key)}`).toContain(`${cssVar(key)}: ${hexToChannels(p[key])};`)
      }
    })
  }
})
