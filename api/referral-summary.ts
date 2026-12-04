// Vercel function: optional LLM rewording of a referral-note summary.
// De-identified input only; 503 with no ANTHROPIC_API_KEY so the client keeps
// its template. See api/_lib/referralSummary.ts for the logic and guards.

import Anthropic from '@anthropic-ai/sdk'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { runReferralSummary, type CompleteFn } from './_lib/referralSummary'
import { clampObject } from './_lib/limits'

const MODEL = process.env.LLM_MODEL || 'claude-opus-4-8'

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }
  const out = await runReferralSummary(clampObject(req.body, 4000), anthropicComplete(process.env.ANTHROPIC_API_KEY))
  res.status(out.status).json(out.body)
}
