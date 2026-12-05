import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useAuth } from '../auth/AuthContext'
import { Layout } from '../components/Layout'
import { db } from '../db/db'
import { followupStatus, memberNextFollowup } from '../db/longitudinal'
import { findMembers } from '../db/repo'
import type { CombinedRiskLevel } from '../scoring/types'
import { useI18n } from '../i18n/I18nContext'
import { Ico } from '../components/Ico'

const LEVEL_DOT: Record<CombinedRiskLevel, string> = {
  low: 'bg-risk-low',
  elevated: 'bg-risk-high',
  high: 'bg-risk-urgent',
}

export function MemberList() {
  const { t } = useI18n()
  const { user } = useAuth()
  const [q, setQ] = useState('')

  // Members for this CHP matching the query (cord/name/phone/national ID), each
  // annotated with their latest combined-risk level. Search runs over local PII
  // too, which never leaves the device.
  const filtered = useLiveQuery(async () => {
    if (!user) return []
    const found = await findMembers(user.id, q)
    return Promise.all(
      found.map(async ({ member }) => {
        const latest = await db.assessments
          .where('member_id')
          .equals(member.id)
          .reverse()
          .sortBy('assessment_date')
        return {
          member,
          level: latest[0]?.combined_risk_level,
          count: latest.length,
          due: followupStatus(memberNextFollowup(latest)),
        }
      }),
    )
  }, [user?.id, q]) ?? []

  return (
    <Layout title={t('my_members')} tabs>
      <input
        className="field mb-4"
        placeholder={t('search_any_id')}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {filtered.length === 0 ? (
        <p className="mt-8 text-center text-muted">{t('no_members')}</p>
      ) : (
        <ul className="space-y-2">
          {filtered.map(({ member, level, count, due }) => (
            <li key={member.id}>
              <Link to={`/member/${member.id}`} className="card flex items-center gap-3">
                {level ? (
                  <span className={`h-3 w-3 flex-shrink-0 rounded-full ${LEVEL_DOT[level]}`} />
                ) : (
                  <span className="h-3 w-3 flex-shrink-0 rounded-full bg-control" />
                )}
                <span className="flex-1 font-semibold">{member.study_id}</span>
                {due === 'overdue' ? (
                  <span className="text-sm" title={t('followup_overdue')}><Ico e="🔔" /></span>
                ) : due === 'due_soon' ? (
                  <span className="text-sm opacity-60" title={t('followup_due')}><Ico e="🔔" /></span>
                ) : null}
                <span className="text-sm text-muted">{count}×</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Link to="/find" className="btn-primary mt-6 w-full">
        <Ico e="➕" /> {t('new_assessment')}
      </Link>
    </Layout>
  )
}
