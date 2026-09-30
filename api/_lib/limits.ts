// Request hardening shared by the public AI endpoints.
//
// These routes are unauthenticated (the self-screening app works without an
// account), so every field that ends up in a model prompt is bounded here —
// both to cap per-request LLM cost and to limit prompt-injection surface.
// Files under api/_lib are not deployed as routes (underscore prefix).

export type Lang = 'en' | 'sw'

export const pickLang = (v: unknown): Lang => (v === 'sw' ? 'sw' : 'en')

export function clampText(v: unknown, max: number): string {
  return typeof v === 'string' ? v.slice(0, max) : ''
}

export interface Turn {
  role: 'user' | 'assistant'
  content: string
}

/** Last `turns` well-formed chat turns, each truncated to `chars`. */
export function clampHistory(v: unknown, turns = 6, chars = 1500): Turn[] {
  if (!Array.isArray(v)) return []
  return v
    .filter((t): t is Turn => !!t && (t.role === 'user' || t.role === 'assistant') && typeof t.content === 'string')
    .slice(-turns)
    .map((t) => ({ role: t.role, content: t.content.slice(0, chars) }))
}

/** A plain object whose JSON form fits in `maxChars`, else `{}`. */
export function clampObject(v: unknown, maxChars = 4000): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {}
  try {
    return JSON.stringify(v).length <= maxChars ? (v as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

/** Gemini key, or undefined → callers serve their offline guideline fallback. */
export const geminiKey = (): string | undefined => process.env.GEMINI_API_KEY || undefined
