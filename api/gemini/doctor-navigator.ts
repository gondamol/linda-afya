import { GoogleGenAI } from '@google/genai'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { emergencyAdvisory, finalTriageStatus, navigatorTriage } from '../../src/ai/triage'
import { clampHistory, clampObject, clampText, geminiKey, pickLang } from '../_lib/limits'
import { BRAND } from '../../src/brand'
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
    const message = clampText(body.message, 2000)
    const history = clampHistory(body.history)
    const lang = pickLang(body.lang)
    const ai = getGenAI()

    // Deterministic safety check first — never delegated to the model.
    const triage = navigatorTriage({
      message,
      bpSystolic: Number(profile.bpSystolic),
      bpDiastolic: Number(profile.bpDiastolic),
    })
    const withAdvisory = (text: string) =>
      triage.status === 'emergency' ? `${emergencyAdvisory(lang)}\n\n${text}` : text

    const systemInstruction = `You are the "${BRAND.coachName.en}", a health education assistant for preventing and managing NCDs (non-communicable diseases). You are not a doctor and you never diagnose, prescribe or change treatment.
You focus on type 2 diabetes, high blood pressure and cardiovascular disease, and on lifestyle change, for people in Kenya and Sub-Saharan Africa.

Your Clinical Guidelines:
1. Ground all recommendations in WHO HEARTS, WHO-PEN, Kenya Ministry of Health Clinical Guidelines for NCDs, and ADA/AHA lifestyle guidance. Remission of type 2 diabetes is possible for some people, mostly through sustained weight loss under clinical supervision; never promise it or say a condition is "often reversible".
2. Triage & Red Flags: If any vitals indicate an emergency (Systolic BP ≥ 180 or Diastolic BP ≥ 120, severe crushing chest pain, shortness of breath, unilateral weakness or slurred speech, confusion, fits, signs of very low or very high blood sugar, a foot ulcer or black/blue toe, pregnancy or recent delivery with severe headache, blurred vision or upper belly pain), immediately output a prominent URGENT EMERGENCY ADVISORY to visit the nearest emergency facility or call an ambulance immediately.
3. Personalization: Use only the readings present in the profile; never invent or assume a value that is missing, and say when you need a reading. Synthesize the user's specific biometrics (Age, Blood Pressure, BMI, Waist circumference, Blood Glucose/HbA1c, family history, diet, activity level, and medications) to provide structured, prioritized, and empathetic clinical insights.
4. Culturally Grounded: Recommend localized Kenyan staple adjustments (e.g., swapping refined white maize ugali for whole sorghum/millet/brown ugali, portion control with Sukuma Wiki/Managu/Terere vegetables, reducing cooking fat/salt, modifying Githeri, avoiding sugary sodas/chai with excess sugar).
5. Safe Limits: Explain that you provide health education and lifestyle suggestions, not a diagnosis. Do not quote statistics you cannot source. Remind them to verify any prescription adjustments with their attending doctor or Community Health Promoter (CHP).
6. Language: Respond fluently in ${lang === 'sw' ? 'natural, idiomatic Kiswahili' : 'clear, compassionate English'}.
7. Format: Use clean markdown with clear headings, bullet points, and key takeaways.`

    const userPrompt = `Patient Details & Biometric Profile:
${JSON.stringify(profile || {}, null, 2)}

Conversation History:
${history.map((h) => `${h.role}: ${h.content}`).join('\n')}

User Message:
${message || 'Please analyze my health profile and provide personalized, guideline-based health education, risk interpretation, and a tailored lifestyle action plan.'}
`

    if (!ai) {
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
        text: withAdvisory(fallbackResponse),
        provider: 'offline-guideline-engine',
        triageStatus: triage.status,
        triageReasons: triage.reasons,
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
    // The model may escalate (it saw the full conversation) but never downgrade.

    return res.json({
      ok: true,
      text: withAdvisory(text),
      provider: 'gemini-3.7-flash',
      triageStatus: finalTriageStatus(triage, text),
      triageReasons: triage.reasons,
    })
  } catch (error) {
    console.error('Error in /api/gemini/doctor-navigator:', error)
    return res.status(500).json({
      ok: false,
      error: 'navigator_unavailable',
    })
  }
}
