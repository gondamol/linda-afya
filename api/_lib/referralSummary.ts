// Core of POST /api/referral-summary, shared by the Vercel function and the
// dev server. The model call is injected so the logic is testable with no key.
//
// Input: a de-identified SummaryRequest (src/referral/note.ts). It is rebuilt
// from a whitelist before use, so stray identifiers are dropped. Output: a
// reworded summary paragraph, or an error the client treats as "keep the
// template". The referral level is never taken from the model.

import { checkReferralSummary, sanitizeSummaryRequest } from '../../src/referral/summaryGuard'
import type { SummaryRequest } from '../../src/referral/note'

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
