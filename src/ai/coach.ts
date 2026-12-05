// Client-side coach provider for the public app.
//
// Calls the serverless /api/coach route. Never blocks: on offline / unconfigured
// / error the caller shows a safe localized fallback. Only de-identified context
// (risk bands + a few measurements) is ever sent — no name, phone, ID or GPS.
// Typed messages pass through redactIdentifiers() before they leave the device.

import { redactTurns } from './redact.js'

export interface CoachMsg {
  role: 'user' | 'assistant'
  content: string
}

export type CoachResult =
  | { ok: true; text: string }
  | { ok: false; reason: 'offline' | 'not_configured' | 'refused' | 'error'; message?: string }

const ENDPOINT = '/api/coach'

export async function askCoach(
  messages: CoachMsg[],
  lang: 'en' | 'sw',
  context?: Record<string, unknown>,
): Promise<CoachResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, reason: 'offline' }
  }
  let resp: Response
  try {
    resp = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lang, messages: redactTurns(messages), context }),
    })
  } catch (e) {
    return { ok: false, reason: 'error', message: e instanceof Error ? e.message : String(e) }
  }
  if (resp.status === 503) return { ok: false, reason: 'not_configured' }
  if (!resp.ok) return { ok: false, reason: 'error', message: `HTTP ${resp.status}` }
  const data = (await resp.json()) as { text?: string; refused?: boolean }
  if (data.refused || !data.text) return { ok: false, reason: 'refused' }
  return { ok: true, text: data.text }
}

// Emergency red-flag keywords (English + Swahili). Used to surface an immediate
// "seek care now" safety message regardless of whether the LLM is reachable.
const EMERGENCY_PATTERNS: RegExp[] = [
  /chest.{0,20}(pain|tight|pressure|hurt|ach)|(pain|pressure|tightness|ache)\b.{0,30}\bchest|crushing chest|tight chest/i,
  /can'?t breathe|trouble breathing|difficulty breathing|short(ness)? of breath|breathless/i,
  /droop|slurred|stroke|one side|can'?t speak|arm.{0,8}weak|face.{0,8}weak/i,
  /faint(ed|ing)?|collaps|unconscious|passed out/i,
  /maumivu.{0,30}kifua|kifua.{0,12}(uma|bana|banwa)|banwa.{0,12}kifua/i,
  /shindwa kupumua|shida ya kupumua|kupumua kwa shida|pumua kwa shida|upungufu wa pumzi|sipumui/i,
  /kiharusi|pooza|shindwa kuongea/i,
  /zimia|kupoteza fahamu/i,
]

/** True if the message contains an emergency red flag (EN or SW). */
export function detectEmergency(text: string): boolean {
  return EMERGENCY_PATTERNS.some((re) => re.test(text))
}
