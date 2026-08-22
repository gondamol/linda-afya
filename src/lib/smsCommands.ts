// Pure parser for inbound SMS keywords (English + Swahili). Used by the Africa's
// Talking inbound webhook (api/sms/inbound.ts) to honour STOP/START requests.
// Kept dependency-free and unit-tested.

export type SmsCommand = 'stop' | 'start' | null

// Leading keyword only (case-insensitive). Swahili: ACHA / SITISHA = stop,
// ANZA = start.
const STOP = /^\s*(stop|acha|sitisha)\b/i
const START = /^\s*(start|anza|endelea)\b/i

export function parseSmsCommand(text: string): SmsCommand {
  if (typeof text !== 'string') return null
  if (STOP.test(text)) return 'stop'
  if (START.test(text)) return 'start'
  return null
}
