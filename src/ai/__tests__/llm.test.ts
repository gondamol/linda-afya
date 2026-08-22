import { afterEach, describe, expect, it, vi } from 'vitest'
import { enrichGuidance } from '../llm'
import type { BuildPayloadInput } from '../payload'

const input: BuildPayloadInput = {
  lang: 'sw',
  ageYears: 50,
  sex: 'female',
  bmi: 24,
  waistCm: 78,
  sbp: 120,
  dbp: 78,
  isSmoker: false,
  hasDiabetes: false,
  onAntihypertensives: false,
  findriscScore: 3,
  findriscBand: 'low',
  cvdColour: 'green',
  cvdRange: '< 10%',
  htnCategory: 'normal',
  combinedLevel: 'low',
  riskFactors: {},
  offlineGuidance: [],
}

function setOnline(value: boolean) {
  Object.defineProperty(navigator, 'onLine', { value, configurable: true })
}

afterEach(() => {
  setOnline(true)
  vi.restoreAllMocks()
})

describe('enrichGuidance — graceful fallback', () => {
  it('does not call the network when offline', async () => {
    setOnline(false)
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const r = await enrichGuidance(input)
    expect(r).toEqual({ ok: false, reason: 'offline' })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('reports not_configured on HTTP 503', async () => {
    setOnline(true)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'llm_not_configured' }), { status: 503 }),
    )
    expect(await enrichGuidance(input)).toEqual({ ok: false, reason: 'not_configured' })
  })

  it('returns the text on success', async () => {
    setOnline(true)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ text: 'Punguza chumvi.' }), { status: 200 }),
    )
    expect(await enrichGuidance(input)).toEqual({ ok: true, text: 'Punguza chumvi.' })
  })

  it('treats a refusal as unavailable', async () => {
    setOnline(true)
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ refused: true, text: '' }), { status: 200 }),
    )
    expect(await enrichGuidance(input)).toEqual({ ok: false, reason: 'refused' })
  })

  it('sends a de-identified body (no identifiers on the wire)', async () => {
    setOnline(true)
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ text: 'ok' }), { status: 200 }),
    )
    await enrichGuidance(input)
    const body = (spy.mock.calls[0][1] as RequestInit).body as string
    expect(body).not.toMatch(/name|phone|study_id|gps_lat|dob/)
    expect(JSON.parse(body).profile.findriscScore).toBe(3)
  })
})
