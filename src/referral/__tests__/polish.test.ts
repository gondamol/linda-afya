import { describe, expect, it, vi } from 'vitest'
import type { DangerSignCheck } from '../../db/types'
import { FORBIDDEN_KEYS } from '../../ai/payload'
import { buildReferralNote, summaryRequest, withIdentity } from '../note'
import { polishSummary } from '../polish'
import { checkReferralSummary, sanitizeSummaryRequest } from '../summaryGuard'
import { runReferralSummary, summaryPrompt } from '../../../api/_lib/referralSummary'

const check: DangerSignCheck = {
  id: 'chk-0001',
  member_id: 'mem-0001',
  chp_id: 'chp-local-1',
  assessment_id: null,
  check_date: '2026-11-20T09:15:00.000Z',
  rules_version: 'danger-signs-2026.12',
  pregnancy_status: 'not_pregnant',
  sbp: 150,
  dbp: 95,
  glucose_value: 2.8,
  glucose_unit: 'mmol/L',
  glucose_mmol: 2.8,
  signs: ['sweating'],
  level: 'URGENT_REFERRAL',
  reasons: ['hypo_symptoms', 'hypo_reading'],
  source_ids: ['KE-DM-2018'],
  referral_facility: 'Facility (synthetic)',
  referral_outcome: 'pending',
  outcome_at: null,
  created_at: '2026-11-20T09:16:00.000Z',
}
const req = summaryRequest(check, 'en')
const req24 = summaryRequest({ ...check, level: 'REFER_24H', reasons: ['hyper_reading'] }, 'en')

describe('checkReferralSummary', () => {
  it('accepts a faithful rewording', () => {
    expect(
      checkReferralSummary('Signs of low blood sugar and a low reading of 2.8. Take the person to the health facility now.', req),
    ).toEqual({ ok: true })
    expect(
      checkReferralSummary('Dalili za sukari kushuka na kipimo cha 2.8. Mpeleke mtu huyu kituo cha afya sasa hivi.', summaryRequest(check, 'sw')),
    ).toEqual({ ok: true })
  })

  it.each([
    ['', 'empty'],
    ['x'.repeat(700), 'too_long'],
    ['Give 15 g of glucose now and refer urgently.', 'medicine'],
    ['Low blood sugar. This is not urgent, so refer to the facility now.', 'softens'],
    ['Low blood sugar. Take the person to the health facility within 24 hours.', 'later_time'],
    ['Low blood sugar. The person should see a health worker at the facility soon.', 'not_urgent'],
    ['Low blood sugar of 2.1 and blood pressure of 150/95. Refer now.', 'invented_number'],
    ['Mpeleke mtu huyu kituo cha afya sasa hivi kwa sababu ya sukari kushuka na jasho.', 'language'],
  ])('rejects %j (%s)', (text, reason) => {
    expect(checkReferralSummary(text, req)).toEqual({ ok: false, reason })
  })

  it('allows a 24 h referral to be made more urgent but not later', () => {
    expect(checkReferralSummary('Very high blood sugar. Go to the health facility now.', req24).ok).toBe(true)
    expect(checkReferralSummary('Very high blood sugar. Go to the health facility within 24 hours.', req24).ok).toBe(true)
    expect(checkReferralSummary('Very high blood sugar. Go to the facility next week.', req24)).toEqual({
      ok: false,
      reason: 'later_time',
    })
  })
})

describe('sanitizeSummaryRequest', () => {
  it('drops identifiers and unknown codes', () => {
    const dirty = {
      ...req,
      name: 'Synthetic Person',
      phone: '0700000000',
      study_id: 'LA-SYN-1',
      dob: '1970-01-01',
      gps_lat: -1.2,
      notes: 'free text',
      reasons: ['hypo_symptoms', 'made_up'],
      signs: ['sweating', '<script>'],
    }
    const clean = sanitizeSummaryRequest(dirty)!
    expect(Object.keys(clean).sort()).toEqual(Object.keys(req).sort())
    for (const k of [...FORBIDDEN_KEYS, 'notes']) expect(clean).not.toHaveProperty(k)
    expect(clean.reasons).toEqual(['hypo_symptoms'])
    expect(clean.signs).toEqual(['sweating'])
  })

  it.each([null, [], 'x', { level: 'SOMETIMES', template: 't' }, { level: 'REFER_24H' }])('rejects %j', (v) => {
    expect(sanitizeSummaryRequest(v)).toBeNull()
  })
})

describe('runReferralSummary (server core)', () => {
  it('returns 503 with no model configured (no-key mode)', async () => {
    expect(await runReferralSummary(req, null)).toEqual({ status: 503, body: { error: 'llm_not_configured' } })
  })

  it('sends only de-identified data to the model', async () => {
    const complete = vi.fn().mockResolvedValue({ text: 'Low blood sugar. Refer to the facility now.' })
    await runReferralSummary({ ...req, name: 'Synthetic Person', phone: '0700000000', study_id: 'LA-SYN-1' }, complete)
    const [, user] = complete.mock.calls[0]
    expect(user).toBe(summaryPrompt(req))
    for (const s of ['Synthetic Person', '0700000000', 'LA-SYN-1', 'chk-0001', 'mem-0001', 'chp-local-1', '2026-11-20']) {
      expect(user).not.toContain(s)
    }
  })

  it('returns checked text', async () => {
    const out = await runReferralSummary(req, async () => ({ text: ' Low blood sugar. Refer to the facility now. ' }))
    expect(out).toEqual({ status: 200, body: { text: 'Low blood sugar. Refer to the facility now.', source: 'llm' } })
  })

  it('rejects a model downgrade', async () => {
    const out = await runReferralSummary(req, async () => ({ text: 'Mild symptoms. Visit the clinic within 24 hours.' }))
    expect(out).toEqual({ status: 422, body: { error: 'guard_failed', reason: 'later_time' } })
  })

  it('handles refusal, model errors and bad input', async () => {
    expect((await runReferralSummary(req, async () => ({ text: '', refused: true }))).status).toBe(422)
    expect((await runReferralSummary(req, async () => Promise.reject(new Error('boom')))).status).toBe(502)
    expect((await runReferralSummary({ nope: 1 }, async () => ({ text: '' }))).status).toBe(400)
  })
})

describe('polishSummary (client)', () => {
  const note = buildReferralNote({ lang: 'en', check, studyId: 'LA-SYN-1', chpId: 'CHP-1', generatedAt: check.created_at })
  const respond = (status: number, body: unknown) =>
    vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }))

  it('uses checked model text', async () => {
    const fetcher = respond(200, { text: 'Low blood sugar. Refer to the facility now.' })
    const out = await polishSummary(note, check, fetcher)
    expect(out.outcome).toBe('llm')
    expect(out.note.summarySource).toBe('llm')
    expect(out.note.level).toBe('URGENT_REFERRAL')
    const sent = JSON.parse(fetcher.mock.calls[0][1].body as string)
    expect(sent).toEqual(req)
  })

  it('keeps the template when the server returns a downgrade anyway', async () => {
    const out = await polishSummary(note, check, respond(200, { text: 'Not urgent. Rest at home.' }))
    expect(out.outcome).toBe('rejected')
    expect(out.note).toBe(note)
  })

  it.each([
    [503, 'not_configured'],
    [422, 'rejected'],
    [500, 'error'],
  ] as const)('keeps the template on HTTP %d', async (status, outcome) => {
    const out = await polishSummary(note, check, respond(status, {}))
    expect(out).toEqual({ note, outcome })
  })

  it('keeps the template when the network fails', async () => {
    const out = await polishSummary(note, check, vi.fn().mockRejectedValue(new Error('offline')))
    expect(out.outcome).toBe('error')
    expect(out.note.summarySource).toBe('template')
  })

  it('refuses to run after identity is added', async () => {
    const printed = withIdentity(note, { name: 'Synthetic Person', phone: null })
    await expect(polishSummary(printed, check, respond(200, {}))).rejects.toThrow(/before withIdentity/)
  })
})

describe('production routing', () => {
  it('api/guidance hands ?task=referral-summary to the referral handler (503 with no key)', async () => {
    const { default: guidance } = await import('../../../api/guidance')
    const prev = process.env.ANTHROPIC_API_KEY
    delete process.env.ANTHROPIC_API_KEY
    const res = { statusCode: 0, body: undefined as unknown, setHeader() { return this }, status(c: number) { this.statusCode = c; return this }, json(b: unknown) { this.body = b; return this } }
    await guidance({ method: 'POST', query: { task: 'referral-summary' }, body: req } as never, res as never)
    expect(res.statusCode).toBe(503)
    expect(res.body).toEqual({ error: 'llm_not_configured' })
    if (prev !== undefined) process.env.ANTHROPIC_API_KEY = prev
  })

  it('vercel.json rewrites the public route before the generic /api rule', async () => {
    const { readFileSync } = await import('node:fs')
    const cfg = JSON.parse(readFileSync('vercel.json', 'utf8')) as { rewrites: { source: string; destination: string }[] }
    expect(cfg.rewrites[0]).toEqual({ source: '/api/referral-summary', destination: '/api/guidance?task=referral-summary' })
  })

  it('stays within the Vercel Hobby limit of 12 functions', async () => {
    const { readdirSync, statSync } = await import('node:fs')
    const { join } = await import('node:path')
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const p = join(dir, f)
        if (statSync(p).isDirectory()) return f.startsWith('_') ? [] : walk(p)
        return /\.(ts|js)$/.test(f) && !f.startsWith('_') ? [p] : []
      })
    expect(walk('api').length).toBeLessThanOrEqual(12)
  })
})
