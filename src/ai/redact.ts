// Removes direct identifiers from free text before it is sent to a model.
//
// Structured payloads are de-identified by whitelist (payload.ts). Chat
// messages and questions are free text, so a person can type their name,
// phone number, ID number, date of birth, email or a GPS location into them.
// This runs on the device before sending and again on the server, and
// replaces anything that looks like an identifier with a neutral token.
//
// Broad on purpose: replacing a harmless number costs a little context;
// leaking an identifier cannot be undone. Clinical readings (2–3 digit BP,
// glucose with a decimal, ages) are left alone.

export type IdentifierKind = 'phone' | 'email' | 'id_number' | 'date' | 'name' | 'location'

const TOKEN: Record<IdentifierKind, string> = {
  phone: '[phone]',
  email: '[email]',
  id_number: '[id number]',
  date: '[date]',
  name: '[name]',
  location: '[location]',
}

// A name: one to three capitalised words. Swahili/English given names are
// capitalised in practice; lower-case names after the cue are caught too.
const NAME_WORDS = String.raw`([A-Z][\p{L}'’-]+|[\p{Ll}'’-]{2,})(\s+[A-Z][\p{L}'’-]+){0,2}`

const NAME_CUES = ['my name is', "my name's", 'her name is', 'his name is', 'their name is', 'i am called', "i'm called", 'call me', 'name:', 'jina langu ni', 'naitwa', 'anaitwa', 'jina lake ni']

/** A cue matched in any letter case, while the name words that follow stay
 *  case-sensitive (so "and" after a capitalised name is not swallowed). */
const caseless = (cue: string) =>
  cue.replace(/[a-z]/g, (c) => `[${c}${c.toUpperCase()}]`).replace(/'/g, "['’]")

const RULES: { kind: IdentifierKind; re: RegExp; keep?: number }[] = [
  { kind: 'email', re: /[\w.+-]+@[\w-]+(\.[\w-]+)+/g },
  // GPS: a decimal latitude/longitude pair.
  { kind: 'location', re: /-?\d{1,2}\.\d{3,}\s*[,;]\s*-?\d{1,3}\.\d{3,}/g },
  // Kenyan mobile and landline numbers: +254 / 254 / 0, then 9 digits.
  { kind: 'phone', re: /(\+?254|\b0)[\s-]?[17]\d{2}[\s-]?\d{3}[\s-]?\d{3}\b/g },
  // Full dates (12/03/1980, 1980-03-12, 12.03.80).
  { kind: 'date', re: /\b\d{1,2}[/.-]\d{1,2}[/.-](\d{4}|\d{2})\b|\b(19|20)\d{2}-\d{1,2}-\d{1,2}\b/g },
  // Year of birth after a cue (EN/SW): "born in 1980", "nilizaliwa 1980".
  {
    kind: 'date',
    re: /\b(born( in| on)?|date of birth|dob|nilizaliwa|alizaliwa|kuzaliwa)\b[:\s]*((\d{1,2}(st|nd|rd|th)?\s+)?[A-Za-z]+\s+)?(19|20)\d{2}\b/gi,
  },
  // ID, NHIF/SHA, passport and other long numbers: 6+ digits in a row.
  { kind: 'id_number', re: /\b\d{6,}\b/g },
  // Names after a cue: "my name is", "I am called", "jina langu ni", "naitwa", "mimi ni".
  {
    kind: 'name',
    re: new RegExp(String.raw`\b(${NAME_CUES.map(caseless).join('|')})\s+${NAME_WORDS}`, 'gu'),
    keep: 1,
  },
]

export interface RedactResult {
  text: string
  found: IdentifierKind[]
}

/** Replace identifiers in `text` with tokens; report which kinds were found. */
export function redactIdentifiers(text: string): RedactResult {
  const found = new Set<IdentifierKind>()
  let out = text
  for (const rule of RULES) {
    out = out.replace(rule.re, (_match, cue: string) => {
      found.add(rule.kind)
      // For cue-based rules, keep the cue words and replace what follows.
      return rule.keep ? `${cue} ${TOKEN[rule.kind]}` : TOKEN[rule.kind]
    })
  }
  return { text: out, found: [...found] }
}

/** Redact every string in a chat history. */
export function redactTurns<T extends { content: string }>(turns: T[]): T[] {
  return turns.map((t) => ({ ...t, content: redactIdentifiers(t.content).text }))
}
