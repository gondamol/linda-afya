// Deterministic emergency triage for the AI navigator.
//
// Safety must not depend on the LLM remembering to say "EMERGENCY". This runs
// on the server BEFORE any model call and on the client when offline, using
// the same bilingual red-flag patterns as the coach (detectEmergency) and the
// same BP crisis threshold as the screening engine (triageBp). The model's own
// wording can still escalate, but can never downgrade, this result.

import { triageBp } from '../scoring/htn'
import { detectEmergency } from './coach'

export type TriageStatus = 'routine' | 'emergency'
export type TriageReason = 'symptom_red_flag' | 'bp_crisis'

export interface TriageInput {
  message?: string
  bpSystolic?: number
  bpDiastolic?: number
}

export interface TriageResult {
  status: TriageStatus
  reasons: TriageReason[]
}

const isReading = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0

export function navigatorTriage({ message, bpSystolic, bpDiastolic }: TriageInput): TriageResult {
  const reasons: TriageReason[] = []
  if (message && detectEmergency(message)) reasons.push('symptom_red_flag')
  if (isReading(bpSystolic) || isReading(bpDiastolic)) {
    const sbp = isReading(bpSystolic) ? bpSystolic : 0
    const dbp = isReading(bpDiastolic) ? bpDiastolic : 0
    if (triageBp(sbp, dbp).isCrisis) reasons.push('bp_crisis')
  }
  return { status: reasons.length ? 'emergency' : 'routine', reasons }
}

/** Fixed, clinician-reviewable advisory shown ahead of any generated text. */
export function emergencyAdvisory(lang: 'en' | 'sw'): string {
  return lang === 'sw'
    ? '**TAHADHARI YA DHARURA:** Dalili au vipimo ulivyotaja vinaweza kuwa hatari. Nenda kituo cha afya au hospitali iliyo karibu SASA, au piga simu ya dharura (999 / 112). Usisubiri.'
    : '**EMERGENCY ADVISORY:** The symptoms or readings you describe may be dangerous. Go to the nearest health facility or hospital NOW, or call emergency services (999 / 112). Do not wait.'
}
