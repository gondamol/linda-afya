// Rasterises the Linda Afya mark (assets/brand/*.svg) into the PWA icon set in
// public/. Run after changing the SVG sources: `npm run icons`. The PNGs are
// committed, so builds and CI don't need to run this.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

const src = (name) => readFileSync(new URL(`../assets/brand/${name}`, import.meta.url), 'utf8')
const out = (name) => new URL(`../public/${name}`, import.meta.url)

const targets = [
  { svg: 'icon.svg', file: 'pwa-192.png', size: 192 },
  { svg: 'icon.svg', file: 'pwa-512.png', size: 512 },
  { svg: 'icon-maskable.svg', file: 'pwa-maskable-512.png', size: 512 },
  { svg: 'icon-maskable.svg', file: 'apple-touch-icon.png', size: 180 },
]

for (const { svg, file, size } of targets) {
  const png = new Resvg(src(svg), { fitTo: { mode: 'width', value: size } }).render().asPng()
  writeFileSync(out(file), png)
  console.log(`public/${file} ${size}×${size}`)
}

copyFileSync(new URL('../assets/brand/icon.svg', import.meta.url), out('favicon.svg'))
console.log('public/favicon.svg')
