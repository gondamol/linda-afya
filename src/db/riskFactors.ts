// Comprehensive risk-factor capture (WHO STEPwise-aligned, extended with the
// social, economic, and mobility determinants that drive the NCD transition in
// LMICs). Captured per assessment as a snapshot, so repeat visits build a
// longitudinal record of how a person's exposures change over time.
//
// All fields are OPTIONAL — the CHP can capture as much or as little as the
// visit allows. Stored as a JSON blob on the assessment (Postgres jsonb).

export type Freq = 'none' | 'sometimes' | 'daily'
export type Rarity = 'rarely' | 'weekly' | 'daily'
export type AlcoholUse = 'none' | 'occasional' | 'weekly' | 'daily'
export type TobaccoType = 'none' | 'cigarettes' | 'smokeless' | 'other'
export type Education = 'none' | 'primary' | 'secondary' | 'tertiary'
export type IncomeBand = 'low' | 'middle' | 'high'
export type Insurance = 'none' | 'sha' | 'private' | 'other'
export type FoodSecurity = 'secure' | 'sometimes' | 'insecure'
export type Settlement = 'rural' | 'periurban' | 'urban'

export interface RiskFactors {
  // --- Behavioural / diet ---
  fruitVegDaily?: boolean // eats fruit/vegetables every day
  sugaryDrinks?: Freq
  addedSalt?: boolean // routinely adds salt / eats salty processed food
  friedProcessed?: Rarity
  // --- Physical activity ---
  meetsActivity?: boolean // ≥150 min/week moderate activity (WHO)
  sedentaryHours?: number // hours sitting per day
  // --- Substances ---
  alcohol?: AlcoholUse
  tobaccoType?: TobaccoType // complements the smoking flag used by the CVD chart
  // --- Social & economic determinants ---
  education?: Education
  occupation?: string
  incomeBand?: IncomeBand
  insurance?: Insurance // SHA/SHIF, private, none — financial protection
  foodSecurity?: FoodSecurity
  // --- Residence & mobility (life-course exposure) ---
  residenceType?: Settlement
  yearsAtResidence?: number
  bornResidenceType?: Settlement
  migratedRuralToUrban?: boolean // rural→urban transition (urbanisation of risk)
}

/** True if any field has been filled — used to decide whether to persist/export. */
export function hasAnyRiskFactor(rf?: RiskFactors): boolean {
  if (!rf) return false
  return Object.values(rf).some((v) => v !== undefined && v !== '' && v !== null)
}

/**
 * Prepare risk factors for persistence: returns undefined if nothing was
 * captured, and derives the rural→urban migration flag (a key life-course
 * exposure in the NCD transition) from the residence fields.
 */
export function normaliseRiskFactors(rf?: RiskFactors): RiskFactors | undefined {
  if (!hasAnyRiskFactor(rf)) return undefined
  const out: RiskFactors = { ...rf }
  if (out.bornResidenceType === 'rural' && out.residenceType === 'urban') {
    out.migratedRuralToUrban = true
  }
  return out
}
