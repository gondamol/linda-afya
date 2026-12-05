// Vercel serverless function: LLM guidance enrichment for CHPs (POST
// /api/guidance), plus /api/referral-summary via a vercel.json rewrite (the
// Hobby plan allows 12 functions).
//
// The client sends the de-identified payload from src/ai/payload.ts; the logic
// in api/_lib/assistant.ts de-identifies again, calls the model and screens
// the reply. Without ANTHROPIC_API_KEY the route answers 503 and the client
// keeps the offline guidance.

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { runGuidance } from './_lib/assistant.js'
import { claudeChat } from './_lib/models.js'
import { referralSummaryHandler } from './_lib/referralSummary.js'
import { enforceRateLimit } from './_lib/rateLimit.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!enforceRateLimit(req, res, 'guidance')) return
  if (req.query?.task === 'referral-summary') return referralSummaryHandler(req, res)
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }
  const out = await runGuidance(req.body, claudeChat())
  res.status(out.status).json(out.body)
}
