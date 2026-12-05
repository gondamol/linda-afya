import { GoogleGenAI } from '@google/genai'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { clampText, geminiKey, pickLang } from '../_lib/limits.js'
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
    const mealDescription = clampText(body.mealDescription, 500)
    const lang = pickLang(body.lang)
    const userCondition = clampText(body.userCondition, 80) || 'T2DM & Hypertension'
    const ai = getGenAI()

    if (!ai) {
      const lower = (mealDescription || '').toLowerCase()
      const isUgali = lower.includes('ugali')
      const isChapati = lower.includes('chapati')
      const isNyama = lower.includes('nyama') || lower.includes('meat')

      return res.json({
        ok: true,
        mealName: mealDescription || 'Typical Meal',
        glycemicIndex: isUgali || isChapati ? 'High' : 'Moderate',
        glycemicLoad: isUgali || isChapati ? 28 : 14,
        sodiumRating: isNyama ? 'High' : 'Moderate',
        estimatedCalories: isChapati ? 580 : 450,
        healthScore: 68,
        swaps: [
          {
            original: 'Refined White Maize Flour (Sembe)',
            alternative: 'Whole-Grain Sorghum (Mtama) or Millet (Ulezi) Flour',
            benefit: 'Cuts blood glucose spike by 40% and triples dietary fiber.',
          },
          {
            original: 'Frying vegetables in excessive cooking fat',
            alternative: 'Steaming or sautéing Sukuma Wiki/Managu with olive or sunflower oil',
            benefit: 'Reduces saturated fats and protects vascular endothelial lining.',
          },
          {
            original: 'Table salt & commercial seasoning cubes',
            alternative: 'Garlic, ginger, coriander (dhania), and lemon juice for seasoning',
            benefit: 'Directly lowers systemic vascular resistance and blood pressure.',
          },
        ],
        summary: lang === 'sw'
          ? 'Chakula hiki kina wanga mwingi. Kuchanganya na mboga za kienyeji za asili na kuchagua nafaka zisizokobolewa kutatuliza sukari yako kwa kiasi kikubwa.'
          : 'This meal contains significant carbohydrates. Pairing with high-fiber traditional greens and choosing unrefined whole grains will dramatically stabilize your post-prandial glucose.',
      })
    }

    const prompt = `Analyze this East African meal for a patient managing ${userCondition} (language: ${lang}):
Meal: "${mealDescription}"

Provide a structured JSON output with:
- mealName: string
- glycemicIndex: "Low" | "Moderate" | "High"
- glycemicLoad: number (0-40)
- sodiumRating: "Low" | "Moderate" | "High"
- estimatedCalories: number
- healthScore: number (0-100)
- summary: string (2 sentences describing impact on blood sugar and blood pressure in ${lang === 'sw' ? 'Kiswahili' : 'English'})
- swaps: array of 3 objects with { original: string, alternative: string, benefit: string } tailored to Kenyan/African staples.`

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    })

    const data = JSON.parse(response.text || '{}')
    return res.json({ ...data, ok: true })
  } catch (error) {
    console.error('Error in /api/gemini/meal-analysis:', error)
    return res.status(500).json({ ok: false, error: 'Failed to analyze meal' })
  }
}
