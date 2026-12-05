import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Product copy stays within "screening, education, referral". The consumer app,
// its content and the AI prompts must not promise to reverse or cure disease.
// (The funder site may discuss remission as a research question; it is checked
// separately below for outright promises.)

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) return f === '__tests__' || f === 'site' ? [] : files(p)
    return /\.(ts|tsx)$/.test(f) ? [p] : []
  })
}

const CONSUMER = [
  ...files('src/pages'),
  ...files('src/components'),
  ...files('src/data'),
  ...files('src/learn'),
  'src/i18n/strings.ts',
  'api/coach.ts',
  'api/guidance.ts',
  ...files('api/gemini'),
]

// A line that forbids the word ("never ... reversible", 'no "reversal"') is fine.
const forbids = (line: string) => /\bnever\b|\bno "/i.test(line)

function offending(path: string, re: RegExp, allow: (line: string) => boolean = () => false): string[] {
  return readFileSync(path, 'utf8')
    .split('\n')
    .map((line, i) => ({ line, n: i + 1 }))
    .filter(({ line }) => re.test(line) && !forbids(line) && !allow(line) && !/\.reverse\(/.test(line))
    .map(({ line, n }) => `${path}:${n}: ${line.trim().slice(0, 120)}`)
}

describe('copy stays within screening, education and referral', () => {
  it('consumer copy and AI prompts never promise to reverse or cure', () => {
    const re = /\brevers(e|al|ing|ible)\b|\bcure[sd]?\b|remission (protocol|plan|path|roadmap|trajectory)|rudisha nyuma/i
    expect(CONSUMER.flatMap((p) => offending(p, re))).toEqual([])
  })

  it('consumer copy does not overclaim validation, availability or offline reach', () => {
    const re = /\bvalidated\b|100% offline|zero data|24\/7|ushauri wa kitaalamu|Kipimo rasmi/i
    // Lines that disclaim validation ("not validated", "do not claim a validated") are fine.
    const disclaims = (l: string) => /not (yet )?(been |be |a )?validated|claim a validated|validated risk model/i.test(l)
    expect(CONSUMER.flatMap((p) => offending(p, re, disclaims))).toEqual([])
  })

  it('consumer copy never names a specific medicine', () => {
    // The app may say "blood pressure medicine" or "insulin" as a hormone, but
    // never names a drug, class or brand: that is a health worker's job.
    const re = /\b(amlodipine|nifedipine|losartan|valsartan|telmisartan|enalapril|lisinopril|captopril|ramipril|hydrochlorothiazide|hctz|bendroflumethiazide|atenolol|metoprolol|propranolol|metformin|glibenclamide|gliclazide|glimepiride|sitagliptin|atorvastatin|simvastatin|rosuvastatin|aspirin|ace inhibitors?|beta.?blockers?|calcium.channel blockers?)\b/i
    expect([...CONSUMER, 'src/i18n/dangerStrings.ts'].flatMap((p) => offending(p, re))).toEqual([])
  })

  it('the old reversal-plan route is gone', () => {
    expect(() => statSync('api/gemini/reversal-plan.ts')).toThrow()
    expect(statSync('api/gemini/lifestyle-plan.ts').isFile()).toBe(true)
  })

  it('the funder site frames remission as research, not a promise', () => {
    const site = files('src/site')
    expect(site.flatMap((p) => offending(p, /\brevers(e|ing|al)\b (disease|diabetes|them)|\bcure\b/i))).toEqual([])
  })

  it('the metabolic twin and the ROI tool are labelled illustrative', () => {
    expect(readFileSync('src/pages/MetabolicTwin.tsx', 'utf8')).toMatch(/Illustrative simulation/)
    expect(readFileSync('src/pages/MetabolicTwin.tsx', 'utf8')).not.toMatch(/WHO\/ISH Non-Lab Model/)
    expect(readFileSync('api/gemini/enterprise-roi.ts', 'utf8')).toMatch(/illustrative: true/)
  })
})
