// Optional: ask the server to reword the referral-note summary. Never blocks
// the note: offline, unconfigured, refused, failed or rejected by the guards,
// the deterministic template stays. Only summaryRequest() leaves the device,
// and polishing is refused once identity has been added to the note.

import type { DangerSignCheck } from '../db/types'
import { summaryRequest, type ReferralNote } from './note'
import { checkReferralSummary } from './summaryGuard'

const ENDPOINT = '/api/referral-summary'

export type PolishOutcome = 'llm' | 'offline' | 'not_configured' | 'rejected' | 'error'

export async function polishSummary(
  note: ReferralNote,
  check: DangerSignCheck,
  fetcher: typeof fetch = fetch,
): Promise<{ note: ReferralNote; outcome: PolishOutcome }> {
  if (note.identity) throw new Error('polishSummary must run before withIdentity')
  if (typeof navigator !== 'undefined' && !navigator.onLine) return { note, outcome: 'offline' }

  const req = summaryRequest(check, note.lang)
  let resp: Response
  try {
    resp = await fetcher(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(req),
    })
  } catch {
    return { note, outcome: 'error' }
  }
  if (resp.status === 503) return { note, outcome: 'not_configured' }
  if (!resp.ok) return { note, outcome: resp.status === 422 ? 'rejected' : 'error' }

  let text: string
  try {
    text = String(((await resp.json()) as { text?: unknown }).text ?? '')
  } catch {
    return { note, outcome: 'error' }
  }
  // Check again on the device: never trust the server blindly.
  if (!checkReferralSummary(text, req).ok) return { note, outcome: 'rejected' }
  return { note: { ...note, summary: text.trim(), summarySource: 'llm' }, outcome: 'llm' }
}
