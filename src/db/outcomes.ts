// Longitudinal clinical outcomes captured per visit (optional snapshot, like
// risk factors). These are what let the platform track PROGRESSION (screening
// risk → confirmed diagnosis → complications) and REMISSION over time, beyond
// the cross-sectional risk score. All fields optional; the CHP records what is
// known (often from a clinician's letter the household holds). Stored as jsonb.

export type Adherence = 'good' | 'poor'

/** WHO STEPS complication set — the major NCD end-organ damage to watch. */
export interface Complications {
  renal?: boolean
  eye?: boolean
  foot?: boolean
  cardiac?: boolean
  stroke?: boolean
}

export interface Outcomes {
  // --- Confirmed diagnoses (clinician-confirmed, distinct from the risk score) ---
  confirmedDiabetes?: boolean
  confirmedHypertension?: boolean
  // --- Linkage to care (did the referral lead to facility contact?) ---
  referralCompleted?: boolean
  // --- Medication & adherence ---
  onDiabetesMeds?: boolean
  onBpMeds?: boolean
  adherence?: Adherence
  // --- Control (BP control is DERIVED from measured BP, not stored here; this
  //     is the clinician-reported diabetes-control flag, since glucose/HbA1c is
  //     not captured at the community level) ---
  diabetesControlled?: boolean
  // --- Complications ---
  complications?: Complications
  // --- Remission (explicit clinician/CHP flag — the dashboards count only this) ---
  diabetesRemission?: boolean
  htnRemission?: boolean
}

export const COMPLICATION_KEYS = ['renal', 'eye', 'foot', 'cardiac', 'stroke'] as const

/** True if any complication is flagged. */
export function hasAnyComplication(c?: Complications): boolean {
  if (!c) return false
  return COMPLICATION_KEYS.some((k) => c[k])
}

/** True if any outcome field has been filled. */
export function hasAnyOutcome(o?: Outcomes): boolean {
  if (!o) return false
  return (
    o.confirmedDiabetes != null ||
    o.confirmedHypertension != null ||
    o.referralCompleted != null ||
    o.onDiabetesMeds != null ||
    o.onBpMeds != null ||
    o.adherence != null ||
    o.diabetesControlled != null ||
    o.diabetesRemission != null ||
    o.htnRemission != null ||
    hasAnyComplication(o.complications)
  )
}

/** True if the person is recorded as in remission for either condition. */
export function isRemissionFlagged(o?: Outcomes): boolean {
  return !!(o && (o.diabetesRemission || o.htnRemission))
}

/**
 * Prepare outcomes for persistence: drops an all-false/empty complications
 * object and returns undefined when nothing meaningful was captured (so the
 * assessment column stays clean and exports/dashboards can rely on presence).
 */
export function normaliseOutcomes(o?: Outcomes): Outcomes | undefined {
  if (!hasAnyOutcome(o)) return undefined
  const out: Outcomes = { ...o }
  if (out.complications && !hasAnyComplication(out.complications)) {
    delete out.complications
  }
  return out
}
