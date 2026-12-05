import { useSync } from '../hooks/useSync'
import { useI18n } from '../i18n/I18nContext'

/** Compact connectivity + outbox indicator shown in the header. */
export function SyncStatus() {
  const { t } = useI18n()
  const { online, pending, syncing, cloudEnabled, triggerSync } = useSync()

  const dot = online ? 'bg-risk-low' : 'bg-risk-moderate'
  // Compact: just a status dot, plus a small count only when items are pending,
  // so the header keeps room for the page title. Full text in the tooltip.
  const fullLabel = !online ? t('offline') : pending > 0 ? t('pending_sync', { n: pending }) : t('all_synced')

  return (
    <button
      type="button"
      onClick={() => void triggerSync()}
      disabled={!cloudEnabled || !online || pending === 0 || syncing}
      className="min-h-tap flex min-w-tap items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold text-ink hover:bg-raised"
      title={cloudEnabled ? `${fullLabel} — ${t('sync_now')}` : fullLabel}
      aria-label={fullLabel}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${dot} ${syncing ? 'animate-pulse' : ''}`} />
      {online && pending > 0 ? <span>{pending}</span> : null}
    </button>
  )
}
