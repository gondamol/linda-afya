import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

// A solid risk fill must carry its own on-colour for text: the fills differ in
// lightness (high takes dark text, the others white), so a hard-coded
// text-white or text-gray-900 next to one can fail WCAG AA.
const ALIAS: Record<string, string> = { green: 'low', yellow: 'moderate', orange: 'high', red: 'urgent', deepred: 'urgent' }

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return name === '__tests__' ? [] : sources(p)
    return /\.(tsx?|css)$/.test(name) ? [p] : []
  })
}

describe('risk fills use their matching text colour', () => {
  it('pairs every solid bg-risk-* with text-risk-on-*', () => {
    const bad: string[] = []
    const re = /bg-risk-(low|moderate|high|urgent|green|yellow|orange|red|deepred)(?![-/\w])((?:\s+[\w:/.[\]-]+){0,6})/g
    for (const file of sources('src')) {
      for (const m of readFileSync(file, 'utf8').matchAll(re)) {
        const level = ALIAS[m[1]] ?? m[1]
        const text = m[2].match(/(?:^|\s)text-((?:white|black|gray|slate|ink|risk|accent)[\w-]*)/)
        if (text && text[1] !== `risk-on-${level}`) bad.push(`${file}: ${m[0].trim()}`)
      }
    }
    expect(bad).toEqual([])
  })
})
