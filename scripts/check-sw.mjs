// Post-build guard for the generated service worker precache list.
//
// Workbox fails *silently* when something is wrong (oversized files are just
// skipped, duplicate icons are just listed twice), and the first person to
// notice is a CHP with no signal whose app won't open. This script makes those
// mistakes fail the build instead. Run automatically by `npm run build`.

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const DIST = 'dist'
const sw = readFileSync(join(DIST, 'sw.js'), 'utf8')
const urls = [...sw.matchAll(/\{url:"([^"]+)",revision:/g)].map((m) => m[1])
const errors = []

// 1. No duplicate entries.
const seen = new Set()
for (const u of urls) {
  if (seen.has(u)) errors.push(`duplicate precache entry: ${u}`)
  seen.add(u)
}

// 2. Everything the app shell needs offline is present.
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : [relative(DIST, p).split(sep).join('/')]
  })
const files = walk(DIST)
const required = [
  'index.html',
  'manifest.webmanifest',
  ...files.filter((f) => f.startsWith('assets/') && /\.(js|css)$/.test(f)),
]
for (const r of required) if (!seen.has(r)) errors.push(`missing from precache: ${r}`)

// 3. Nothing that must not be cached (or published) is in there.
for (const u of urls) {
  if (/\.map$|\.cjs$|Zone\.Identifier|^api\//.test(u)) errors.push(`should not be precached: ${u}`)
}
for (const f of files) {
  if (/\.cjs(\.map)?$|Zone\.Identifier/.test(f)) errors.push(`should not be in public output: ${DIST}/${f}`)
}

// 4. Exactly one manifest, and it is the precached one.
const html = readFileSync(join(DIST, 'index.html'), 'utf8')
const manifests = [...html.matchAll(/rel="manifest" href="([^"]+)"/g)].map((m) => m[1])
if (manifests.length !== 1 || manifests[0] !== '/manifest.webmanifest') {
  errors.push(`expected exactly one <link rel="manifest" href="/manifest.webmanifest">, found: ${manifests.join(', ') || 'none'}`)
}

if (errors.length) {
  console.error(`\n✗ service worker precache check failed:\n  - ${errors.join('\n  - ')}\n`)
  process.exit(1)
}
console.log(`✓ service worker precache OK (${urls.length} entries)`)
