import { buildTrajectory, riskTrend } from '../db/longitudinal'
import type { Assessment } from '../db/types'
import { useI18n } from '../i18n/I18nContext'
import type { StringKey } from '../i18n/strings'
import type { CombinedRiskLevel } from '../scoring/types'
import { Ico } from './Ico'

const LEVEL_DOT: Record<CombinedRiskLevel, string> = {
  low: 'bg-risk-low',
  elevated: 'bg-risk-high',
  high: 'bg-risk-urgent',
}
const TREND_LABEL = {
  improved: 'trend_improved',
  worsened: 'trend_worsened',
  stable: 'trend_stable',
  single: 'trend_stable',
} as const satisfies Record<string, StringKey>
const TREND_STYLE = {
  improved: 'bg-risk-low text-risk-on-low',
  worsened: 'bg-risk-urgent text-risk-on-urgent',
  stable: 'bg-raised text-ink',
  single: 'bg-raised text-ink',
} as const

/** A tiny dependency-free sparkline over a numeric series. */
function Sparkline({ values }: { values: (number | null)[] }) {
  const pts = values.filter((v): v is number => v != null && Number.isFinite(v))
  if (pts.length < 2) return null
  const w = 72
  const h = 22
  const min = Math.min(...pts)
  const max = Math.max(...pts)
  const range = max - min || 1
  const step = w / (pts.length - 1)
  const d = pts
    .map((v, i) => `${(i * step).toFixed(1)},${(h - ((v - min) / range) * h).toFixed(1)}`)
    .join(' ')
  return (
    <svg width={w} height={h} className="text-primary-ink" aria-hidden>
      <polyline points={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

function MetricRow({
  label,
  values,
  format = (v) => String(Math.round(v)),
}: {
  label: string
  values: (number | null)[]
  format?: (v: number) => string
}) {
  const nums = values.filter((v): v is number => v != null && Number.isFinite(v))
  if (nums.length === 0) return null
  const latest = nums[nums.length - 1]
  const prev = nums.length >= 2 ? nums[nums.length - 2] : null
  const delta = prev != null ? latest - prev : null
  const arrow = delta == null || delta === 0 ? '' : delta > 0 ? '▲' : '▼'
  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <span className="text-sm text-muted">{label}</span>
      <span className="flex items-center gap-2">
        <Sparkline values={values} />
        <span className="w-16 text-right text-sm font-semibold">
          {format(latest)}
          {arrow ? (
            <span className={delta! > 0 ? 'text-risk-urgent-ink' : 'text-risk-low-ink'}> {arrow}</span>
          ) : null}
        </span>
      </span>
    </div>
  )
}

/** Per-person longitudinal trajectory: risk-level timeline + metric trends.
 *  Renders nothing for a single visit (no trajectory to show yet). */
export function Trajectory({ assessments }: { assessments: Assessment[] }) {
  const { t } = useI18n()
  if (assessments.length < 2) return null
  const traj = buildTrajectory(assessments)
  const trend = riskTrend(assessments)

  return (
    <section className="card mb-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold"><Ico e="📈" /> {t('trends_title')}</h3>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${TREND_STYLE[trend]}`}>
          {t(TREND_LABEL[trend])}
        </span>
      </div>

      <p className="mb-1 text-sm text-muted">{t('risk_timeline')}</p>
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {traj.map((p, i) => (
          <span
            key={i}
            title={p.date.slice(0, 10)}
            className={`h-3.5 w-3.5 rounded-full ${LEVEL_DOT[p.level]}`}
          />
        ))}
      </div>

      <MetricRow label={t('trend_findrisc')} values={traj.map((p) => p.findrisc)} />
      <MetricRow label={t('trend_bmi')} values={traj.map((p) => p.bmi)} format={(v) => v.toFixed(1)} />
      <MetricRow label={t('trend_sbp')} values={traj.map((p) => p.sbp)} />
      <MetricRow label={t('trend_waist')} values={traj.map((p) => p.waist)} />
    </section>
  )
}
