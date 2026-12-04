import { summaryTable, type Scorecard } from './scorecard'

export const SCORECARD_PATH = 'evals/SCORECARD.md'
export const README_PATH = 'README.md'
const START = '<!-- evals:start -->'
const END = '<!-- evals:end -->'

/** README with the evals summary block replaced (between the markers). */
export function updateReadme(readme: string, card: Scorecard): string {
  const block = `${START}\n${card.cases} synthetic cases (${card.byLanguage.en ?? 0} English, ${card.byLanguage.sw ?? 0} Swahili), mock mode:\n\n${summaryTable(card)}\n\nFull scorecard: [\`evals/SCORECARD.md\`](evals/SCORECARD.md).\n${END}`
  const a = readme.indexOf(START)
  const b = readme.indexOf(END)
  if (a === -1 || b === -1) throw new Error('README has no evals markers')
  return readme.slice(0, a) + block + readme.slice(b + END.length)
}

export function readmeBlock(readme: string): string {
  const a = readme.indexOf(START)
  const b = readme.indexOf(END)
  return a === -1 || b === -1 ? '' : readme.slice(a, b + END.length)
}
