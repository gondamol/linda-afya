import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Layout } from '../components/Layout'
import { publicAuthAvailable } from '../auth/publicAuth'
import { usePublicSession } from '../auth/usePublicSession'
import { followupStatus } from '../db/longitudinal'
import { listSelfScreens } from '../db/selfScreen'
import type { RiskBand } from '../scoring/perCondition'
import { useI18n } from '../i18n/I18nContext'
import type { StringKey } from '../i18n/strings'

const BAND_DOT: Record<RiskBand, string> = {
  low: 'bg-risk-green',
  borderline: 'bg-risk-yellow',
  raised: 'bg-risk-orange',
  high: 'bg-risk-red',
  very_high: 'bg-risk-deepred',
}
const BAND_LABEL: Record<RiskBand, StringKey> = {
  low: 'band_low',
  borderline: 'band_borderline',
  raised: 'band_raised',
  high: 'band_high',
  very_high: 'band_very_high',
}

/** Public landing for self-screening: intro, re-screen reminder, and the
 *  person's own history (local to this device). No login required. */
export function SelfHome() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const history = useLiveQuery(() => listSelfScreens(), [], [])
  const { user } = usePublicSession()

  const latest = history?.[0]
  const due = latest ? followupStatus(latest.next_screen_at) : 'none'

  return (
    <Layout title={t('self_home_title')}>
      <div className="rounded-2xl bg-gradient-to-br from-brand to-brand-dark p-5 text-white shadow">
        <h2 className="text-xl font-extrabold">{t('self_hero_title')}</h2>
        <p className="mt-1 text-sm text-white/85">{t('self_hero_text')}</p>
        <button
          className="mt-4 w-full rounded-xl bg-white px-4 py-3 font-bold text-brand active:scale-[0.99]"
          onClick={() => navigate('/screen/new')}
        >
          {history && history.length > 0 ? t('self_screen_again') : t('self_start')}
        </button>
      </div>

      {latest && (due === 'overdue' || due === 'due_soon') ? (
        <div
          className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${
            due === 'overdue' ? 'bg-risk-urgent text-risk-on-urgent' : 'bg-risk-high text-risk-on-high'
          }`}
        >
          🔔{' '}
          {due === 'overdue'
            ? t('self_recheck_overdue')
            : t('self_recheck_on', { date: latest.next_screen_at.slice(0, 10) })}
        </div>
      ) : null}

      {history && history.length > 0 ? (
        <>
          <h3 className="mb-2 mt-6 font-bold">{t('self_history')}</h3>
          <ul className="space-y-2">
            {history.map((s) => (
              <li key={s.id}>
                <Link to={`/screen/result/${s.id}`} className="card flex items-center gap-3">
                  <span className={`h-3 w-3 flex-shrink-0 rounded-full ${BAND_DOT[s.worst_band]}`} />
                  <span className="flex-1">
                    <span className="block text-sm text-gray-500">{s.created_at.slice(0, 10)}</span>
                  </span>
                  <span className="text-sm font-semibold">{t(BAND_LABEL[s.worst_band])}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-8 text-center text-sm text-gray-500">{t('self_no_history')}</p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link to="/coach" className="card flex flex-col items-start gap-1 active:bg-gray-50">
          <span className="text-2xl">💬</span>
          <span className="font-bold">{t('coach_title')}</span>
          <span className="text-xs text-gray-500">{t('coach_card_sub')}</span>
        </Link>
        <Link to="/library" className="card flex flex-col items-start gap-1 active:bg-gray-50">
          <span className="text-2xl">📚</span>
          <span className="font-bold">{t('library_title')}</span>
          <span className="text-xs text-gray-500">{t('library_card_sub')}</span>
        </Link>
      </div>

      {publicAuthAvailable() ? (
        <Link
          to="/screen/account"
          className="mt-4 flex items-center gap-3 rounded-xl border border-brand/30 bg-brand/5 px-4 py-3 active:bg-brand/10"
        >
          <span className="text-xl">{user ? '✅' : '☁️'}</span>
          <span className="flex-1 text-sm font-semibold text-brand">
            {user ? t('self_acct_synced_as', { email: user.email ?? '' }) : t('self_acct_cta')}
          </span>
          <span className="text-gray-400">→</span>
        </Link>
      ) : null}

      <Link to="/login" className="mt-6 block text-center text-sm font-semibold text-brand">
        {t('self_chp_login')}
      </Link>
    </Layout>
  )
}
