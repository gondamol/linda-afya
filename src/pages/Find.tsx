import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useAuth } from '../auth/AuthContext'
import { Layout } from '../components/Layout'
import { ageFromDob } from '../db/ids'
import { findMembers } from '../db/repo'
import type { CombinedRiskLevel } from '../scoring/types'
import { db } from '../db/db'
import { useI18n } from '../i18n/I18nContext'
import { Ico } from '../components/Ico'

const LEVEL_DOT: Record<CombinedRiskLevel, string> = {
  low: 'bg-risk-low',
  elevated: 'bg-risk-high',
  high: 'bg-risk-urgent',
}

/**
 * Search-first entry point for a screening. The CHP looks up a returning person
 * by ANY identifier — cord (study id), name, phone, or national ID — before
 * registering, so repeat visits attach to the same person instead of creating a
 * duplicate. If nobody matches, they register a new person. Works fully offline.
 */
export function Find() {
  const { t } = useI18n()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  const hits = useLiveQuery(async () => {
    if (!user) return []
    const found = await findMembers(user.id, q)
    return Promise.all(
      found.map(async ({ member, pii }) => {
        const latest = await db.assessments
          .where('member_id')
          .equals(member.id)
          .reverse()
          .sortBy('assessment_date')
        return { member, pii, level: latest[0]?.combined_risk_level, count: latest.length }
      }),
    )
  }, [user?.id, q])

  return (
    <Layout title={t('find_person')} onBack={() => navigate('/app')}>
      <p className="mb-3 text-sm text-muted">{t('find_intro')}</p>
      <input
        className="field mb-4"
        autoFocus
        placeholder={t('search_any_id')}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {hits && hits.length > 0 ? (
        <>
          <h3 className="mb-2 text-sm font-semibold text-muted">{t('existing_person')}</h3>
          <ul className="space-y-2">
            {hits.map(({ member, pii, level, count }) => (
              <li key={member.id}>
                <Link to={`/member/${member.id}`} className="card flex items-center gap-3">
                  <span
                    className={`h-3 w-3 flex-shrink-0 rounded-full ${
                      level ? LEVEL_DOT[level] : 'bg-control'
                    }`}
                  />
                  <span className="flex-1">
                    {pii?.name ? <span className="block font-semibold">{pii.name}</span> : null}
                    <span className="block text-sm text-muted">
                      {member.study_id} · {t(member.sex === 'male' ? 'male' : 'female')} ·{' '}
                      {ageFromDob(member.dob)}
                    </span>
                  </span>
                  <span className="text-sm text-muted">{count}×</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : q.trim() !== '' ? (
        <p className="mt-6 text-center text-muted">{t('no_match')}</p>
      ) : null}

      <Link to="/assess" className="btn-primary mt-6 w-full">
        <Ico e="➕" /> {t('register_new_person')}
      </Link>
    </Layout>
  )
}
