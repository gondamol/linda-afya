import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Layout } from '../components/Layout'
import { db } from '../db/db'
import { downloadAssessmentsCsv } from '../db/export'
import { downloadFhirBundle } from '../db/fhir'
import { pushToDhis2, type Dhis2PushResult } from '../db/dhis2'
import { followupStatus, isInRemission, memberNextFollowup, riskTrend } from '../db/longitudinal'
import { cascadeCounts } from '../db/careCascade'
import { hasAnyComplication } from '../db/outcomes'
import type { Assessment } from '../db/types'
import { useI18n } from '../i18n/I18nContext'
import { Ico } from '../components/Ico'

export function SupervisorDashboard() {
  const { t } = useI18n()
  const [exporting, setExporting] = useState(false)
  const [exportingFhir, setExportingFhir] = useState(false)
  const [pushing, setPushing] = useState(false)
  const [pushMsg, setPushMsg] = useState<Dhis2PushResult | null>(null)

  const stats = useLiveQuery(async () => {
    const [assessments, members, wards, users] = await Promise.all([
      db.assessments.toArray(),
      db.members.toArray(),
      db.wards.toArray(),
      db.users.toArray(),
    ])
    const wardName = new Map(wards.map((w) => [w.id, w.name]))
    const memberWard = new Map(members.map((m) => [m.id, m.ward_id]))

    // Group every visit by member for longitudinal (cohort) metrics.
    const byMember = new Map<string, Assessment[]>()
    for (const a of assessments) {
      const arr = byMember.get(a.member_id) ?? []
      arr.push(a)
      byMember.set(a.member_id, arr)
    }
    const histories = [...byMember.values()]

    // Latest assessment per member drives the headline counts.
    const latestByMember = new Map<string, (typeof assessments)[number]>()
    for (const a of assessments) {
      const cur = latestByMember.get(a.member_id)
      if (!cur || a.assessment_date > cur.assessment_date) latestByMember.set(a.member_id, a)
    }
    const latest = [...latestByMember.values()]

    // Cohort: people seen more than once and how their risk is trending.
    const followed = histories.filter((h) => h.length >= 2)
    const improved = followed.filter((h) => riskTrend(h) === 'improved').length
    const worsened = followed.filter((h) => riskTrend(h) === 'worsened').length
    const dueCount = histories.filter((h) => followupStatus(memberNextFollowup(h)) === 'overdue').length
    const remission = histories.filter((h) => isInRemission(h)).length
    const complications = latest.filter((a) => hasAnyComplication(a.outcomes?.complications)).length

    // Care cascade: screened → referred → linked → on treatment → controlled.
    const cascade = cascadeCounts(histories)

    const byWard = new Map<string, { total: number; high: number; elevated: number }>()
    for (const a of latest) {
      const wid = memberWard.get(a.member_id) ?? ''
      const key = wardName.get(wid) ?? '—'
      const row = byWard.get(key) ?? { total: 0, high: 0, elevated: 0 }
      row.total++
      if (a.combined_risk_level === 'high') row.high++
      if (a.combined_risk_level === 'elevated') row.elevated++
      byWard.set(key, row)
    }

    return {
      screened: members.length,
      high: latest.filter((a) => a.combined_risk_level === 'high').length,
      elevated: latest.filter((a) => a.combined_risk_level === 'elevated').length,
      referrals: assessments.filter((a) => a.referral_made).length,
      chps: users.filter((u) => u.role === 'chp').length,
      byWard: [...byWard.entries()].sort((a, b) => b[1].total - a[1].total),
      followed: followed.length,
      improved,
      worsened,
      dueCount,
      remission,
      complications,
      cascade,
    }
  }, [])

  async function onExport() {
    setExporting(true)
    try {
      await downloadAssessmentsCsv()
    } finally {
      setExporting(false)
    }
  }

  async function onExportFhir() {
    setExportingFhir(true)
    try {
      await downloadFhirBundle()
    } finally {
      setExportingFhir(false)
    }
  }

  async function onPushDhis2() {
    setPushing(true)
    setPushMsg(null)
    try {
      setPushMsg(await pushToDhis2())
    } finally {
      setPushing(false)
    }
  }

  return (
    <Layout title={t('supervisor_view')}>
      <div className="grid grid-cols-2 gap-3">
        <Stat label={t('sup_total_screened')} value={stats?.screened ?? 0} />
        <Stat label={t('active_chps')} value={stats?.chps ?? 0} />
        <Stat label={t('sup_high_risk')} value={stats?.high ?? 0} tone="text-risk-urgent-ink" />
        <Stat label={t('sup_elevated_risk')} value={stats?.elevated ?? 0} tone="text-risk-high-ink" />
        <Stat label={t('sup_referrals')} value={stats?.referrals ?? 0} />
      </div>

      <h2 className="mb-2 mt-6 font-bold">{t('sup_cohort')}</h2>
      <div className="grid grid-cols-2 gap-3">
        <Stat label={t('sup_followed')} value={stats?.followed ?? 0} />
        <Stat label={t('sup_due')} value={stats?.dueCount ?? 0} tone="text-risk-high-ink" />
        <Stat label={t('sup_improved')} value={stats?.improved ?? 0} tone="text-risk-low-ink" />
        <Stat label={t('sup_worsened')} value={stats?.worsened ?? 0} tone="text-risk-urgent-ink" />
        <Stat label={t('sup_remission')} value={stats?.remission ?? 0} tone="text-risk-low-ink" />
        <Stat label={t('sup_complications')} value={stats?.complications ?? 0} tone="text-risk-urgent-ink" />
      </div>

      <h2 className="mb-2 mt-6 font-bold">{t('cascade_title')}</h2>
      <div className="card space-y-2">
        <CascadeBar label={t('cascade_screened')} value={stats?.cascade.screened ?? 0} total={stats?.cascade.screened ?? 0} />
        <CascadeBar label={t('cascade_referred')} value={stats?.cascade.referred ?? 0} total={stats?.cascade.screened ?? 0} />
        <CascadeBar label={t('cascade_linked')} value={stats?.cascade.linked ?? 0} total={stats?.cascade.screened ?? 0} />
        <CascadeBar label={t('cascade_treated')} value={stats?.cascade.treated ?? 0} total={stats?.cascade.screened ?? 0} />
        <CascadeBar label={t('cascade_controlled')} value={stats?.cascade.controlled ?? 0} total={stats?.cascade.screened ?? 0} tone="bg-risk-low" />
        {stats && stats.cascade.bpControlRate != null ? (
          <p className="pt-1 text-sm text-muted">
            {t('bp_control_rate')}:{' '}
            <span className="font-bold text-primary-ink">{Math.round(stats.cascade.bpControlRate * 100)}%</span>
          </p>
        ) : null}
      </div>

      <h2 className="mb-2 mt-6 font-bold">{t('sup_by_ward')}</h2>
      <ul className="space-y-2">
        {stats?.byWard.map(([ward, row]) => (
          <li key={ward} className="card flex items-center justify-between">
            <span className="font-semibold">{ward}</span>
            <span className="text-sm">
              {row.total} · <span className="font-bold text-risk-urgent-ink">{row.high}</span> /{' '}
              <span className="font-bold text-risk-high-ink">{row.elevated}</span>
            </span>
          </li>
        ))}
      </ul>

      <button className="btn-primary mt-6 w-full" onClick={onExport} disabled={exporting}>
        ⬇ {exporting ? t('loading') : t('export_csv')}
      </button>
      <button className="btn-secondary mt-3 w-full" onClick={onExportFhir} disabled={exportingFhir}>
        ⬇ {exportingFhir ? t('loading') : t('export_fhir')}
      </button>
      <p className="mt-2 text-center text-xs text-muted">{t('export_fhir_hint')}</p>

      <button className="btn-secondary mt-3 w-full" onClick={onPushDhis2} disabled={pushing}>
        <Ico e="☁" /> {pushing ? t('loading') : t('dhis2_push')}
      </button>
      <p className="mt-2 text-center text-xs text-muted">{t('dhis2_push_hint')}</p>
      {pushMsg ? (
        <p
          className={`mt-1 text-center text-sm font-semibold ${
            pushMsg.ok ? 'text-risk-low-ink' : 'text-risk-high-ink'
          }`}
        >
          {pushMsg.ok ? t('dhis2_pushed') : t(DHIS2_RESULT_KEY[pushMsg.reason])}
        </p>
      ) : null}
    </Layout>
  )
}

const DHIS2_RESULT_KEY: Record<Exclude<Dhis2PushResult, { ok: true }>['reason'], import('../i18n/strings').StringKey> = {
  offline: 'dhis2_err_offline',
  not_configured: 'dhis2_err_not_configured',
  unauthorized: 'dhis2_err_unauthorized',
  empty: 'dhis2_err_empty',
  error: 'dhis2_err_error',
}

/** One horizontal bar in the care-cascade funnel, widthed by share of screened. */
function CascadeBar({
  label,
  value,
  total,
  tone = 'bg-primary',
}: {
  label: string
  value: number
  total: number
  tone?: string
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-ink">{label}</span>
        <span className="text-muted">{value}</span>
      </div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-raised">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="card">
      <p className={`text-3xl font-extrabold ${tone ?? 'text-primary-ink'}`}>{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  )
}
