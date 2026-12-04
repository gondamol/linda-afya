// Local server for development (`npm run dev`) and self-hosting (`npm start`).
//
// It mounts the SAME handlers Vercel deploys from api/ (api/_lib/routes.ts),
// applies the API rewrites and response headers from vercel.json, and serves
// the SPA (Vite middleware in dev, dist/ in production). So local behaviour
// matches production: same models, same limits, same safety checks, and the
// same no-key fallbacks.

import express, { type Request, type Response } from 'express'
import fs from 'fs'
import path from 'path'
import { createServer as createViteServer } from 'vite'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { BRAND } from './src/brand'
import { API_ROUTES, resolveApiRewrites, sourceToRegExp, type Handler, type Rewrite } from './api/_lib/routes'

interface HeaderRule {
  source: string
  headers: { key: string; value: string }[]
}
interface VercelConfig {
  rewrites?: Rewrite[]
  headers?: HeaderRule[]
}

function readVercelConfig(): VercelConfig {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf8')) as VercelConfig
  } catch {
    return {}
  }
}

const config = readVercelConfig()
const app = express()
const PORT = Number(process.env.PORT) || 3000

// Response headers, in vercel.json order (later rules override earlier ones).
// In dev, Vite's hot reload needs inline scripts, so the CSP applies only to
// the production build (npm start), as on Vercel.
const isProd = process.env.NODE_ENV === 'production'
const headerRules = (config.headers ?? []).map((r) => ({
  re: sourceToRegExp(r.source),
  headers: r.headers.filter((h) => isProd || h.key !== 'Content-Security-Policy'),
}))
app.use((req, res, next) => {
  for (const rule of headerRules) if (rule.re.test(req.path)) for (const h of rule.headers) res.setHeader(h.key, h.value)
  next()
})

// Vercel parses JSON and form bodies (Africa's Talking posts forms).
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: false, limit: '100kb' }))

function mount(route: string, handler: Handler, extraQuery: Record<string, string> = {}) {
  app.all(route, async (req: Request, res: Response) => {
    // Express 5's req.query is a getter; give the handler a request whose
    // query includes any rewrite parameters, as Vercel does.
    const vreq = Object.create(req, { query: { value: { ...req.query, ...extraQuery }, enumerable: true } })
    try {
      await handler(vreq as VercelRequest, res as unknown as VercelResponse)
    } catch (err) {
      console.error(`[api] ${route} failed:`, err)
      if (!res.headersSent) res.status(500).json({ error: 'internal_error' })
    }
  })
}

for (const [source, { handler, query }] of Object.entries(resolveApiRewrites(config.rewrites ?? []))) mount(source, handler, query)
for (const [route, handler] of Object.entries(API_ROUTES)) mount(route, handler)
app.all('/api/*rest', (_req, res) => {
  res.status(404).json({ error: 'not_found' })
})

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' })
    app.use(vite.middlewares)
  } else {
    const distPath = path.join(process.cwd(), 'dist')
    app.use(express.static(distPath))
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'))
    })
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`${BRAND.name} server running on http://0.0.0.0:${PORT}`)
  })
}

startServer()
