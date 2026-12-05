import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// The research plan (work packages, STEPS studies, remission trial roadmap) is
// kept in private/ so it is not visible on the public site before it is
// funded. Everything under src/ ships to every visitor's browser, so these
// checks fail if the plan leaks back into the code or if src/ imports private/.

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) return f === '__tests__' ? [] : files(p)
    return /\.(ts|tsx|json|css|html)$/.test(f) ? [p] : []
  })

const SHIPPED = [...files('src'), 'index.html']

const PROTECTED = [
  /fundable work packages/i,
  /first community-delivered remission/i,
  /community-delivered remission study/i,
  /nested remission trial/i,
  /STEPS Study [AB]/i,
  /phenotype for (African )?remission/i,
  /remission (trial|cohort|protocol)/i,
  /research ladder/i,
  /trials of community-delivered diabetes remission/i,
  /trial-ready cohort/i,
  /from feasibility to trials/i,
  /Duhuze Karera/i,
  /calibrate the tools/i,
  /risk tools validated for Kenya/i,
  /locally-tuned risk model/i,
]

describe('private research plan stays private', () => {
  it('no shipped file imports from private/', () => {
    const offenders = SHIPPED.filter((f) => /from\s+['"][./]*private\//.test(readFileSync(f, 'utf8')))
    expect(offenders).toEqual([])
  })

  it('no shipped file contains the protected research-plan phrases', () => {
    const hits: string[] = []
    for (const f of SHIPPED) {
      const text = readFileSync(f, 'utf8')
      for (const re of PROTECTED) if (re.test(text)) hits.push(`${f}: ${re}`)
    }
    expect(hits).toEqual([])
  })

  it('the private copy exists', () => {
    expect(readFileSync('private/funding-strategy.md', 'utf8')).toMatch(/Three fundable work packages/)
  })
})
