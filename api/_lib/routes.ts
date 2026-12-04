// Every serverless function under api/, keyed by its public path. server.ts
// mounts these same handlers for local development and `npm start`, so local
// behaviour matches production (src/test/__tests__/api.routes.test.ts checks
// that this table lists exactly the files under api/).

import type { VercelRequest, VercelResponse } from '@vercel/node'
import coach from '../coach'
import dhis2Push from '../dhis2/push'
import doctorNavigator from '../gemini/doctor-navigator'
import enterpriseRoi from '../gemini/enterprise-roi'
import mealAnalysis from '../gemini/meal-analysis'
import lifestylePlan from '../gemini/lifestyle-plan'
import guidance from '../guidance'
import insights from '../insights'
import pushDispatch from '../push/dispatch'
import smsDispatch from '../sms/dispatch'
import smsInbound from '../sms/inbound'
import smsSend from '../sms/send'

export type Handler = (req: VercelRequest, res: VercelResponse) => unknown

export const API_ROUTES: Record<string, Handler> = {
  '/api/coach': coach,
  '/api/dhis2/push': dhis2Push,
  '/api/gemini/doctor-navigator': doctorNavigator,
  '/api/gemini/enterprise-roi': enterpriseRoi,
  '/api/gemini/meal-analysis': mealAnalysis,
  '/api/gemini/lifestyle-plan': lifestylePlan,
  '/api/guidance': guidance,
  '/api/insights': insights,
  '/api/push/dispatch': pushDispatch,
  '/api/sms/dispatch': smsDispatch,
  '/api/sms/inbound': smsInbound,
  '/api/sms/send': smsSend,
}

export interface Rewrite {
  source: string
  destination: string
}

/** Exact-path API rewrites from vercel.json (e.g. /api/referral-summary →
 *  /api/guidance?task=referral-summary), resolved to a handler + extra query. */
export function resolveApiRewrites(rewrites: Rewrite[]): Record<string, { handler: Handler; query: Record<string, string> }> {
  const out: Record<string, { handler: Handler; query: Record<string, string> }> = {}
  for (const r of rewrites) {
    if (!r.source.startsWith('/api/') || /[(*:]/.test(r.source)) continue
    const [dest, qs = ''] = r.destination.split('?')
    const handler = API_ROUTES[dest] as Handler | undefined
    if (handler) out[r.source] = { handler, query: Object.fromEntries(new URLSearchParams(qs)) }
  }
  return out
}

/** vercel.json source pattern ("/assets/(.*)", "/sw.js") → RegExp. Only the
 *  forms this project uses: literal paths and a trailing "(.*)". */
export function sourceToRegExp(source: string): RegExp {
  const parts = source.split('(.*)').map((p) => p.replace(/[.+?^${}()|[\]\\*]/g, '\\$&'))
  return new RegExp(`^${parts.join('(.*)')}$`)
}
