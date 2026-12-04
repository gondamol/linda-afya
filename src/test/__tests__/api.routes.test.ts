import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { API_ROUTES, resolveApiRewrites, sourceToRegExp } from '../../../api/_lib/routes'

// Dev/prod parity: server.ts mounts API_ROUTES, so the table must list exactly
// the functions Vercel deploys from api/ (files not under an _-prefixed dir).
function deployedRoutes(dir = 'api'): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) return f.startsWith('_') ? [] : deployedRoutes(p)
    return /\.ts$/.test(f) && !f.startsWith('_') ? ['/' + p.replace(/\\/g, '/').replace(/\.ts$/, '')] : []
  })
}

describe('local server parity with Vercel', () => {
  it('API_ROUTES lists every deployed function and nothing else', () => {
    expect(Object.keys(API_ROUTES).sort()).toEqual(deployedRoutes().sort())
    for (const h of Object.values(API_ROUTES)) expect(typeof h).toBe('function')
  })

  it('resolves the exact-path API rewrites from vercel.json', () => {
    const cfg = JSON.parse(readFileSync('vercel.json', 'utf8'))
    const rewrites = resolveApiRewrites(cfg.rewrites)
    expect(Object.keys(rewrites)).toEqual(['/api/referral-summary'])
    expect(rewrites['/api/referral-summary'].handler).toBe(API_ROUTES['/api/guidance'])
    expect(rewrites['/api/referral-summary'].query).toEqual({ task: 'referral-summary' })
  })

  it('turns vercel.json header sources into matching patterns', () => {
    expect(sourceToRegExp('/(.*)').test('/anything/here')).toBe(true)
    expect(sourceToRegExp('/sw.js').test('/sw.js')).toBe(true)
    expect(sourceToRegExp('/sw.js').test('/swxjs')).toBe(false)
    expect(sourceToRegExp('/assets/(.*)').test('/assets/index-abc.js')).toBe(true)
    expect(sourceToRegExp('/assets/(.*)').test('/other/x.js')).toBe(false)
  })

  it('server.ts no longer carries its own model calls', () => {
    const src = readFileSync('server.ts', 'utf8')
    expect(src).not.toMatch(/GoogleGenAI|@anthropic-ai|app\.post\('\/api/)
    expect(src).toMatch(/API_ROUTES/)
  })
})

describe('Content-Security-Policy', () => {
  const cfg = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
    headers: { source: string; headers: { key: string; value: string }[] }[]
  }
  const csp = cfg.headers.find((h) => h.source === '/(.*)')?.headers.find((h) => h.key === 'Content-Security-Policy')?.value ?? ''
  const directive = (name: string) => csp.split(';').map((d) => d.trim()).find((d) => d.startsWith(name + ' ')) ?? ''

  it('applies to every path and locks scripts to the app itself', () => {
    expect(directive('default-src')).toBe("default-src 'self'")
    expect(directive('script-src')).toBe("script-src 'self'")
    expect(directive('object-src')).toBe("object-src 'none'")
    expect(directive('frame-ancestors')).toBe("frame-ancestors 'none'")
    expect(csp).not.toMatch(/unsafe-inline|unsafe-eval/)
  })

  it('allows only same-origin APIs and Supabase for network requests', () => {
    expect(directive('connect-src')).toBe("connect-src 'self' https://*.supabase.co wss://*.supabase.co")
  })
})
