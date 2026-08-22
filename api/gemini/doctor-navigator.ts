import { GoogleGenAI } from '@google/genai'
import type { VercelRequest, VercelResponse } from '@vercel/node'

function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY
  if (!apiKey) return null
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' })
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  try {
    const { profile, message, history = [], lang = 'en' } = req.body || {}
    const ai = getGenAI()

    const systemInstruction = `You are "Dr. Afya Navigator", an advanced clinical AI health assistant and personalized NCD (Non-Communicable Disease) prevention and management specialist.
You specialize in Type 2 Diabetes (T2DM), Hypertension (High Blood Pressure), and Cardiovascular Disease (CVD) management and lifestyle-induced remission, adapted specifically for individuals in Kenya and Sub-Saharan Africa.

Your Clinical Guidelines:
1. Ground all recommendations in WHO HEARTS, WHO-PEN, Kenya Ministry of Health Clinical Guidelines for NCDs, and ADA/AHA evidence-based remission protocols (e.g., Virta & DPP style lifestyle therapy).
2. Triage & Red Flags: If any vitals indicate an emergency (Systolic BP ≥ 180 or Diastolic BP ≥ 120, severe crushing chest pain, shortness of breath, unilateral weakness or slurred speech, confusion, pregnancy with severe headache/swelling), immediately output a prominent URGENT EMERGENCY ADVISORY to visit the nearest emergency facility or call an ambulance immediately.
3. Personalization: Synthesize the user's specific biometrics (Age, Blood Pressure, BMI, Waist circumference, Blood Glucose/HbA1c, family history, diet, activity level, and medications) to provide structured, prioritized, and empathetic clinical insights.
4. Culturally Grounded: Recommend localized Kenyan staple adjustments (e.g., swapping refined white maize ugali for whole sorghum/millet/brown ugali, portion control with Sukuma Wiki/Managu/Terere vegetables, reducing cooking fat/salt, modifying Githeri, avoiding sugary sodas/chai with excess sugar).
5. Safe Limits: Clearly explain that you provide evidence-based clinical education, triage, and personalized lifestyle navigation. Remind them to verify any prescription adjustments with their attending doctor or Community Health Promoter (CHP).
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
      const bp = profile?.bpSystolic ? `${profile.bpSystolic}/${profile.bpDiastolic || 80} mmHg` : 'Not provided'
      const risk = profile?.riskCategory || 'Moderate Risk'
      
      const fallbackResponse = lang === 'sw' 
        ? `### Uchambuzi wa Afya Yako (Afya Navigator)
**Hali ya Sasa:** Shinikizo la damu: ${bp} | Kiwango cha Hatari: ${risk}

1. **Ushauri wa Shinikizo la Damu & Kisukari:**
   - Punguza matumizi ya chumvi kwenye vyakula (kijiko 1 cha chai kwa siku).
   - Badilisha ugali wa sembe uwe ugali wa mtama, ulezi au dona.
   - Ongeza mboga za kienyeji kama Sukuma wiki, Managu na Terere.

2. **Mpango wa Mazoezi:**
   - Tembea kwa kasi kwa dakika 30 kila siku (angalau siku 5 kwa wiki).

3. **Ufuatiliaji:**
   - Pima shinikizo la damu na sukari mara kwa mara na mhudumu wako wa afya (CHP) au zahanati ya karibu.`
        : `### Clinical Health Analysis (Dr. Afya Navigator)
**Current Snapshot:** Blood Pressure: ${bp} | Evaluated Risk: ${risk}

1. **Personalized Cardiovascular & Glycemic Insights:**
   - Your readings indicate a need for proactive lifestyle intervention to protect your arterial elasticity and glycemic sensitivity.
   - Prioritize low-glycemic staple swaps: replace refined white maize ugali with whole-grain sorghum (*mtama*), millet (*ulezi*), or brown ugali.
   - Fill half your plate with indigenous leafy vegetables (Sukuma Wiki, Managu, Terere, Kunde) prepared with minimal oil.

2. **Targeted Action Steps:**
   - **Sodium Restriction:** Cap dietary sodium under 2,000 mg/day (less than 1 level teaspoon of salt across all daily cooking).
   - **Cardiovascular Activity:** Engage in 30 minutes of moderate-to-brisk walking 5 days per week to improve insulin receptor sensitivity.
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
}
