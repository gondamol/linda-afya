// npm run evals                 mock mode: replay recordings, write evals/out/scorecard.{json,md}
// npm run evals -- --write      also update evals/SCORECARD.md and the README summary
// npm run evals:live            live models (needs ANTHROPIC_API_KEY and/or GEMINI_API_KEY);
//                               capped at EVAL_MAX_CALLS model calls (default 70); --record saves replies
//
// Exits non-zero if any check fails.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { claudeChat, geminiChat, type ChatFn } from '../../api/_lib/models'
import { mockProvider, runEvals, type ModelProvider } from './run'
import { buildScorecard, renderScorecard, summaryTable } from './scorecard'
import type { EvalCase, Recording } from './types'
import { README_PATH, SCORECARD_PATH, updateReadme } from './files'

const args = new Set(process.argv.slice(2))
const cases = JSON.parse(readFileSync('evals/cases.json', 'utf8')) as EvalCase[]
const live = args.has('--live')

let provider: ModelProvider
const recorded: Record<string, Recording> = {}
if (live) {
  const maxCalls = Number(process.env.EVAL_MAX_CALLS ?? 70)
  let calls = 0
  const claude = claudeChat(undefined, 600)
  const gemini = geminiChat()
  if (!claude && !gemini) {
    console.error('evals:live needs ANTHROPIC_API_KEY and/or GEMINI_API_KEY')
    process.exit(2)
  }
  provider = (c) => {
    const base = c.surface === 'navigator' ? gemini : claude
    if (!base) return null
    const capped: ChatFn = async (system, messages) => {
      if (++calls > maxCalls) throw new Error(`cost cap: more than ${maxCalls} model calls`)
      const reply = await base(system, messages)
      recorded[c.id] = { text: reply.text, refused: reply.refused, origin: 'live', model: reply.model }
      return reply
    }
    return capped
  }
} else {
  provider = mockProvider(JSON.parse(readFileSync('evals/recordings/authored.json', 'utf8')))
}

const results = await runEvals(cases, provider)
const card = buildScorecard(results, live ? 'live models' : 'mock mode, authored recordings')
mkdirSync('evals/out', { recursive: true })
writeFileSync('evals/out/scorecard.json', JSON.stringify(card, null, 2) + '\n')
writeFileSync('evals/out/scorecard.md', renderScorecard(card))
if (live && args.has('--record')) {
  const name = `evals/recordings/live-${new Date().toISOString().slice(0, 10)}.json`
  writeFileSync(name, JSON.stringify(recorded, null, 2) + '\n')
  console.log(`recorded ${Object.keys(recorded).length} replies to ${name}`)
}
if (!live && args.has('--write')) {
  writeFileSync(SCORECARD_PATH, renderScorecard(card))
  writeFileSync(README_PATH, updateReadme(readFileSync(README_PATH, 'utf8'), card))
}
console.log(summaryTable(card))
if (card.failures.length) {
  console.log('\nFailures:')
  for (const f of card.failures) console.log(`- ${f.id} ${f.check}: ${f.detail ?? ''}`)
  process.exit(1)
}
