import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, LogIn, User } from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { AppVersionCard } from '../components/AppVersionCard'
import { CheckHistory, LatestCheckCard } from '../components/MyChecks'
import { useI18n } from '../i18n/I18nContext'
import { usePublicSession } from '../auth/usePublicSession'
import { accountsRequired } from '../auth/accountGate'
import { listSelfScreens } from '../db/selfScreen'

/** "My profile": the person's account, their latest result and earlier checks,
 *  and the app version. The home page links here instead of opening on the
 *  last result. */
export function MyProfile() {
  const { lang } = useI18n()
  const navigate = useNavigate()
  const { user } = usePublicSession()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  const history = useLiveQuery(() => listSelfScreens(), [], [])
  const latest = history?.[0]
  const card = 'rounded-2xl border border-line bg-surface shadow-sm'

  return (
    <AndroidShell title={L('My profile', 'Wasifu wangu')} onBack={() => navigate('/')}>
      <div className="mx-auto max-w-md space-y-5 px-4 pb-24 pt-4 text-ink">
        {/* Account */}
        <button
          type="button"
          onClick={() => navigate('/screen/account')}
          className={`${card} flex w-full items-center gap-3 p-4 text-left transition hover:bg-canvas`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
            {user ? <User className="h-5 w-5" aria-hidden="true" /> : <LogIn className="h-5 w-5" aria-hidden="true" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-base font-semibold">
              {user?.email ?? (accountsRequired() ? L('Signed in on this phone', 'Umeingia kwenye simu hii') : L('No account on this build', 'Hakuna akaunti kwenye toleo hili'))}
            </span>
            <span className="block text-sm text-muted">{L('Account, reminders and sign out', 'Akaunti, ukumbusho na kutoka')}</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
        </button>

        {/* Results */}
        {latest ? (
          <>
            <h2 className="text-base font-bold">{L('Latest result', 'Matokeo ya karibuni')}</h2>
            <LatestCheckCard latestScreen={latest} />
            <CheckHistory history={history} />
          </>
        ) : (
          <section className={`${card} p-5`}>
            <h2 className="text-base font-bold">{L('No checks yet', 'Bado hakuna vipimo')}</h2>
            <p className="mt-1 text-sm text-muted">
              {L('Your results will be saved here after your first check.', 'Matokeo yako yatahifadhiwa hapa baada ya kipimo chako cha kwanza.')}
            </p>
            <button type="button" onClick={() => navigate('/screen/new')} className="btn-primary mt-4 min-h-tap w-full rounded-xl text-base">
              {L('Start the check', 'Anza kupima')}
            </button>
          </section>
        )}

        <AppVersionCard />
      </div>
    </AndroidShell>
  )
}
