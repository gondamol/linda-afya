// Public, de-identified community insights for the /insights dashboard.
//
// Uses the Supabase SERVICE ROLE server-side to aggregate ALL members/assessments
// across CHPs (bypassing per-CHP RLS), then returns ONLY aggregate counts:
//   - per-ward rows, but ONLY for wards with screened >= MIN_CELL (small-cell
//     suppression happens HERE, server-side, so small cells never reach the client)
//   - grand totals computed over ALL wards (so headline/cascade figures stay
//     accurate even though small wards are omitted from the per-ward list)
// No study_id, no per-person row, no PII ever leaves. Config-gated: 503 when
// Supabase is unconfigured, so the client falls back to the labelled demo data.
//
// Reuses the same tested aggregation logic the app uses (cascadeCounts, etc.).

import { createClient } from '@supabase/supabase-js'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { cascadeCounts } from '../src/db/careCascade.js'
import { isInRemission, latestAssessment } from '../src/db/longitudinal.js'
import type { Assessment, DangerSignCheck } from '../src/db/types.js'
import { SMALL_CELL_MIN } from '../src/indicators/definitions.js'

// Same threshold as the analytics pipeline (src/indicators/definitions.json).
const MIN_CELL = SMALL_CELL_MIN

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    res.status(503).json({ error: 'insights_not_configured' })
    return
  }

  const db = createClient(url, serviceKey, { auth: { persistSession: false } })
  const [membersRes, wardsRes, assessRes, chpRes, dangerRes] = await Promise.all([
    db.from('community_members').select('id, ward_id'),
    db.from('wards').select('id, name, sub_county'),
    db
      .from('assessments')
      .select('member_id, combined_risk_level, sbp, dbp, outcomes, referral_made, assessment_date'),
    db.from('users').select('id', { count: 'exact', head: true }).eq('role', 'chp'),
    // Danger-sign referrals feed the referred/linked stages. Optional: an
    // older database without the table just contributes nothing.
    db.from('danger_sign_checks').select('member_id, level, referral_outcome'),
  ])
  if (membersRes.error || assessRes.error) {
    res.status(502).json({ error: 'query_failed' })
    return
  }

  const wardMeta = new Map(
    (wardsRes.data ?? []).map((w) => [w.id as string, { name: w.name as string, subCounty: w.sub_county as string }]),
  )
  const wardOf = new Map((membersRes.data ?? []).map((m) => [m.id as string, (m.ward_id as string) ?? '']))

  // Group assessment histories by member, then by ward.
  const byMember = new Map<string, Assessment[]>()
  for (const a of (assessRes.data ?? []) as unknown as Assessment[]) {
    const arr = byMember.get(a.member_id) ?? []
    arr.push(a)
    byMember.set(a.member_id, arr)
  }
  const dangerByMember = new Map<string, DangerSignCheck[]>()
  for (const d of (dangerRes.error ? [] : (dangerRes.data ?? [])) as unknown as DangerSignCheck[]) {
    const arr = dangerByMember.get(d.member_id) ?? []
    arr.push(d)
    dangerByMember.set(d.member_id, arr)
    if (!byMember.has(d.member_id)) byMember.set(d.member_id, [])
  }
  const histByWard = new Map<string, Assessment[][]>()
  const dangerByWard = new Map<string, DangerSignCheck[][]>()
  for (const [memberId, history] of byMember) {
    const ward = wardOf.get(memberId) ?? ''
    const arr = histByWard.get(ward) ?? []
    arr.push(history)
    histByWard.set(ward, arr)
    const darr = dangerByWard.get(ward) ?? []
    darr.push(dangerByMember.get(memberId) ?? [])
    dangerByWard.set(ward, darr)
  }

  const rows: Record<string, string | number>[] = []
  const totals = { screened: 0, elevated: 0, high: 0, referred: 0, linked: 0, treated: 0, controlled: 0, remission: 0 }
  for (const [ward, histories] of histByWard) {
    const c = cascadeCounts(histories, dangerByWard.get(ward) ?? [])
    const high = histories.filter((h) => latestAssessment(h)?.combined_risk_level === 'high').length
    const elevated = histories.filter((h) => latestAssessment(h)?.combined_risk_level === 'elevated').length
    const remission = histories.filter((h) => isInRemission(h)).length
    const meta = wardMeta.get(ward)
    rows.push({
      ward: meta?.name ?? '—',
      subCounty: meta?.subCounty ?? '',
      screened: c.screened,
      elevated,
      high,
      referred: c.referred,
      linked: c.linked,
      treated: c.treated,
      controlled: c.controlled,
      remission,
    })
    totals.screened += c.screened
    totals.elevated += elevated
    totals.high += high
    totals.referred += c.referred
    totals.linked += c.linked
    totals.treated += c.treated
    totals.controlled += c.controlled
    totals.remission += remission
  }

  // SMALL-CELL SUPPRESSION: only wards with screened >= MIN_CELL are returned.
  const wards = rows
    .filter((r) => (r.screened as number) >= MIN_CELL)
    .sort((a, b) => (b.screened as number) - (a.screened as number))

  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
  res.status(200).json({
    wards,
    totals,
    wardsSeen: rows.length,
    chps: chpRes.count ?? 0,
    generated_at: new Date().toISOString(),
  })
}
