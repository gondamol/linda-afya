import { GoogleGenAI } from '@google/genai'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { clampObject, geminiKey, pickLang } from '../_lib/limits'
import { enforceRateLimit } from '../_lib/rateLimit'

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
        planTitle: lang === 'sw' ? 'Mpango wa Siku 30 wa Kurudisha Nyuma Hatari' : '30-Day Cardiometabolic Reset & Remission Protocol',
        targetConditions: ['Type 2 Diabetes Risk', 'Essential Hypertension', 'Elevated Waist-to-Height Ratio'],
        expectedOutcomes: {
          systolicReduction: '8 - 14 mmHg',
          hba1cReduction: '0.8 - 1.4%',
          projectedWeightLossKg: '2.5 - 4.0 kg',
        },
        weeks: [
          {
            week: 1,
            focus: 'Glycemic Stabilization & Staple Shift',
            milestone: 'Eliminate refined sugars and swap 100% white ugali/rice for high-fiber grains (Millet, Sorghum, Brown rice).',
            dailyChecklist: ['Drink 2.5L water', 'Morning fasting vitals check', '20-minute post-meal walk', 'Cap salt to 1 tsp total'],
          },
          {
            week: 2,
            focus: 'Vascular De-Stressing & Sodium Cleanse',
            milestone: 'Incorporate 50% plate greens (Sukuma, Managu, Spinach) and eliminate processed meats/bouillon cubes.',
            dailyChecklist: ['Season food with garlic/ginger/dhania only', '30-minute brisk walk', 'Evening BP measurement', '7+ hours sleep'],
          },
          {
            week: 3,
            focus: 'Insulin Sensitivity & Metabolic Acceleration',
            milestone: 'Implement 12-hour overnight intermittent fasting window (7 PM to 7 AM) and bodyweight resistance movements.',
            dailyChecklist: ['12h overnight fast', '35-minute brisk walk or stair climbing', 'Measure waist circumference', 'Log daily meals'],
          },
          {
            week: 4,
            focus: 'Remission Consolidation & Sustainability',
            milestone: 'Full biometric re-assessment with local Community Health Promoter (CHP) or clinic for confirmation.',
            dailyChecklist: ['Full risk re-screening', 'Review BP trajectory graph', 'Celebrate 30-day streak', 'Set 90-day maintenance goal'],
          },
        ],
      })
    }

    const prompt = `Generate a personalized 30-Day NCD Remission and Prevention Protocol for a person in Kenya with the following profile:
${JSON.stringify(profile || {}, null, 2)}
Goals: ${JSON.stringify(goals || ['Lower Blood Pressure', 'Reverse Prediabetes/T2D', 'Lose Visceral Fat'])}

Return a structured JSON with:
- planTitle: string
- targetConditions: string[]
- expectedOutcomes: { systolicReduction: string, hba1cReduction: string, projectedWeightLossKg: string }
- weeks: array of 4 objects { week: number, focus: string, milestone: string, dailyChecklist: string[] }`

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    })

    const data = JSON.parse(response.text || '{}')
    return res.json({ ...data, ok: true })
  } catch (error) {
    console.error('Error in /api/gemini/reversal-plan:', error)
    return res.status(500).json({ ok: false, error: 'Failed to generate reversal plan' })
  }
}
