// Model adapters. Each AI endpoint's logic takes a ChatFn, so the safety
// checks run the same way with a live model, a recorded reply (evals/) or no
// model at all (no-key mode). With no key these return null.

import Anthropic from '@anthropic-ai/sdk'
import { GoogleGenAI } from '@google/genai'
import { geminiKey } from './limits.js'

export interface Turn {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatReply {
  text: string
  refused?: boolean
  model?: string
}

export type ChatFn = (system: string, messages: Turn[]) => Promise<ChatReply>

export const CLAUDE_MODEL = process.env.LLM_MODEL || 'claude-sonnet-5-5'
export const GEMINI_MODEL = 'gemini-3.7-flash'

/** Claude, or null with no ANTHROPIC_API_KEY. */
export function claudeChat(apiKey = process.env.ANTHROPIC_API_KEY, maxTokens = 1024): ChatFn | null {
  if (!apiKey) return null
  const client = new Anthropic({ apiKey })
  return async (system, messages) => {
    const message = await client.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: maxTokens,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'low' },
      system,
      messages,
    })
    if (message.stop_reason === 'refusal') return { text: '', refused: true, model: message.model }
    const text = message.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim()
    return { text, model: message.model }
  }
}

/** Gemini, or null with no GEMINI_API_KEY. Turns are flattened into one prompt. */
export function geminiChat(apiKey = geminiKey()): ChatFn | null {
  if (!apiKey) return null
  const ai = new GoogleGenAI({ apiKey })
  return async (system, messages) => {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: messages.map((m) => m.content).join('\n\n'),
      config: { systemInstruction: system, temperature: 0.25 },
    })
    return { text: (response.text || '').trim(), model: GEMINI_MODEL }
  }
}
