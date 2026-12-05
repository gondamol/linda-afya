// Vercel serverless function: public self-care coach (POST /api/coach).
//
// The logic (de-identification, deterministic emergency triage, output
// screening) is in api/_lib/assistant.ts so it can be tested and evaluated
// with no key. The Anthropic key lives only in the server environment
// (ANTHROPIC_API_KEY); without it the route answers 503 and the client shows
// its offline fallback.

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { runCoach } from './_lib/assistant.js'
import { claudeChat } from './_lib/models.js'
import { enforceRateLimit } from './_lib/rateLimit.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!enforceRateLimit(req, res, 'coach')) return
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }
  const out = await runCoach(req.body, claudeChat())
  res.status(out.status).json(out.body)
}
