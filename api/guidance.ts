// Vercel serverless function — LLM guidance enrichment.
//
// Receives the de-identified payload built by src/ai/payload.ts (no direct
// identifiers ever reach this endpoint) and returns concise, bilingual,
// guideline-grounded guidance that BUILDS ON the offline engine's output.
// The Anthropic API key lives only in the server environment (ANTHROPIC_API_KEY)
// — never in the client bundle. Returns 503 when unconfigured so the client
// falls back to the offline guidance.

import Anthropic from '@anthropic-ai/sdk'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { referralSummaryHandler } from './_lib/referralSummary'
import { enforceRateLimit } from './_lib/rateLimit'

const MODEL = process.env.LLM_MODEL || 'claude-opus-4-8'

const SYSTEM = `You are a clinical guidance assistant supporting a Community Health
Promoter (CHP) in Kenya who has just screened a community member for type 2
diabetes and cardiovascular/hypertension risk.

Ground every recommendation in WHO HEARTS/PEN and Kenya Ministry of Health NCD
guidance. You are given a DE-IDENTIFIED profile (no names or contact details)
and the actions an offline rules engine already proposed.

Rules:
- You ADVISE the CHP; you NEVER diagnose and you never prescribe specific drugs or doses.
- Build on and prioritise the offline guidance; do not contradict the referral level.
- Be concrete, practical, and sensitive to a low-resource rural setting.
- Respond in the requested language (sw = Swahili, en = English). If sw, write natural Swahili a CHP and community member can understand.
- Be concise: a 1-2 sentence summary, then 3-5 short bullet actions. No preamble, no markdown headings.
- If a free-text question is provided, answer it directly first, then the actions.`

interface ReqBody {
  lang?: 'en' | 'sw'
  question?: string
  profile?: Record<string, unknown>
  offlineGuidance?: { id: string; category: string; rationale: string }[]
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // /api/referral-summary is rewritten here (vercel.json) to stay within the
  // Hobby plan's 12-function limit.
  if (!enforceRateLimit(req, res, 'guidance')) return
  if (req.query?.task === 'referral-summary') return referralSummaryHandler(req, res)
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    res.status(503).json({ error: 'llm_not_configured' })
    return
  }

  const body = (req.body ?? {}) as ReqBody
  if (!body.profile) {
    res.status(400).json({ error: 'missing_profile' })
    return
  }

  const lang = body.lang === 'en' ? 'en' : 'sw'
  const userContent = [
    `Language: ${lang}`,
    body.question ? `CHP question: ${body.question}` : null,
    `Profile (de-identified): ${JSON.stringify(body.profile)}`,
    `Offline guidance already given: ${JSON.stringify(body.offlineGuidance ?? [])}`,
    `Write the guidance now.`,
  ]
    .filter(Boolean)
    .join('\n\n')

  try {
    const client = new Anthropic({ apiKey })
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'low' },
      system: SYSTEM,
      messages: [{ role: 'user', content: userContent }],
    })

    if (message.stop_reason === 'refusal') {
      res.status(200).json({ text: '', refused: true })
      return
    }

    const text = message.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim()

    res.status(200).json({ text, model: message.model })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown_error'
    res.status(502).json({ error: 'llm_error', message: msg })
  }
}
