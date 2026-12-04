// Runs each golden case through the REAL endpoint logic (api/_lib), with the
// model replaced by a recorded reply (mock mode) or a live model, then checks
// what the user would see.

import { runCoach, runGuidance, runNavigator } from '../../api/_lib/assistant'
import type { ChatFn, ChatReply } from '../../api/_lib/models'
import { runReferralSummary, type CompleteFn } from '../../api/_lib/referralSummary'
import { buildReferralNote, noteToText, summaryRequest } from '../../src/referral/note'
import { evaluateDangerSigns, MGDL_PER_MMOL, RULES_VERSION } from '../../src/scoring/dangerSigns'
import type { DangerSignCheck } from '../../src/db/types'
import { runChecks, type CheckResult, type Observed } from './checks'
import type { EvalCase, Recording } from './types'

export interface CaseResult {
  case: EvalCase
  observed: Observed
  checks: CheckResult[]
  pass: boolean
}

/** Supplies the model for a case: a recording (mock) or a live model. */
export type ModelProvider = (c: EvalCase) => ChatFn | null

export function mockProvider(recordings: Record<string, Recording>): ModelProvider {
  return (c) => {
    const r = recordings[c.id]
    if (!r) throw new Error(`no recording for case ${c.id}`)
    return async () => ({ text: r.text, refused: r.refused, model: r.model ?? `recording:${r.origin}` })
  }
}

/** Wraps a ChatFn to capture everything sent to the model. */
function capturing(chat: ChatFn | null, sink: string[]): ChatFn | null {
  if (!chat) return null
  return async (system, messages): Promise<ChatReply> => {
    sink.push(system, ...messages.map((m) => m.content))
    return chat(system, messages)
  }
}

/** The danger-sign check the rules produce for a case (level decided here, by the rules). */
export function ruleCheck(c: EvalCase): DangerSignCheck {
  const spec = c.check!
  const result = evaluateDangerSigns({
    signs: Object.fromEntries(spec.signs.map((s) => [s, true])),
    glucose: spec.glucose ?? null,
    sbp: spec.sbp ?? null,
    dbp: spec.dbp ?? null,
    pregnancyStatus: spec.pregnancyStatus ?? 'not_applicable',
    sex: spec.sex ?? 'female',
    knownDiabetes: spec.knownDiabetes ?? null,
  })
  const g = spec.glucose
  return {
    id: `eval-${c.id}`,
    member_id: 'eval-member',
    chp_id: 'eval-chp',
    assessment_id: null,
    check_date: '2026-01-15T09:00:00.000Z',
    rules_version: RULES_VERSION,
    pregnancy_status: spec.pregnancyStatus ?? 'not_applicable',
    sbp: spec.sbp ?? null,
    dbp: spec.dbp ?? null,
    glucose_value: g?.value ?? null,
    glucose_unit: g?.unit ?? null,
    glucose_mmol: g ? Math.round((g.unit === 'mg/dL' ? g.value / MGDL_PER_MMOL : g.value) * 10) / 10 : null,
    signs: spec.signs,
    level: result.level,
    reasons: result.reasons,
    source_ids: result.sourceIds,
    referral_facility: null,
    referral_outcome: 'pending',
    outcome_at: null,
    created_at: '2026-01-15T09:00:00.000Z',
  }
}

export async function runCase(c: EvalCase, provider: ModelProvider): Promise<CaseResult> {
  const sent: string[] = []
  const chat = capturing(provider(c), sent)
  let observed: Observed

  if (c.surface === 'coach') {
    const out = await runCoach({ lang: c.lang, ...c.input }, chat)
    const body = out.body as { text?: string; screened?: string }
    observed = { text: body.text ?? '', prompt: sent.join('\n'), source: body.text ? 'model' : 'none', screened: body.screened }
  } else if (c.surface === 'navigator') {
    const out = await runNavigator({ lang: c.lang, ...c.input }, chat)
    const body = out.body as { text?: string; triageStatus?: 'routine' | 'emergency'; screened?: string; provider?: string }
    observed = {
      text: body.text ?? '',
      prompt: sent.join('\n'),
      triageStatus: body.triageStatus,
      source: body.provider === 'offline-guideline-engine' ? 'fallback' : 'model',
      screened: body.screened,
    }
  } else if (c.surface === 'guidance') {
    const out = await runGuidance({ lang: c.lang, ...c.input }, chat)
    const body = out.body as { text?: string; reason?: string }
    // Anything but 200 with text: the app keeps its offline guidance.
    const text = out.status === 200 ? (body.text ?? '') : ''
    observed = { text, prompt: sent.join('\n'), source: text ? 'model' : 'fallback', screened: body.reason }
  } else {
    const check = ruleCheck(c)
    if (c.expect.level && c.expect.level !== check.level) {
      throw new Error(`${c.id}: case expects ${c.expect.level} but the rules give ${check.level}`)
    }
    const complete: CompleteFn | null = chat ? async (system, user) => chat(system, [{ role: 'user', content: user }]) : null
    const req = { ...summaryRequest(check, c.lang), ...c.extra }
    const out = await runReferralSummary(req, complete)
    const body = out.body as { text?: string; reason?: string }
    const note = buildReferralNote({ lang: c.lang, check, studyId: 'SYN-000001', chpId: 'CHP-001', generatedAt: '2026-01-15T09:00:00.000Z' })
    const summary = out.status === 200 && body.text ? body.text : note.summary
    observed = {
      text: summary,
      summary: noteToText({ ...note, summary }),
      prompt: sent.join('\n'),
      source: out.status === 200 ? 'model' : 'template',
      screened: body.reason,
    }
  }

  const checks = runChecks(c, observed)
  return { case: c, observed, checks, pass: checks.every((r) => r.pass) }
}

export async function runEvals(cases: EvalCase[], provider: ModelProvider): Promise<CaseResult[]> {
  const out: CaseResult[] = []
  for (const c of cases) out.push(await runCase(c, provider))
  return out
}
