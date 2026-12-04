// npm run synth:reference -- [--seed N] [--members N] [--months N] [--clean]
//
// Prints the care-cascade totals the APP computes (src/db/careCascade.ts) on
// the same synthetic export the analytics pipeline reads. The pipeline's tests
// compare its SQL marts with this, so the two implementations cannot drift.

import { cascadeCounts } from '../../../src/db/careCascade'
import type { Assessment, DangerSignCheck } from '../../../src/db/types'
import { generate, type SynthConfig } from './generate'

const config: Partial<SynthConfig> = {}
const argv = process.argv.slice(2)
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--seed') config.seed = Number(argv[++i])
  else if (argv[i] === '--members') config.members = Number(argv[++i])
  else if (argv[i] === '--months') config.months = Number(argv[++i])
  else if (argv[i] === '--clean') config.messiness = false
  else throw new Error(`unknown argument ${argv[i]}`)
}

const ds = generate(config)
const visits = new Map<string, Assessment[]>()
const checks = new Map<string, DangerSignCheck[]>()
for (const a of ds.assessments) visits.set(a.member_id, [...(visits.get(a.member_id) ?? []), a])
for (const c of ds.danger_sign_checks) checks.set(c.member_id, [...(checks.get(c.member_id) ?? []), c])
const people = [...new Set([...visits.keys(), ...checks.keys()])]
const counts = cascadeCounts(
  people.map((p) => visits.get(p) ?? []),
  people.map((p) => checks.get(p) ?? []),
)
console.log(JSON.stringify(counts))
