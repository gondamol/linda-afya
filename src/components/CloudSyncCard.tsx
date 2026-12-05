import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { backfillSyncQueue, flushSyncQueue } from '../db/sync'
import { currentCloudUserId } from '../db/supabaseAuth'
import { useSync } from '../hooks/useSync'
import { useI18n } from '../i18n/I18nContext'
import { Ico } from './Ico'

/** Diagnostic cloud-sync panel: shows connectivity/auth status and a manual
 *  push that backfills existing local data, with the exact result/error. */
export function CloudSyncCard() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { online, pending, cloudEnabled } = useSync()
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    void currentCloudUserId().then((uid) => setSignedIn(!!uid))
  }, [])

  async function onSync() {
    if (!user) return
    setBusy(true)
    setMessage(null)
    try {
      await backfillSyncQueue(user.id)
      const r = await flushSyncQueue()
      const uid = await currentCloudUserId()
      setSignedIn(!!uid)
      if (!uid) setMessage(t('cloud_not_signed_in'))
      else if (r.error) setMessage(t('cloud_error_msg', { msg: r.error }))
      else if (r.pushed > 0) setMessage(t('cloud_pushed_n', { n: r.pushed }))
      else setMessage(t('cloud_up_to_date'))
    } finally {
      setBusy(false)
    }
  }

  const dot = !cloudEnabled || !online ? 'bg-control' : signedIn ? 'bg-risk-low' : 'bg-risk-high'
  const status = !cloudEnabled
    ? t('cloud_not_configured')
    : !online
      ? t('cloud_offline_msg')
      : signedIn === false
        ? t('cloud_not_signed_in')
        : signedIn
          ? t('cloud_signed_in')
          : '…'

  return (
    <div className="card mt-4">
      <div className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        <h2 className="flex-1 font-bold"><Ico e="☁️" /> {t('cloud_sync')}</h2>
        {pending > 0 ? <span className="text-xs text-muted">{t('pending_sync', { n: pending })}</span> : null}
      </div>
      <p className="mt-1 text-sm text-muted">{message ?? status}</p>
      <button
        className="btn-secondary mt-3 w-full"
        onClick={() => void onSync()}
        disabled={busy || !cloudEnabled || !online}
      >
        {busy ? t('ai_loading') : t('sync_now')}
      </button>
    </div>
  )
}
