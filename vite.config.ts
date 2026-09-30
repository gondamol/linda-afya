/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Icons are already matched by globPatterns below; letting the plugin add
      // them again produced duplicate precache entries.
      includeManifestIcons: false,
      // Single source of truth for the web app manifest. (There used to be a
      // second, hand-written public/manifest.json linked from index.html with
      // different branding; browsers picked one arbitrarily and it was never
      // precached, so installs/shortcuts could break offline.)
      manifest: {
        id: '/',
        name: 'PimaVital — NCD & Metabolic Screening',
        short_name: 'PimaVital',
        description:
          'Offline-first cardiometabolic risk screening, African meal analysis, and AI health companion for Kenya',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait-primary',
        lang: 'sw',
        background_color: '#064e3b',
        theme_color: '#0d7d56',
        categories: ['health', 'medical'],
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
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
            description: 'Ask the PimaVital health navigator',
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
