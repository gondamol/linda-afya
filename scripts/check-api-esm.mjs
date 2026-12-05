// Loads every serverless function the way Vercel runs it: each .ts file
// compiled on its own (no bundling) to ES modules, then imported by plain Node.
// Node's ESM loader needs explicit file extensions on relative imports and an
// import attribute on JSON imports. Vite, Vitest and the dev server fill those
// in, so a missing one only fails in production, as every /api route did
// before this check existed. Run: npm run check:api

import { build } from 'esbuild'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const routes = []
;(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) {
      if (name !== '__tests__') walk(p)
    } else if (p.endsWith('.ts') && !p.includes(`${join('api', '_lib')}`)) {
      routes.push(p)
    }
  }
})('api')

// Every local file the routes reach, found by a throwaway bundle.
const { metafile } = await build({
  entryPoints: routes,
  bundle: true,
  write: false,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  metafile: true,
  outdir: 'unused',
  logLevel: 'silent',
})
const local = Object.keys(metafile.inputs).filter((f) => !f.includes('node_modules'))

// Compile each file separately, like Vercel does, into a temp tree.
const out = mkdtempSync(join(tmpdir(), 'api-esm-'))
writeFileSync(join(out, 'package.json'), JSON.stringify({ type: 'module' }))
const tsFiles = local.filter((f) => f.endsWith('.ts'))
await build({
  entryPoints: tsFiles,
  bundle: false,
  outdir: out,
  outbase: root,
  platform: 'node',
  format: 'esm',
  logLevel: 'silent',
})
for (const f of local.filter((f) => f.endsWith('.json'))) {
  const dest = join(out, f)
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, readFileSync(f))
}
// Packages resolve from the project's node_modules.
symlinkSync(join(root, 'node_modules'), join(out, 'node_modules'), 'dir')

const failures = []
for (const r of routes) {
  const js = join(out, r.replace(/\.ts$/, '.js'))
  try {
    const mod = await import(pathToFileURL(js).href)
    if (typeof mod.default !== 'function') failures.push(`${r}: no default export handler`)
  } catch (e) {
    failures.push(`${r}: ${String(e?.message ?? e).split('\n')[0].replace(out + '/', '')}`)
  }
}
rmSync(out, { recursive: true, force: true })

if (failures.length) {
  console.error(`api: ${failures.length} of ${routes.length} functions fail to load under plain Node ESM:\n` + failures.map((f) => `  - ${f}`).join('\n'))
  process.exit(1)
}
console.log(`api: all ${routes.length} functions load under plain Node ESM (${tsFiles.length} files compiled one by one)`)
