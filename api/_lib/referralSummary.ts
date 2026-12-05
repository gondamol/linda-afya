// Core of POST /api/referral-summary, shared by the Vercel function and the
// dev server. The model call is injected so the logic is testable with no key.
//
// Deployment: Vercel Hobby allows 12 functions, so this route has no function
// of its own. vercel.json rewrites /api/referral-summary to
// /api/guidance?task=referral-summary, and api/guidance.ts hands the request
// to referralSummaryHandler() below.
//
// Input: a de-identified SummaryRequest (src/referral/note.ts). It is rebuilt
// from a whitelist before use, so stray identifiers are dropped. Output: a
// reworded summary paragraph, or an error the client treats as "keep the
// template". The referral level is never taken from the model.

import Anthropic from '@anthropic-ai/sdk'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { checkReferralSummary, sanitizeSummaryRequest } from '../../src/referral/summaryGuard.js'
import { clampObject } from './limits.js'
import type { SummaryRequest } from '../../src/referral/note.js'

export const REFERRAL_SUMMARY_SYSTEM = `You reword a short referral summary written by a rules engine for a
Community Health Promoter (CHP) in Kenya. The CHP gives the note to a health
facility.

Rules:
- Keep the meaning and the referral level exactly. You may make it sound more
  urgent; never less urgent, never a later time.
- Never name a medicine, dose, tablet or treatment. Never diagnose.
- Do not add any number, reading or fact that is not in the input.
- Write in the requested language (sw = natural Swahili, en = plain English).
- Two or three short sentences, no headings, no lists, no preamble.`

export type CompleteFn = (system: string, user: string) => Promise<{ text: string; refused?: boolean }>

export interface SummaryOutcome {
  status: number
  body: { text: string; source: 'llm' } | { error: string; reason?: string }
}

export function summaryPrompt(req: SummaryRequest): string {
  return [
    `Language: ${req.lang}`,
    `Referral level: ${req.level}`,
    `Reasons (codes): ${req.reasons.join(', ') || 'none'}`,
    `Signs (codes): ${req.signs.join(', ') || 'none'}`,
    `Blood pressure: ${req.sbp ?? '?'}/${req.dbp ?? '?'}`,
    `Blood sugar mmol/L: ${req.glucoseMmol ?? 'not measured'}`,
    `Pregnancy: ${req.pregnancyStatus}`,
    `Summary to reword:\n${req.template}`,
  ].join('\n')
}

export async function runReferralSummary(raw: unknown, complete: CompleteFn | null): Promise<SummaryOutcome> {
  if (!complete) return { status: 503, body: { error: 'llm_not_configured' } }
  const req = sanitizeSummaryRequest(raw)
  if (!req) return { status: 400, body: { error: 'bad_request' } }
  try {
    const out = await complete(REFERRAL_SUMMARY_SYSTEM, summaryPrompt(req))
    if (out.refused) return { status: 422, body: { error: 'refused' } }
    const text = out.text.trim()
    const check = checkReferralSummary(text, req)
    if (!check.ok) return { status: 422, body: { error: 'guard_failed', reason: check.reason } }
    return { status: 200, body: { text, source: 'llm' } }
  } catch {
    return { status: 502, body: { error: 'llm_error' } }
  }
}

const MODEL = process.env.LLM_MODEL || 'claude-sonnet-5-5'

/** Anthropic-backed CompleteFn, or null with no key (no-key mode → 503). */
export function anthropicComplete(apiKey: string | undefined): CompleteFn | null {
  if (!apiKey) return null
  const client = new Anthropic({ apiKey })
  return async (system, user) => {
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 400,
      system,
      messages: [{ role: 'user', content: user }],
    })
    if (message.stop_reason === 'refusal') return { text: '', refused: true }
    const text = message.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
    return { text }
  }
}

export async function referralSummaryHandler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }
  const out = await runReferralSummary(clampObject(req.body, 4000), anthropicComplete(process.env.ANTHROPIC_API_KEY))
  res.status(out.status).json(out.body)
}
