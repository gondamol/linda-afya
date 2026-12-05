import { useEffect, useState } from 'react'
import { SiteShell } from '../../components/SiteShell'
import { SiteIcon } from '../../components/SiteIcons'
import { useI18n } from '../../i18n/I18nContext'
import { aggregate, demoAggregate } from '../../insights/demoData'
import { fetchLiveInsights, type LiveInsights } from '../../insights/liveData'
import type { StringKey } from '../../i18n/strings'
import { Ico } from '../../components/Ico'

const pct = (x: number) => `${Math.round(x * 100)}%`

/** Public, de-identified community insights (/insights). Prefers the real
 *  service-role aggregate feed (small cells suppressed server-side); falls back
 *  to clearly-labelled demo data when no real cohort exists yet. */
export function Insights() {
  const { t } = useI18n()
  const [live, setLive] = useState<LiveInsights | null>(null)

  useEffect(() => {
    let alive = true
    void fetchLiveInsights().then((l) => {
      if (alive) setLive(l)
    })
    return () => {
      alive = false
    }
  }, [])

  const a = live ? aggregate(live.wards, live.chps, live.totals, live.wardsSeen) : demoAggregate()
  const isDemo = !live
  const bandTotal = a.bands.low + a.bands.elevated + a.bands.high || 1

  const cascadeRows: { key: StringKey; value: number; tone: string }[] = [
    { key: 'cascade_screened', value: a.cascade.screened, tone: 'bg-primary' },
    { key: 'cascade_referred', value: a.cascade.referred, tone: 'bg-primary' },
    { key: 'cascade_linked', value: a.cascade.linked, tone: 'bg-primary' },
    { key: 'cascade_treated', value: a.cascade.treated, tone: 'bg-primary' },
    { key: 'cascade_controlled', value: a.cascade.controlled, tone: 'bg-risk-low' },
  ]

  return (
    <SiteShell>
      {/* Header */}
      <header className="rounded-3xl border border-line bg-surface p-7 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-ink">
          <SiteIcon name="insights" className="h-3.5 w-3.5" />
          {t('site_nav_insights')}
        </span>
        <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {t('insights_title')}
        </h1>
        <p className="mt-2 max-w-2xl text-pretty text-muted">{t('insights_subtitle')}</p>
        {isDemo ? (
          <p className="mt-4 rounded-xl bg-accent-soft p-3 text-xs text-warn-ink"><Ico e="⚠" /> {t('insights_demo_banner')}</p>
        ) : (
          <p className="mt-4 rounded-xl bg-primary-soft p-3 text-xs font-semibold text-primary-ink">● {t('insights_live_note')}</p>
        )}
      </header>

      {/* Headline tiles */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Tile value={a.screened.toLocaleString()} label={t('insights_screened')} />
        <Tile value={a.chps} label={t('active_chps')} />
        <Tile value={a.wards} label={t('insights_wards')} />
        <Tile value={a.remission} label={t('insights_remission')} tone="text-risk-low-ink" />
        <Tile value={pct(a.elevatedPct)} label={t('insights_elevated_pct')} tone="text-risk-moderate-ink" />
        <Tile value={pct(a.highPct)} label={t('insights_high_pct')} tone="text-risk-high-ink" />
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {/* Risk distribution */}
        <section>
          <h2 className="mb-3 text-xl font-extrabold text-ink">{t('insights_risk_dist')}</h2>
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
            <div className="flex h-6 w-full overflow-hidden rounded-full">
              <span className="bg-risk-low" style={{ width: pct(a.bands.low / bandTotal) }} />
              <span className="bg-risk-moderate" style={{ width: pct(a.bands.elevated / bandTotal) }} />
              <span className="bg-risk-high" style={{ width: pct(a.bands.high / bandTotal) }} />
            </div>
            <div className="mt-3 flex justify-between text-xs text-muted">
              {(
                [
                  ['bg-risk-low', 'combined_low'],
                  ['bg-risk-moderate', 'combined_elevated'],
                  ['bg-risk-high', 'combined_high'],
                ] as const
              ).map(([swatch, key]) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${swatch}`} aria-hidden="true" />
                  {t(key)}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Care cascade funnel */}
        <section>
          <h2 className="mb-3 text-xl font-extrabold text-ink">{t('insights_cascade_title')}</h2>
          <div className="space-y-2.5 rounded-2xl border border-line bg-surface p-5 shadow-sm">
            {cascadeRows.map((r) => (
              <div key={r.key}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink">{t(r.key)}</span>
                  <span className="text-muted">{r.value.toLocaleString()}</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-canvas">
                  <div
                    className={`h-full rounded-full ${r.tone}`}
                    style={{ width: pct(a.cascade.screened ? r.value / a.cascade.screened : 0) }}
                  />
                </div>
              </div>
            ))}
            {a.bpControlRate != null ? (
              <p className="pt-1 text-sm text-muted">
                {t('insights_bp_control')}:{' '}
                <span className="font-bold text-primary-ink">{pct(a.bpControlRate)}</span>
              </p>
            ) : null}
          </div>
        </section>
      </div>

      {/* Per-ward tiles (with small-cell suppression) */}
      <h2 className="mb-3 mt-8 text-xl font-extrabold text-ink">{t('insights_by_ward')}</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {a.wardTiles.map((w) => (
          <li key={w.ward} className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
            <p className="font-bold text-ink">{w.ward}</p>
            <p className="text-xs text-muted">{w.subCounty}</p>
            {w.screened == null ? (
              <p className="mt-2 text-sm italic text-muted">{t('insights_suppressed')}</p>
            ) : (
              <p className="mt-2 text-sm text-muted">
                <span className="text-2xl font-extrabold text-primary-ink">{w.screened.toLocaleString()}</span>{' '}
                {t('insights_screened').toLowerCase()}
                {w.highPct != null ? (
                  <span className="block text-xs font-semibold text-risk-high-ink">
                    {pct(w.highPct)} {t('insights_high_share')}
                  </span>
                ) : null}
              </p>
            )}
          </li>
        ))}
      </ul>
    </SiteShell>
  )
}

function Tile({ value, label, tone }: { value: string | number; label: string; tone?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
      <p className={`text-3xl font-extrabold ${tone ?? 'text-primary-ink'}`}>{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  )
}
