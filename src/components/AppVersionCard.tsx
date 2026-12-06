import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { appVersionLabel, checkForUpdate, type UpdateCheck } from '../lib/pwaUpdate'

const MESSAGES: Record<UpdateCheck, { en: string; sw: string }> = {
  updating: {
    en: 'A new version was found. The app will reload by itself in a few seconds.',
    sw: 'Toleo jipya limepatikana. Programu itajifungua upya yenyewe baada ya sekunde chache.',
  },
  current: { en: 'You have the latest version.', sw: 'Una toleo jipya zaidi.' },
  offline: {
    en: 'You are offline. Connect to the internet and try again.',
    sw: 'Huna intaneti. Unganisha intaneti kisha ujaribu tena.',
  },
  unsupported: {
    en: 'Updates install automatically when you open the app online.',
    sw: 'Masasisho huingia yenyewe unapofungua programu ukiwa na intaneti.',
  },
  error: { en: 'Could not check right now. Try again later.', sw: 'Imeshindikana kuangalia sasa. Jaribu tena baadaye.' },
}

/** Which version this phone runs, and a button to look for a newer one. */
export function AppVersionCard() {
  const { lang } = useI18n()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<UpdateCheck | null>(null)

  async function onCheck() {
    setBusy(true)
    setResult(null)
    setResult(await checkForUpdate())
    setBusy(false)
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm" aria-labelledby="app-version-title">
      <h2 id="app-version-title" className="text-base font-bold">{L('App version', 'Toleo la programu')}</h2>
      <p className="mt-1 text-sm text-muted" data-testid="app-version">
        {L('Version', 'Toleo')} {appVersionLabel()}
      </p>
      <button
        type="button"
        onClick={() => void onCheck()}
        disabled={busy}
        className="btn-secondary mt-3 inline-flex min-h-tap w-full items-center justify-center rounded-xl text-sm"
      >
        <RefreshCw className={`mr-2 h-4 w-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
        {busy ? L('Checking…', 'Inaangalia…') : L('Check for updates', 'Angalia masasisho')}
      </button>
      {result ? (
        <p role="status" className="mt-2 text-sm font-semibold text-primary-ink">
          {L(MESSAGES[result].en, MESSAGES[result].sw)}
        </p>
      ) : null}
    </section>
  )
}
