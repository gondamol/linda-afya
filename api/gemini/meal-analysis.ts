import { GoogleGenAI } from '@google/genai'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { clampText, geminiKey, pickLang } from '../_lib/limits.js'
import { enforceRateLimit } from '../_lib/rateLimit.js'
import { analyzeMealOffline } from '../../src/data/mealGuide.js'
import { screenModelText } from '../../src/ai/outputGuards.js'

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
    const mealDescription = clampText(body.mealDescription, 500)
    const lang = pickLang(body.lang)
    const userCondition = clampText(body.userCondition, 80) || 'T2DM & Hypertension'
    const ai = getGenAI()

    const guide = () => res.json(analyzeMealOffline(mealDescription || '', lang))
    if (!ai) return guide()

    const prompt = `Analyze this East African meal for a patient managing ${userCondition} (language: ${lang}):
Meal: "${mealDescription}"

Provide a structured JSON output with:
- mealName: string
- glycemicIndex: "Low" | "Moderate" | "High" (how strongly the meal tends to raise blood sugar)
- sodiumRating: "Low" | "Moderate" | "High"
- summary: string (2 sentences describing impact on blood sugar and blood pressure in ${lang === 'sw' ? 'Kiswahili' : 'English'})
- swaps: array of up to 3 objects with { original: string, alternative: string, benefit: string } tailored to Kenyan/African staples.

Rules: health education only. No numbers or percentages (no calories, glycaemic load, scores or predicted changes), never name a medicine or dose, never promise a result.`

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    })

    const data = JSON.parse(response.text || '{}')
    // Same screen as the other AI routes: a reply that names a medicine or a
    // dose, or is in the wrong language, is discarded for the offline guide.
    const text = [data.summary, ...(Array.isArray(data.swaps) ? data.swaps.flatMap((w: Record<string, unknown>) => [w.alternative, w.benefit]) : [])]
      .filter((x): x is string => typeof x === 'string')
      .join(' ')
    if (screenModelText(text, lang, { forbidSoftening: false })) return guide()
    return res.json({
      ok: true,
      source: 'model',
      mealName: String(data.mealName ?? mealDescription ?? ''),
      glycemicIndex: ['Low', 'Moderate', 'High'].includes(data.glycemicIndex) ? data.glycemicIndex : null,
      sodiumRating: ['Low', 'Moderate', 'High'].includes(data.sodiumRating) ? data.sodiumRating : null,
      summary: String(data.summary ?? ''),
      swaps: Array.isArray(data.swaps) ? data.swaps.slice(0, 3) : [],
    })
  } catch (error) {
    console.error('Error in /api/gemini/meal-analysis:', error)
    return res.status(500).json({ ok: false, error: 'Failed to analyze meal' })
  }
}
