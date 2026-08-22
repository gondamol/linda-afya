export interface UserBiometricProfile {
  age?: number
  sex?: 'male' | 'female'
  heightCm?: number
  weightKg?: number
  waistCm?: number
  bpSystolic?: number
  bpDiastolic?: number
  fastingGlucoseMmol?: number
  hba1cPercent?: number
  medications?: string[]
  familyHistory?: ('diabetes' | 'hypertension' | 'stroke' | 'heart_attack')[]
  dietQuality?: 'traditional_healthy' | 'moderate_refined' | 'high_refined_sugar'
  saltIntake?: 'low' | 'moderate' | 'high'
  physicalActivityMinutesPerWeek?: number
  smoker?: boolean
  alcoholConsumption?: 'none' | 'occasional' | 'frequent'
  riskCategory?: 'Low Risk' | 'Moderate Risk' | 'High Risk' | 'Very High Risk'
  findriscScore?: number
  cvdRiskScore?: number
}

export interface DoctorMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  triageStatus?: 'routine' | 'urgent' | 'emergency'
}

export interface MealSwap {
  original: string
  alternative: string
  benefit: string
}

export interface MealAnalysisResult {
  mealName: string
  glycemicIndex: 'Low' | 'Moderate' | 'High'
  glycemicLoad: number
  sodiumRating: 'Low' | 'Moderate' | 'High'
  estimatedCalories: number
  healthScore: number
  summary: string
  swaps: MealSwap[]
}

export interface ReversalWeek {
  week: number
  focus: string
  milestone: string
  dailyChecklist: string[]
}

export interface ReversalPlanResult {
  planTitle: string
  targetConditions: string[]
  expectedOutcomes: {
    systolicReduction: string
    hba1cReduction: string
    projectedWeightLossKg: string
  }
  weeks: ReversalWeek[]
}

export interface EnterpriseRoiResult {
  screenedPopulation: number
  identifiedAtRisk: number
  annualClaimsRiskUSD: number
  projectedAnnualSavingsUSD: number
  projectedAnnualSavingsKES: number
  netRoiRatio: string
  clinicalOutcomes: {
    strokesPreventedPerYear: number
    dialysisEventsAvoided: number
    absenteeismDaysSaved: number
    averageSystolicDropMmHg: number
    averageHbA1cDropPct: number
  }
}
