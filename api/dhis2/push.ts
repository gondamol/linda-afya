// Vercel serverless function — DHIS2 / KHIS aggregate push.
//
// Receives DE-IDENTIFIED per-ward counts from an authenticated supervisor/CHP,
// maps them to DHIS2 dataElement/orgUnit UIDs (server-held config), and forwards
// them to a DHIS2 instance's dataValueSets API. ONLY aggregate counts ever flow
// — no study_id, no per-person row, no PII. Config-gated: returns 503 when DHIS2
// is unconfigured, so the app degrades gracefully (like the LLM/push/SMS routes).
//
// Required server env (Vercel project settings — never VITE_ prefixed):
//   DHIS2_BASE_URL    e.g. https://khis.health.go.ke  (no trailing /api)
//   DHIS2_PAT         a DHIS2 Personal Access Token  (preferred), OR
//   DHIS2_USERNAME + DHIS2_PASSWORD                   (HTTP Basic fallback)
//   DHIS2_MAPPING     JSON: { "orgUnits": { "<ward_id>": "<orgUnitUID>" },
//                             "dataElements": { "screened":"<UID>", ... },
//                             "categoryOptionCombo": "<UID optional>" }
//   SUPABASE_URL (or VITE_SUPABASE_URL) + SUPABASE_ANON_KEY (or VITE_…) for caller auth.

import { createClient } from '@supabase/supabase-js'
import type { VercelRequest, VercelResponse } from '@vercel/node'

type Metric =
  | 'screened'
  | 'high_risk'
  | 'referred'
  | 'linked'
  | 'treated'
  | 'controlled'
  | 'danger_urgent'
  | 'danger_24h'
  | 'danger_reached_care'
const METRICS: Metric[] = [
  'screened',
  'high_risk',
  'referred',
  'linked',
  'treated',
  'controlled',
  'danger_urgent',
  'danger_24h',
  'danger_reached_care',
]

interface Mapping {
  orgUnits: Record<string, string>
  dataElements: Partial<Record<Metric, string>>
  categoryOptionCombo?: string
}

interface WardCount {
  ward_id: string
  screened: number
  high_risk: number
  referred: number
  linked: number
  treated: number
  controlled: number
  // Optional: older clients do not send these.
  danger_urgent?: number
  danger_24h?: number
  danger_reached_care?: number
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }

  const baseUrl = process.env.DHIS2_BASE_URL
  const pat = process.env.DHIS2_PAT
  const user = process.env.DHIS2_USERNAME
  const pass = process.env.DHIS2_PASSWORD
  const mappingRaw = process.env.DHIS2_MAPPING
  const hasAuth = pat || (user && pass)
  if (!baseUrl || !hasAuth || !mappingRaw) {
    res.status(503).json({ error: 'dhis2_not_configured' })
    return
  }

  let mapping: Mapping
  try {
    mapping = JSON.parse(mappingRaw)
  } catch {
    res.status(500).json({ error: 'dhis2_mapping_invalid' })
    return
  }

  // Caller must be an authenticated Supabase user (a CHP/supervisor).
  const sbUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!sbUrl || !anonKey || !token) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }
  const sb = createClient(sbUrl, anonKey, { auth: { persistSession: false } })
  const { data: userData, error: authErr } = await sb.auth.getUser(token)
  if (authErr || !userData?.user) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }

  const body = (req.body ?? {}) as { period?: unknown; wards?: unknown }
  const period = typeof body.period === 'string' && /^\d{6}$/.test(body.period) ? body.period : null
  const wards = Array.isArray(body.wards) ? (body.wards as WardCount[]) : null
  if (!period || !wards) {
    res.status(400).json({ error: 'invalid_request' })
    return
  }

  // Map de-identified counts → DHIS2 dataValues. Skip any ward/metric not mapped.
  const dataValues: Record<string, string>[] = []
  for (const w of wards) {
    const orgUnit = mapping.orgUnits[w.ward_id]
    if (!orgUnit) continue
    for (const metric of METRICS) {
      const dataElement = mapping.dataElements[metric]
      const value = w[metric]
      if (!dataElement || typeof value !== 'number') continue
      dataValues.push({
        dataElement,
        orgUnit,
        period,
        value: String(value),
        ...(mapping.categoryOptionCombo ? { categoryOptionCombo: mapping.categoryOptionCombo } : {}),
      })
    }
  }
  if (dataValues.length === 0) {
    res.status(422).json({ error: 'no_mapped_values' })
    return
  }

  const authHeader = pat
    ? `ApiToken ${pat}`
    : `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`

  try {
    const dhisResp = await fetch(`${baseUrl.replace(/\/$/, '')}/api/dataValueSets`, {
      method: 'POST',
      headers: { Authorization: authHeader, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ dataValues }),
    })
    const summary = await dhisResp.json().catch(() => ({}))
    res.status(dhisResp.ok ? 200 : 502).json({ ok: dhisResp.ok, pushed: dataValues.length, summary })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown_error'
    res.status(502).json({ error: 'dhis2_error', message: msg })
  }
}
