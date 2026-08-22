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
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Afya Risk — NCD Screening',
        short_name: 'Afya Risk',
        description:
          'Offline-first T2DM & hypertension risk screening for Community Health Promoters in Kenya',
        theme_color: '#0d7d56',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        lang: 'sw',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // App shell + assets cached so assessments work with zero connectivity.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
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
