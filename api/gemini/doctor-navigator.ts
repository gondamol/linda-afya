// Vercel serverless function: health navigator (POST /api/gemini/doctor-navigator).
//
// Deterministic triage runs first and cannot be downgraded by the model; the
// reply is screened before it is returned. Logic in api/_lib/assistant.ts.
// Without GEMINI_API_KEY the guideline fallback is served.

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { runNavigator } from '../_lib/assistant.js'
import { geminiChat } from '../_lib/models.js'
import { enforceRateLimit } from '../_lib/rateLimit.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!enforceRateLimit(req, res, 'gemini')) return
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }
  const out = await runNavigator(req.body, geminiChat())
  return res.status(out.status).json(out.body)
}
