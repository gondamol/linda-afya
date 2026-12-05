// 30-day lifestyle plan: everyday habits for people at risk of diabetes or high
// blood pressure. Education only: no medicines, no fasting, no promised results.

import { GoogleGenAI } from '@google/genai'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { clampObject, geminiKey, pickLang } from '../_lib/limits.js'
import { enforceRateLimit } from '../_lib/rateLimit.js'
import { defaultPlan } from '../../src/data/lifestylePlan.js'

function getGenAI(): GoogleGenAI | null {
  const apiKey = geminiKey()
  return apiKey ? new GoogleGenAI({ apiKey }) : null
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!enforceRateLimit(req, res, 'gemini')) return
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  try {
    const body = req.body || {}
    const profile = clampObject(body.profile)
    const goals = Array.isArray(body.goals)
      ? body.goals.filter((g: unknown): g is string => typeof g === 'string').slice(0, 5).map((g: string) => g.slice(0, 120))
      : undefined
    const lang = pickLang(body.lang)
    const ai = getGenAI()

    if (!ai) {
      return res.json({ ok: true, ...defaultPlan(lang) })
    }

    const prompt = `Write a 30-day lifestyle plan (health education, not treatment) for a person in Kenya with this profile:
${JSON.stringify(profile || {}, null, 2)}
Goals: ${JSON.stringify(goals || ['Lower blood pressure risk', 'Lower diabetes risk', 'Smaller waist'])}

Rules: everyday food, activity, sleep, salt, tobacco and alcohol habits only. Never name a medicine or dose, never suggest fasting or stopping medicine, and never promise a result (no predicted blood pressure, HbA1c or weight change, no "reversal", "remission" or "cure"). Week 4 must include re-screening with a Community Health Promoter or clinic.

Return a structured JSON with:
- planTitle: string
- targetConditions: string[]
- weeks: array of 4 objects { week: number, focus: string, milestone: string, dailyChecklist: string[] }`

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    })

    // Outcome predictions are never shown, even if the model adds them.
    const { expectedOutcomes: _drop, ...data } = JSON.parse(response.text || '{}') as Record<string, unknown>
    void _drop
    return res.json({ ...data, ok: true })
  } catch (error) {
    console.error('Error in /api/gemini/lifestyle-plan:', error)
    return res.status(500).json({ ok: false, error: 'Failed to generate lifestyle plan' })
  }
}
