import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useAuth } from '../auth/AuthContext'
import { Layout } from '../components/Layout'
import { DailyHealthByte } from '../components/DailyHealthByte'
import { ExpandableTips } from '../components/ExpandableTips'
import { db } from '../db/db'
import { followupStatus, memberNextFollowup } from '../db/longitudinal'
import { isUncontrolledOnTreatment, needsLinkage } from '../db/careCascade'
import type { CombinedRiskLevel } from '../scoring/types'
import { useI18n } from '../i18n/I18nContext'
import type { StringKey } from '../i18n/strings'
import { du } from '../i18n/dangerUi'
import { LEVEL_LABELS } from '../i18n/dangerStrings'
import { Ico } from '../components/Ico'

const LEVEL_DOT: Record<CombinedRiskLevel, string> = {
  low: 'bg-risk-low',
  elevated: 'bg-risk-high',
  high: 'bg-risk-urgent',
}
const LEVEL_KEY: Record<CombinedRiskLevel, StringKey> = {
  low: 'combined_low',
  elevated: 'combined_elevated',
  high: 'combined_high',
}

export function Dashboard() {
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const isChp = user?.role === 'chp'

  const data = useLiveQuery(async () => {
    if (!user) return null
    const members = isChp
      ? await db.members.where('chp_id').equals(user.id).toArray()
      : await db.members.toArray()
    const memberIds = new Set(members.map((m) => m.id))
    const studyById = new Map(members.map((m) => [m.id, m.study_id]))
    const allAssessments = isChp
      ? await db.assessments.where('chp_id').equals(user.id).toArray()
      : await db.assessments.toArray()
    const assessments = allAssessments.filter((a) => memberIds.has(a.member_id))
    const allDanger = isChp
      ? await db.dangerChecks.where('chp_id').equals(user.id).toArray()
      : await db.dangerChecks.toArray()
    const dangerChecks = allDanger.filter((d) => memberIds.has(d.member_id))
    const dangerByMember = new Map<string, typeof dangerChecks>()
    for (const d of dangerChecks) {
      const arr = dangerByMember.get(d.member_id) ?? []
      arr.push(d)
      dangerByMember.set(d.member_id, arr)
    }
    // Danger-sign referrals still awaiting "did they reach care?", urgent first.
    const dangerPending = dangerChecks
      .filter((d) => d.level !== 'HOME_FOLLOW_UP' && d.referral_outcome === 'pending')
      .sort(
        (a, b) =>
          (a.level === 'URGENT_REFERRAL' ? 0 : 1) - (b.level === 'URGENT_REFERRAL' ? 0 : 1) ||
          a.check_date.localeCompare(b.check_date),
      )
      .slice(0, 8)
      .map((d) => ({ id: d.id, level: d.level, date: d.check_date, study_id: studyById.get(d.member_id) ?? '—' }))

    // Latest per member drives the risk counts.
    const latest = new Map<string, (typeof assessments)[number]>()
    for (const a of assessments) {
      const cur = latest.get(a.member_id)
      if (!cur || a.assessment_date > cur.assessment_date) latest.set(a.member_id, a)
    }
    const latestArr = [...latest.values()]

    // Full per-member histories drive the care-cascade worklists.
    const byMember = new Map<string, (typeof assessments)[number][]>()
    for (const a of assessments) {
      const arr = byMember.get(a.member_id) ?? []
      arr.push(a)
      byMember.set(a.member_id, arr)
    }
    for (const id of dangerByMember.keys()) if (!byMember.has(id)) byMember.set(id, [])
    const worklist = (predicate: (h: typeof assessments, d: typeof dangerChecks) => boolean) =>
      [...byMember.entries()]
        .filter(([id, h]) => predicate(h, dangerByMember.get(id) ?? []))
        .map(([member_id]) => ({ member_id, study_id: studyById.get(member_id) ?? '—' }))
        .slice(0, 8)
    const linkage = worklist(needsLinkage)
    const uncontrolled = worklist(isUncontrolledOnTreatment)

    const recent = [...assessments]
      .sort((a, b) => b.assessment_date.localeCompare(a.assessment_date))
      .slice(0, 5)
      .map((a) => ({ a, study_id: studyById.get(a.member_id) ?? '—' }))

    // Follow-ups that are due or overdue, soonest first — the CHP's worklist.
    const due = latestArr
      .map((a) => ({
        member_id: a.member_id,
        study_id: studyById.get(a.member_id) ?? '—',
        next: memberNextFollowup([a]),
        status: followupStatus(memberNextFollowup([a])),
      }))
      .filter((d) => d.status === 'overdue' || d.status === 'due_soon')
      .sort((a, b) => (a.next ?? '').localeCompare(b.next ?? ''))
      .slice(0, 8)

    return {
      members: members.length,
      screened: assessments.length,
      high: latestArr.filter((a) => a.combined_risk_level === 'high').length,
      elevated: latestArr.filter((a) => a.combined_risk_level === 'elevated').length,
      recent,
      due,
      linkage,
      uncontrolled,
      dangerPending,
    }
  }, [user?.id, isChp])

  const firstName = user?.name?.split(' ')[0] ?? ''

  return (
    <Layout title={t('welcome', { name: firstName })} subtitle={t('app_tagline')} tabs>
      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 animate-in">
        <Stat icon="👥" value={data?.members ?? 0} label={t('my_members')} />
        <Stat icon="🩺" value={data?.screened ?? 0} label={t('sup_total_screened')} />
        <Stat icon="🔴" value={data?.high ?? 0} label={t('sup_high_risk')} tone="text-risk-urgent-ink" />
        <Stat icon="🟠" value={data?.elevated ?? 0} label={t('sup_elevated_risk')} tone="text-risk-high-ink" />
      </div>

      {/* Primary action */}
      <Link to="/find" className="btn-primary mt-4 w-full text-base">
        ＋ {t('new_assessment')}
      </Link>

      {/* Danger-sign referrals to confirm: most important worklist, so first. */}
      {data && data.dangerPending.length > 0 ? (
        <section className="mt-6">
          <h2 className="mb-2 font-bold"><Ico e="🚨" /> {du('worklist', lang)}</h2>
          <ul className="space-y-2">
            {data.dangerPending.map((d) => (
              <li key={d.id}>
                <Link to={`/referral/${d.id}`} className="card flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${
                      d.level === 'URGENT_REFERRAL' ? 'bg-risk-urgent' : 'bg-risk-high'
                    }`}
                  />
                  <span className="flex-1 font-semibold">{d.study_id}</span>
                  <span className="text-xs font-semibold text-muted">
                    {LEVEL_LABELS[d.level].title[lang]} · {d.date.slice(0, 10)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Follow-ups due */}
      {data && data.due.length > 0 ? (
        <section className="mt-6">
          <h2 className="mb-2 font-bold"><Ico e="🔔" /> {t('followup_due_title')}</h2>
          <ul className="space-y-2">
            {data.due.map((d) => (
              <li key={d.member_id}>
                <Link to={`/member/${d.member_id}`} className="card flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${
                      d.status === 'overdue' ? 'bg-risk-urgent' : 'bg-risk-high'
                    }`}
                  />
                  <span className="flex-1 font-semibold">{d.study_id}</span>
                  <span
                    className={`text-xs font-semibold ${
                      d.status === 'overdue' ? 'text-risk-urgent-ink' : 'text-risk-high-ink'
                    }`}
                  >
                    {d.status === 'overdue' ? t('followup_overdue') : d.next?.slice(0, 10)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Care-cascade worklists */}
      {data && data.uncontrolled.length > 0 ? (
        <Worklist
          title={t('dash_uncontrolled')}
          items={data.uncontrolled}
          dotClass="bg-risk-urgent"
        />
      ) : null}
      {data && data.linkage.length > 0 ? (
        <Worklist
          title={`↗ ${t('dash_confirm_linkage')}`}
          items={data.linkage}
          dotClass="bg-risk-high"
        />
      ) : null}

      {/* Recent screenings */}
      <div className="mt-6 flex items-center justify-between">
        <h2 className="font-bold">{t('recent_screenings')}</h2>
        <Link to="/members" className="text-sm font-semibold text-primary-ink">
          {t('view_all')} →
        </Link>
      </div>
      {data && data.recent.length > 0 ? (
        <ul className="mt-2 space-y-2">
          {data.recent.map(({ a, study_id }) => (
            <li key={a.id}>
              <Link to={`/member/${a.member_id}`} className="card flex items-center gap-3">
                <span className={`h-3 w-3 flex-shrink-0 rounded-full ${LEVEL_DOT[a.combined_risk_level]}`} />
                <span className="flex-1">
                  <span className="font-semibold">{study_id}</span>
                  <span className="block text-xs text-muted">{a.assessment_date.slice(0, 10)}</span>
                </span>
                <span className="text-xs font-semibold text-muted">
                  {t(LEVEL_KEY[a.combined_risk_level])}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">{t('no_members')}</p>
      )}

      {/* Daily Clinical Health Byte */}
      <DailyHealthByte className="mt-6" />

      {/* Expandable Clinical Guidance & Lifestyle Tips */}
      <ExpandableTips
        className="mt-6"
        maxItems={3}
        allowFilter={true}
        title={t('lang_swahili') === 'Kiswahili' ? 'Dondoo za Afya za Kitabibu (Panua)' : 'Clinical Health Bytes (Expandable)'}
        id="dashboard-expandable-tips"
      />

      {/* Learn + supervisor */}
      <Link to="/learn" className="card mt-6 flex items-center gap-3 active:bg-canvas">
        <span className="text-2xl"><Ico e="📚" /></span>
        <span className="flex-1 font-semibold">{t('learn_explore')}</span>
        <span className="text-muted">→</span>
      </Link>
      {user && user.role !== 'chp' ? (
        <Link to="/supervisor" className="card mt-3 flex items-center gap-3 active:bg-canvas">
          <span className="text-2xl"><Ico e="📊" /></span>
          <span className="flex-1 font-semibold">{t('supervisor_view')}</span>
          <span className="text-muted">→</span>
        </Link>
      ) : null}
    </Layout>
  )
}

/** A compact, tappable list of members needing a specific cascade action. */
function Worklist({
  title,
  items,
  dotClass,
}: {
  title: string
  items: { member_id: string; study_id: string }[]
  dotClass: string
}) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 font-bold">{title}</h2>
      <ul className="space-y-2">
        {items.map((d) => (
          <li key={d.member_id}>
            <Link to={`/member/${d.member_id}`} className="card flex items-center gap-3">
              <span className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${dotClass}`} />
              <span className="flex-1 font-semibold">{d.study_id}</span>
              <span className="text-muted">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Stat({
  icon,
  value,
  label,
  tone,
}: {
  icon: string
  value: number
  label: string
  tone?: string
}) {
  return (
    <div className="stat-card animate-pop">
      <div className="flex items-center justify-between">
        <Ico e={icon} className="h-5 w-5" />
        <span className={`text-3xl font-extrabold ${tone ?? 'text-primary-ink'}`}>{value}</span>
      </div>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  )
}
