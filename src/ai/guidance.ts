// Rule-based, offline guidance engine — the deterministic AI core.
// Guideline-aligned with WHO HEARTS/PEN and the Kenya NCD guidelines. Each rule
// is independently testable and carries a machine-readable rationale so the
// advice is fully explainable (and analysable across the cohort).

import type { GuidanceContext, GuidanceItem, GuidanceProvider } from './types'

// Sex-specific waist threshold (cm) at which central adiposity starts to carry
// risk in the FINDRISC waist item (male ≥94, female ≥80) — used here to decide
// when to give waist-reduction advice.
function waistRaised(ctx: GuidanceContext): boolean {
  return ctx.waistCm >= (ctx.sex === 'male' ? 94 : 80)
}

export class RuleBasedGuidance implements GuidanceProvider {
  advise(ctx: GuidanceContext): GuidanceItem[] {
    const items: GuidanceItem[] = []
    const add = (i: GuidanceItem) => items.push(i)

    // --- Urgent / referral ---
    if (ctx.isCrisis) {
      add({
        id: 'emergency',
        category: 'emergency',
        priority: 100,
        titleKey: 'g_emergency_title',
        messageKey: 'g_emergency_msg',
        modifiable: false,
        rationale: 'htn:crisis',
      })
    } else if (ctx.combinedLevel === 'high') {
      add({
        id: 'refer_today',
        category: 'referral',
        priority: 90,
        titleKey: 'g_refer_today_title',
        messageKey: 'g_refer_today_msg',
        modifiable: false,
        rationale: 'combined:high',
      })
    }

    if (ctx.htnCategory === 'stage2' && !ctx.isCrisis) {
      add({
        id: 'bp_confirm',
        category: 'blood_pressure',
        priority: 85,
        titleKey: 'g_bp_confirm_title',
        messageKey: 'g_bp_confirm_msg',
        modifiable: false,
        rationale: 'htn:stage2',
      })
    }

    // --- High-impact modifiable risks ---
    if (ctx.isSmoker) {
      add({
        id: 'smoking',
        category: 'smoking',
        priority: 80,
        titleKey: 'g_smoking_title',
        messageKey: 'g_smoking_msg',
        modifiable: true,
        rationale: 'smoker:true',
      })
    }

    if (ctx.findriscRefer) {
      add({
        id: 'glucose_test',
        category: 'glucose',
        priority: 75,
        titleKey: 'g_glucose_title',
        messageKey: 'g_glucose_msg',
        modifiable: false,
        rationale: 'findrisc:>=7',
      })
    }

    if (ctx.hasDiabetes) {
      add({
        id: 'diabetes_care',
        category: 'diabetes_care',
        priority: 70,
        titleKey: 'g_diabetes_care_title',
        messageKey: 'g_diabetes_care_msg',
        modifiable: true,
        rationale: 'diabetes:true',
      })
    }

    if (ctx.onAntihypertensives) {
      add({
        id: 'med_adherence',
        category: 'medication',
        priority: 60,
        titleKey: 'g_med_adherence_title',
        messageKey: 'g_med_adherence_msg',
        modifiable: true,
        rationale: 'antihypertensives:true',
      })
    }

    // --- Anthropometry ---
    if (ctx.bmi > 30) {
      add({
        id: 'weight_obese',
        category: 'weight',
        priority: 55,
        titleKey: 'g_weight_title',
        messageKey: 'g_weight_msg',
        modifiable: true,
        rationale: 'bmi:>30',
      })
    } else if (ctx.bmi >= 25) {
      add({
        id: 'weight_overweight',
        category: 'weight',
        priority: 40,
        titleKey: 'g_overweight_title',
        messageKey: 'g_overweight_msg',
        modifiable: true,
        rationale: 'bmi:25-30',
      })
    }

    if (waistRaised(ctx)) {
      add({
        id: 'waist',
        category: 'waist',
        priority: 50,
        titleKey: 'g_waist_title',
        messageKey: 'g_waist_msg',
        modifiable: true,
        rationale: 'waist:raised',
      })
    }

    if (ctx.htnCategory === 'stage1') {
      add({
        id: 'bp_recheck',
        category: 'blood_pressure',
        priority: 45,
        titleKey: 'g_bp_recheck_title',
        messageKey: 'g_bp_recheck_msg',
        modifiable: true,
        rationale: 'htn:stage1',
      })
    }

    // --- Lifestyle levers — sharpened by captured risk factors when present ---
    const rf = ctx.riskFactors
    const poorDiet =
      rf?.fruitVegDaily === false ||
      rf?.sugaryDrinks === 'daily' ||
      rf?.addedSalt === true ||
      rf?.friedProcessed === 'daily'
    add({
      id: 'diet',
      category: 'diet',
      priority: poorDiet ? 48 : 35, // data-justified diet advice ranks higher
      titleKey: 'g_diet_title',
      messageKey: 'g_diet_msg',
      modifiable: true,
      rationale: poorDiet ? 'diet:poor' : 'universal:diet',
    })

    const inactive = rf?.meetsActivity === false
    add({
      id: 'activity',
      category: 'activity',
      priority: inactive ? 47 : 30,
      titleKey: 'g_activity_title',
      messageKey: 'g_activity_msg',
      modifiable: true,
      rationale: inactive ? 'activity:insufficient' : 'universal:activity',
    })

    if (rf?.alcohol === 'weekly' || rf?.alcohol === 'daily') {
      add({
        id: 'alcohol',
        category: 'diet',
        priority: 46,
        titleKey: 'g_alcohol_title',
        messageKey: 'g_alcohol_msg',
        modifiable: true,
        rationale: `alcohol:${rf.alcohol}`,
      })
    }

    // Financial protection — those at risk who lack cover face ongoing care costs.
    if (ctx.combinedLevel !== 'low' && rf?.insurance === 'none') {
      add({
        id: 'insurance',
        category: 'followup',
        priority: 25,
        titleKey: 'g_insurance_title',
        messageKey: 'g_insurance_msg',
        modifiable: true,
        rationale: 'insurance:none',
      })
    }

    // --- Follow-up cadence keyed to combined level ---
    add(followUp(ctx))

    // --- Positive reinforcement for low-risk people ---
    if (ctx.combinedLevel === 'low' && !ctx.isSmoker && ctx.bmi < 25 && !waistRaised(ctx)) {
      add({
        id: 'reinforce',
        category: 'reinforcement',
        priority: 15,
        titleKey: 'g_keepup_title',
        messageKey: 'g_keepup_msg',
        modifiable: false,
        rationale: 'low-risk:healthy',
      })
    }

    return items.sort((a, b) => b.priority - a.priority)
  }
}

function followUp(ctx: GuidanceContext): GuidanceItem {
  const base = { category: 'followup' as const, priority: 20, modifiable: false }
  if (ctx.combinedLevel === 'high')
    return { ...base, id: 'fu_today', titleKey: 'g_followup_title', messageKey: 'g_followup_today', rationale: 'fu:high' }
  if (ctx.combinedLevel === 'elevated')
    return { ...base, id: 'fu_week', titleKey: 'g_followup_title', messageKey: 'g_followup_week', rationale: 'fu:elevated' }
  return { ...base, id: 'fu_12m', titleKey: 'g_followup_title', messageKey: 'g_followup_12m', rationale: 'fu:low' }
}

/** Default provider used by the app (offline, deterministic). */
export const guidanceEngine: GuidanceProvider = new RuleBasedGuidance()

/** Convenience: top-N items for a compact UI. */
export function topGuidance(ctx: GuidanceContext, n = 5): GuidanceItem[] {
  return guidanceEngine.advise(ctx).slice(0, n)
}
