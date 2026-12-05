// 30-day lifestyle plan: everyday habits for people at risk of diabetes or high
// blood pressure. Education only: no medicines, no fasting, no promised results.

import { GoogleGenAI } from '@google/genai'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { clampObject, geminiKey, pickLang } from '../_lib/limits.js'
import { enforceRateLimit } from '../_lib/rateLimit.js'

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
      return res.json({
        ok: true,
        planTitle: lang === 'sw' ? 'Mpango wa Siku 30 wa Mtindo wa Maisha' : '30-Day Lifestyle Plan',
        targetConditions: ['Type 2 diabetes risk', 'High blood pressure risk', 'Waist size'],
        weeks: [
          {
            week: 1,
            focus: 'Staple shift',
            milestone: 'Cut down on sugary drinks and sweets, and swap some white ugali or rice for whole grains (millet, sorghum, brown rice).',
            dailyChecklist: ['Drink water instead of sugary drinks', 'Walk for 20 minutes after a meal', 'Keep salt under 1 level teaspoon a day', 'Eat a vegetable with lunch and supper'],
          },
          {
            week: 2,
            focus: 'Less salt, more greens',
            milestone: 'Fill half the plate with greens (sukuma, managu, spinach) and cut down on processed meats and stock cubes.',
            dailyChecklist: ['Season with garlic, ginger or dhania instead of salt', 'Walk briskly for 30 minutes', 'Note your blood pressure if you have a reading', 'Aim for 7 or more hours of sleep'],
          },
          {
            week: 3,
            focus: 'Steady routine',
            milestone: 'Keep regular meal times, avoid late-night snacking and add simple strength movements.',
            dailyChecklist: ['Eat at regular times', 'Walk briskly or climb stairs for 30 minutes', 'Measure your waist once this week', 'Write down what you ate today'],
          },
          {
            week: 4,
            focus: 'Check in and keep going',
            milestone: 'Get re-screened by your Community Health Promoter or at a clinic, and choose the habits to keep.',
            dailyChecklist: ['Book a re-screening', 'Look back at your readings', 'Celebrate your 30-day streak', 'Set a 90-day habit goal'],
          },
        ],
      })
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
