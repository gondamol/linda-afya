// ILLUSTRATIVE ROI scenario for conversations with employers or insurers.
// Every rate below is a rough, unvalidated assumption chosen to show the shape
// of the calculation; the response carries illustrative: true and a disclaimer.
// TODO(evidence): source each rate before any real use.

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { enforceRateLimit } from '../_lib/rateLimit.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!enforceRateLimit(req, res, 'gemini')) return
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  try {
    const { coveredLives = 10000, planType = 'insurer', avgAge = 42, screeningRate = 65 } = req.body || {}

    // Assumed rates (illustrative, unvalidated):
    // ~24% adult hypertension prevalence, ~8% prediabetes/T2D prevalence
    const estimatedHypertensive = Math.round(coveredLives * 0.24 * (avgAge / 40))
    const estimatedDiabetic = Math.round(coveredLives * 0.08 * (avgAge / 40))
    const screenedPopulation = Math.round(coveredLives * (screeningRate / 100))

    // Projected savings:
    // Avg annual outpatient/inpatient NCD complication cost in Kenya: ~KES 120,000 / USD $920 per uncontrolled member
    // Assumed 26% reduction in acute claims (illustrative assumption)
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
      illustrative: true,
      disclaimer:
        'Illustrative scenario built from rough assumptions, not an actuarial forecast or evidence of effect. Do not use for pricing or funding decisions.',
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
}
