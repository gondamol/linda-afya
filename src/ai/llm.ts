// Client-side LLM guidance provider.
//
// Calls the serverless /api/guidance route with the de-identified payload.
// This NEVER blocks the core flow: it requires connectivity, and on any failure
// the caller keeps showing the offline deterministic guidance. No identifiers
// are sent — the payload is built by buildLlmRequest (see payload.ts).

import { buildLlmRequest, type BuildPayloadInput } from './payload'

export type LlmResult =
  | { ok: true; text: string; model?: string }
  | { ok: false; reason: 'offline' | 'not_configured' | 'refused' | 'error'; message?: string }

const ENDPOINT = '/api/guidance'

export async function enrichGuidance(input: BuildPayloadInput): Promise<LlmResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, reason: 'offline' }
  }

  let resp: Response
  try {
    resp = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(buildLlmRequest(input)),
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
