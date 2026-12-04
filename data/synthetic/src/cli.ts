// npm run synth -- [--seed N] [--members N] [--months N] [--clean] [--pii] [--out DIR]
//
// Writes one newline-delimited JSON file per table (the shape of a Supabase
// table export), planted-issue log and a manifest. Same arguments, same bytes.

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DEFAULT_CONFIG, generate, type SynthConfig } from './generate'

function parseArgs(argv: string[]): { config: Partial<SynthConfig>; out: string } {
  const config: Partial<SynthConfig> = {}
  let out = 'data/synthetic/out'
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const num = () => {
      const n = Number(argv[++i])
      if (!Number.isFinite(n)) throw new Error(`${a} needs a number`)
      return n
    }
    if (a === '--seed') config.seed = num()
    else if (a === '--members') config.members = num()
    else if (a === '--months') config.months = num()
    else if (a === '--wards') config.wards = num()
    else if (a === '--clean') config.messiness = false
    else if (a === '--pii') config.includePii = true
    else if (a === '--out') out = argv[++i]
    else throw new Error(`unknown argument ${a}`)
  }
  return { config, out }
}

const ndjson = (rows: unknown[]) => rows.map((r) => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : '')

const { config, out } = parseArgs(process.argv.slice(2))
const ds = generate(config)
mkdirSync(out, { recursive: true })
for (const table of ['wards', 'users', 'community_members', 'assessments', 'danger_sign_checks'] as const) {
  writeFileSync(join(out, `${table}.ndjson`), ndjson(ds[table]))
}
if (ds.member_pii) writeFileSync(join(out, 'member_pii.ndjson'), ndjson(ds.member_pii))
writeFileSync(join(out, 'issues.ndjson'), ndjson(ds.issues))
writeFileSync(join(out, 'manifest.json'), JSON.stringify(ds.manifest, null, 2) + '\n')
console.log(`synthetic data (seed ${ds.manifest.config.seed ?? DEFAULT_CONFIG.seed}) -> ${out}`)
console.log(JSON.stringify(ds.manifest.counts))
