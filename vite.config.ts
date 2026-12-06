/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { BRAND } from './src/brand.ts'
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

/** Shown in the app as "Version 1.0.0 · 2026-12-06 · abc1234", so anyone can
 *  tell which build a phone is running. Vercel provides the commit sha. */
function buildInfo(): { version: string; build: string } {
  const version = (JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }).version
  let sha = process.env.VERCEL_GIT_COMMIT_SHA ?? ''
  if (!sha) {
    try {
      sha = execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
    } catch {
      sha = ''
    }
  }
  const date = new Date().toISOString().slice(0, 10)
  return { version, build: sha ? `${date} · ${sha.slice(0, 7)}` : date }
}
const BUILD = buildInfo()

/** Fills the %BRAND_*% placeholders in index.html from src/brand.ts, so the
 *  page title and meta tags follow the brand config like everything else. */
function brandHtml(): Plugin {
  const values: Record<string, string> = {
    '%BRAND_NAME%': BRAND.name,
    '%BRAND_DESCRIPTION%': BRAND.description,
    '%BRAND_THEME%': BRAND.colors.theme,
  }
  return {
    name: 'brand-html',
    transformIndexHtml(html) {
      return html.replace(/%BRAND_[A-Z]+%/g, (key) => {
        if (!(key in values)) throw new Error(`Unknown brand placeholder ${key} in index.html`)
        return values[key]
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(BUILD.version),
    __APP_BUILD__: JSON.stringify(BUILD.build),
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  plugins: [
    react(),
    brandHtml(),
    VitePWA({
      registerType: 'autoUpdate',
      // Registered from src/lib/pwaUpdate.ts so the page reloads onto new versions.
      injectRegister: false,
      // Icons are already matched by globPatterns below; letting the plugin add
      // them again produced duplicate precache entries.
      includeManifestIcons: false,
      // Single source of truth for the web app manifest. (There used to be a
      // second, hand-written public/manifest.json linked from index.html with
      // different branding; browsers picked one arbitrarily and it was never
      // precached, so installs/shortcuts could break offline.)
      manifest: {
        id: '/',
        name: BRAND.name,
        short_name: BRAND.shortName,
        description: BRAND.description,
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait-primary',
        lang: 'sw',
        background_color: BRAND.colors.background,
        theme_color: BRAND.colors.theme,
        categories: ['health', 'medical'],
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
        shortcuts: [
          {
            name: 'Start Self-Test (Pima Afya)',
            short_name: 'Self-Test',
            description: 'Fast 3-minute cardiometabolic and diabetes risk test',
            url: '/screen/new',
            icons: [{ src: 'pwa-192.png', sizes: '192x192' }],
          },
          {
            name: 'AI Health Navigator',
            short_name: 'AI Navigator',
            description: `Ask the ${BRAND.coachName.en}`,
            url: '/doctor',
            icons: [{ src: 'pwa-192.png', sizes: '192x192' }],
          },
          {
            name: 'CHP Field Screening',
            short_name: 'CHP Screen',
            description: 'Community Health Promoter offline household assessment',
            url: '/app',
            icons: [{ src: 'pwa-192.png', sizes: '192x192' }],
          },
        ],
      },
      workbox: {
        // App shell + assets precached so assessments work with zero
        // connectivity. Icons/favicon are picked up here — don't also list them
        // in includeAssets. (manifest.webmanifest is added by the plugin.)
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        globIgnores: [
          // Loaded by the SW itself via importScripts; the browser caches and
          // update-checks imported scripts, so precaching it is redundant.
          'push-sw.js',
          // Windows alternate-data-stream junk that sneaks in via WSL copies.
          '**/*:Zone.Identifier',
        ],
        // Workbox silently DROPS files over this size from the precache, which
        // would break offline use without any error. Keep headroom above the
        // main bundle and fail loudly (see scripts/check-sw.mjs) if exceeded.
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // SPA fallback must never swallow API routes or static files.
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/api\//, /\/[^/?]+\.[^/]+$/],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        // Pull in the Web Push handlers without changing the precache strategy.
        importScripts: ['push-sw.js'],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: { reporter: ['text', 'html'] },
  },
})
