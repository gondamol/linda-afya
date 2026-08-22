// Client fetch for the public insights feed. Returns null (→ demo fallback) when
// offline, unconfigured (503), errored, or empty (no real cohort yet). The
// server (api/insights.ts) has already suppressed small cells and computed
// grand totals over all wards.

import type { DemoWard, WardTotals } from './demoData'

export interface LiveInsights {
  wards: DemoWard[]
  totals: WardTotals
  chps: number
  wardsSeen: number
  generatedAt: string
}

export async function fetchLiveInsights(): Promise<LiveInsights | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null
  let resp: Response
  try {
    resp = await fetch('/api/insights')
  } catch {
    return null
  }
  if (!resp.ok) return null
  const data = (await resp.json().catch(() => null)) as
    | { wards?: DemoWard[]; totals?: WardTotals; chps?: number; wardsSeen?: number; generated_at?: string }
    | null
  // Fall back to demo when there is no real cohort to show yet.
  if (!data || !data.totals || data.totals.screened <= 0) return null
  return {
    wards: data.wards ?? [],
    totals: data.totals,
    chps: data.chps ?? 0,
    wardsSeen: data.wardsSeen ?? data.wards?.length ?? 0,
    generatedAt: data.generated_at ?? '',
  }
}
