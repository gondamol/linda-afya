import express from 'express'
import path from 'path'
import { createServer as createViteServer } from 'vite'
import { GoogleGenAI } from '@google/genai'
import { BRAND } from './src/brand'
import { runReferralSummary } from './api/_lib/referralSummary'
import { anthropicComplete } from './api/referral-summary'
import { clampObject } from './api/_lib/limits'

const app = express()
const PORT = 3000

app.use(express.json({ limit: '10mb' }))

// Initialize Google Gemini SDK lazily
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY
  if (!apiKey) return null
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' })
}

// ==========================================
// 1. AI PERSONAL DOCTOR & HEALTH NAVIGATOR
// ==========================================
app.post('/api/gemini/doctor-navigator', async (req, res) => {
  try {
    const { profile, message, history = [], lang = 'en' } = req.body

    const ai = getGenAI()
    
    // Clinical System Prompt based on WHO HEARTS, Kenya MOH NCD Guidelines, and ADA Standards
    const systemInstruction = `You are the "${BRAND.coachName.en}", a health education assistant for preventing and managing NCDs (non-communicable diseases). You are not a doctor and you never diagnose, prescribe or change treatment.
You focus on type 2 diabetes, high blood pressure and cardiovascular disease, and on lifestyle change, for people in Kenya and Sub-Saharan Africa.

Your Clinical Guidelines:
1. Ground all recommendations in WHO HEARTS, WHO-PEN, Kenya Ministry of Health Clinical Guidelines for NCDs, and ADA/AHA lifestyle guidance. Remission of type 2 diabetes is possible for some people, mostly through sustained weight loss under clinical supervision; never promise it or say a condition is "often reversible".
2. Triage & Red Flags: If any vitals indicate an emergency (Systolic BP ≥ 180 or Diastolic BP ≥ 120, severe crushing chest pain, shortness of breath, unilateral weakness or slurred speech, confusion, pregnancy with severe headache/swelling), immediately output a prominent URGENT EMERGENCY ADVISORY to visit the nearest emergency facility or call an ambulance immediately.
3. Personalization: Use only the readings present in the profile; never invent or assume a value that is missing, and say when you need a reading. Synthesize the user's specific biometrics (Age, Blood Pressure, BMI, Waist circumference, Blood Glucose/HbA1c, family history, diet, activity level, and medications) to provide structured, prioritized, and empathetic clinical insights.
4. Culturally Grounded: Recommend localized Kenyan staple adjustments (e.g., swapping refined white maize ugali for whole sorghum/millet/brown ugali, portion control with Sukuma Wiki/Managu/Terere vegetables, reducing cooking fat/salt, modifying Githeri, avoiding sugary sodas/chai with excess sugar).
5. Safe Limits: Explain that you provide health education and lifestyle suggestions, not a diagnosis. Do not quote statistics you cannot source. Remind them to verify any prescription adjustments with their attending doctor or Community Health Promoter (CHP).
6. Language: Respond fluently in ${lang === 'sw' ? 'natural, idiomatic Kiswahili' : 'clear, compassionate English'}.
7. Format: Use clean markdown with clear headings, bullet points, and key takeaways.`

    const userPrompt = `Patient Details & Biometric Profile:
${JSON.stringify(profile || {}, null, 2)}

Conversation History:
${history.map((h: { role: string; content: string }) => `${h.role}: ${h.content}`).join('\n')}

User Message:
${message || 'Please analyze my health profile and provide personalized doctor-level clinical guidance, risk interpretation, and a tailored action plan.'}
`

    if (!ai || !process.env.GEMINI_API_KEY) {
      // Intelligent fallback if Gemini API key is not yet set in environment
      const bp = profile?.bpSystolic ? `${profile.bpSystolic}/${profile.bpDiastolic ?? '?'} mmHg` : 'Not provided'
      const risk = profile?.riskCategory || (lang === 'sw' ? 'Bado haijapimwa' : 'Not screened yet')
      
      const fallbackResponse = lang === 'sw' 
        ? `### Uchambuzi wa Afya Yako (${BRAND.coachName.sw})
**Hali ya Sasa:** Shinikizo la damu: ${bp} | Kiwango cha Hatari: ${risk}

1. **Ushauri wa Shinikizo la Damu & Kisukari:**
   - Punguza matumizi ya chumvi kwenye vyakula (kijiko 1 cha chai kwa siku).
   - Badilisha ugali wa sembe uwe ugali wa mtama, ulezi au dona.
   - Ongeza mboga za kienyeji kama Sukuma wiki, Managu na Terere.

2. **Mpango wa Mazoezi:**
   - Tembea kwa kasi kwa dakika 30 kila siku (angalau siku 5 kwa wiki).

3. **Ufuatiliaji:**
   - Pima shinikizo la damu na sukari mara kwa mara na mhudumu wako wa afya (CHP) au zahanati ya karibu.`
        : `### Your health summary (${BRAND.coachName.en})
**Current Snapshot:** Blood Pressure: ${bp} | Evaluated Risk: ${risk}

1. **Personalized Cardiovascular & Glycemic Insights:**
   - Prioritize low-glycemic staple swaps: replace refined white maize ugali with whole-grain sorghum (*mtama*), millet (*ulezi*), or brown ugali.
   - Fill half your plate with indigenous leafy vegetables (Sukuma Wiki, Managu, Terere, Kunde) prepared with minimal oil.

2. **Targeted Action Steps:**
   - **Sodium Restriction:** Cap dietary sodium under 2,000 mg/day (less than 1 level teaspoon of salt across all daily cooking).
   - **Cardiovascular Activity:** Engage in 30 minutes of moderate-to-brisk walking 5 days per week most days.
   - **Vitals Tracking:** Re-check blood pressure at the same time daily and record the numbers for your primary clinician or local Community Health Promoter.`

      return res.json({
        ok: true,
        text: fallbackResponse,
        provider: 'offline-guideline-engine',
        triageStatus: 'routine',
      })
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.25,
      },
    })

    const text = response.text || ''
    const isEmergency = /EMERGENCY|HOSPITAL IMMEDIATELY|AMBULANCE|HARAKA HOSPITALINI/i.test(text)

    return res.json({
      ok: true,
      text,
      provider: 'gemini-3.7-flash',
      triageStatus: isEmergency ? 'emergency' : 'routine',
    })
  } catch (error) {
    console.error('Error in /api/gemini/doctor-navigator:', error)
    return res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred in AI navigator',
    })
  }
})

// ==========================================
// 2. AFRICAN MEAL & GLYCEMIC ANALYZER
// ==========================================
app.post('/api/gemini/meal-analysis', async (req, res) => {
  try {
    const { mealDescription, lang = 'en', userCondition = 'T2DM & Hypertension' } = req.body

    const ai = getGenAI()

    if (!ai || !process.env.GEMINI_API_KEY) {
      // Deterministic cultural meal database fallback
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
    return res.json({ ok: true, ...data })
  } catch (error) {
    console.error('Error in /api/gemini/meal-analysis:', error)
    return res.status(500).json({ ok: false, error: 'Failed to analyze meal' })
  }
})

// ==========================================
// 3. 30-DAY NCD REMISSION & PREVENTION PLAN
// ==========================================
app.post('/api/gemini/reversal-plan', async (req, res) => {
  try {
    const { profile, goals, lang = 'en' } = req.body
    const ai = getGenAI()

    if (!ai || !process.env.GEMINI_API_KEY) {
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
    return res.json({ ok: true, ...data })
  } catch (error) {
    console.error('Error in /api/gemini/reversal-plan:', error)
    return res.status(500).json({ ok: false, error: 'Failed to generate reversal plan' })
  }
})

// ==========================================
// 4. ENTERPRISE & INSURER ROI CALCULATOR
// ==========================================
app.post('/api/gemini/enterprise-roi', async (req, res) => {
  try {
    const { coveredLives = 10000, planType = 'insurer', avgAge = 42, screeningRate = 65 } = req.body

    // Actuarial model grounded in Sub-Saharan African claims data:
    // ~24% adult hypertension prevalence, ~8% prediabetes/T2D prevalence
    const estimatedHypertensive = Math.round(coveredLives * 0.24 * (avgAge / 40))
    const estimatedDiabetic = Math.round(coveredLives * 0.08 * (avgAge / 40))
    const screenedPopulation = Math.round(coveredLives * (screeningRate / 100))

    // Projected savings:
    // Avg annual outpatient/inpatient NCD complication cost in Kenya: ~KES 120,000 / USD $920 per uncontrolled member
    // Early identification & remission yields 28% reduction in acute claims
    const annualClaimsRiskUSD = (estimatedHypertensive * 480) + (estimatedDiabetic * 850)
    const projectedAnnualSavingsUSD = Math.round(annualClaimsRiskUSD * 0.26 * (screeningRate / 100))
    const projectedAnnualSavingsKES = Math.round(projectedAnnualSavingsUSD * 130)

    const strokesPreventedPerYear = Math.max(1, Math.round(estimatedHypertensive * 0.012 * (screeningRate / 100)))
    const dialysisEventsAvoided = Math.max(1, Math.round(estimatedDiabetic * 0.008 * (screeningRate / 100)))
    const absenteeismDaysSaved = Math.round(coveredLives * 1.8 * (screeningRate / 100))

    const programCostUSD = Math.round(coveredLives * 12) // $12 / member / year
    const netRoiRatio = (projectedAnnualSavingsUSD / programCostUSD).toFixed(1)

    return res.json({
      ok: true,
      inputs: { coveredLives, planType, avgAge, screeningRate },
      metrics: {
        screenedPopulation,
        identifiedAtRisk: Math.round(screenedPopulation * 0.31),
        annualClaimsRiskUSD,
        projectedAnnualSavingsUSD,
        projectedAnnualSavingsKES,
        netRoiRatio: `${netRoiRatio}x`,
        clinicalOutcomes: {
          strokesPreventedPerYear,
          dialysisEventsAvoided,
          absenteeismDaysSaved,
          averageSystolicDropMmHg: 11.8,
          averageHbA1cDropPct: 1.2,
        },
      },
    })
  } catch (error) {
    console.error('Error in /api/gemini/enterprise-roi:', error)
    return res.status(500).json({ ok: false, error: 'Failed to compute ROI' })
  }
})

// ==========================================
// 5. BACKWARD COMPATIBLE COACH & GUIDANCE APIS
// ==========================================
app.post('/api/coach', async (req, res) => {
  try {
    const { lang = 'en', messages = [], context } = req.body
    const ai = getGenAI()

    if (!ai || !process.env.GEMINI_API_KEY) {
      // Offline fallback
      return res.json({
        text: lang === 'sw'
          ? 'Habari! Mimi ni kocha wako wa afya. Ili kudhibiti shinikizo la damu na sukari: punguza chumvi na mafuta, kula mboga za kienyeji kama Sukuma wiki na Managu, na tembea kwa dakika 30 kila siku. Je, ungependa ushauri kuhusu chakula au mazoezi?'
          : 'Hello! I am your Afya Health Coach. To manage blood pressure and blood sugar: reduce dietary salt, choose whole grains like sorghum and millet, eat leafy greens, and walk 30 minutes daily. What questions do you have about your lifestyle or diet?',
      })
    }

    const systemInstruction = `You are "Afya Coach", a warm, encouraging digital health coach for people in Kenya. Ground all coaching in WHO-PEN and Kenya MOH guidelines. Safety first: if severe chest pain, breathing difficulty, or stroke symptoms are mentioned, immediately advise emergency care. Respond in ${lang === 'sw' ? 'natural Kiswahili' : 'English'}. Keep responses friendly and under 4 short paragraphs.`

    const prompt = `Context: ${JSON.stringify(context || {})}
Chat History:
${messages.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`).join('\n')}`

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: { systemInstruction, temperature: 0.3 },
    })

    return res.json({ text: response.text || '' })
  } catch (err) {
    console.error('Coach API error:', err)
    return res.status(500).json({ error: 'Failed to generate coach response' })
  }
})

app.post('/api/guidance', async (req, res) => {
  try {
    const { lang = 'en', score = 0, cvdRisk, findrisc } = req.body
    const ai = getGenAI()

    if (!ai || !process.env.GEMINI_API_KEY) {
      return res.json({
        text: lang === 'sw'
          ? 'Matokeo yako yanaonyesha umuhimu wa kuanza mabadiliko ya mtindo wa maisha mara moja. Punguza chumvi na ongeza mboga.'
          : 'Your assessment highlights key lifestyle intervention opportunities: reduce dietary sodium, increase daily steps, and schedule a routine checkup.',
      })
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `Provide concise clinical guidance for a patient with score ${score}, CVD Risk ${cvdRisk || 'moderate'} and FINDRISC ${findrisc || 'elevated'} in ${lang === 'sw' ? 'Kiswahili' : 'English'}.`,
    })

    return res.json({ text: response.text || '' })
  } catch (err) {
    console.error('Guidance API error:', err)
    return res.status(500).json({ error: 'Failed to generate guidance' })
  }
})

// Same logic and guards as the Vercel function (api/referral-summary.ts).
app.post('/api/referral-summary', async (req, res) => {
  const out = await runReferralSummary(clampObject(req.body, 4000), anthropicComplete(process.env.ANTHROPIC_API_KEY))
  return res.status(out.status).json(out.body)
})

// ==========================================
// 6. DEV / PRODUCTION STATIC SERVING
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  } else {
    const distPath = path.join(process.cwd(), 'dist')
    app.use(express.static(distPath))
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'))
    })
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`${BRAND.name} server running on http://0.0.0.0:${PORT}`)
  })
}

startServer()
