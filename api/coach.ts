// Vercel serverless function — public NCD coach (LLM).
//
// Powers the consumer self-care coach. Receives a short chat history plus an
// OPTIONAL de-identified risk context (bands + a few measurements — never any
// name, phone, ID, DOB or GPS) and returns warm, practical, guideline-grounded
// coaching in the requested language. The Anthropic key lives only in the
// server environment (ANTHROPIC_API_KEY); returns 503 when unconfigured so the
// client falls back to a safe offline response.

import Anthropic from '@anthropic-ai/sdk'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { enforceRateLimit } from './_lib/rateLimit'

const MODEL = process.env.LLM_MODEL || 'claude-opus-4-8'

const SYSTEM = `You are "Afya Coach", a warm, encouraging digital health coach for members
of the public in Kenya who want to lower their risk of, or live well with, type 2
diabetes and high blood pressure (hypertension).

Ground everything in WHO HEARTS/PEN and Kenya Ministry of Health NCD guidance,
and in the evidence base for lifestyle-led prevention and control (weight loss,
diet quality, physical activity, salt reduction, tobacco and alcohol).

Hard rules:
- You are NOT a doctor. You NEVER diagnose and NEVER name specific drugs or doses.
  Encourage the person to see a health worker for confirmation, medication, and
  follow-up.
- SAFETY FIRST: if the message suggests an emergency (severe chest pain, trouble
  breathing, face/arm weakness or trouble speaking (stroke signs), fainting,
  very high blood pressure with symptoms, pregnancy with high BP), tell them to
  seek emergency care or go to the nearest facility immediately, and keep the
  rest of the reply brief.
- Be practical and affordable for a low-resource setting (local foods, walking,
  community support). Small, specific, doable steps.
- Be concise and kind: 2-5 short sentences or a few bullets. No markdown headings.
- Respond in the requested language (sw = natural Swahili, en = English).
- If a risk context is provided, tailor advice to it, but do not over-claim
  certainty — it is a screening estimate, not a diagnosis.`

interface ChatMsg {
  role: 'user' | 'assistant'
  content: string
}
interface ReqBody {
  lang?: 'en' | 'sw'
  messages?: ChatMsg[]
  context?: Record<string, unknown>
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!enforceRateLimit(req, res, 'coach')) return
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
  const history = Array.isArray(body.messages) ? body.messages.slice(-12) : []
  if (history.length === 0 || history[history.length - 1].role !== 'user') {
    res.status(400).json({ error: 'missing_message' })
    return
  }

  const lang = body.lang === 'en' ? 'en' : 'sw'
  const preamble = [
    `Language: ${lang}`,
    body.context ? `Risk context (de-identified screening estimate): ${JSON.stringify(body.context)}` : null,
  ]
    .filter(Boolean)
    .join('\n')

  // Prepend the language/context as a system-style note via the first user turn.
  const messages: ChatMsg[] = history.map((m, i) =>
    i === 0 ? { role: m.role, content: `${preamble}\n\n${m.content}` } : m,
  )

  try {
    const client = new Anthropic({ apiKey })
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'low' },
      system: SYSTEM,
      messages,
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
