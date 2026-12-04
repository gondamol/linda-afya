import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  WifiOff,
  Wifi,
  Bot,
  Sparkles,
  X,
  ChevronRight,
  Clock,
} from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { BRAND } from '../brand'
import { STORAGE_KEYS } from '../lib/storageKeys'

const QUEUE_STORAGE_KEY = STORAGE_KEYS.coachQueue

function getInitialQueuedCount(): number {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY)
    if (raw) {
      const items = JSON.parse(raw)
      return Array.isArray(items)
        ? items.filter((q: { status?: string }) => q.status === 'queued_offline' || q.status === 'sending' || q.status === 'failed').length
        : 0
    }
  } catch {
    // ignore
  }
  return 0
}

function getInitialToastState(): 'hidden' | 'offline' | 'online_restored' {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'offline'
  }
  return 'hidden'
}

export function OfflineQueueToast() {
  const { lang } = useI18n()
  const [toastState, setToastState] = useState<'hidden' | 'offline' | 'online_restored'>(getInitialToastState)
  const [queuedCount, setQueuedCount] = useState<number>(getInitialQueuedCount)
  const [isDismissed, setIsDismissed] = useState<boolean>(false)

  // Listen for periodic queue count updates
  useEffect(() => {
    const interval = setInterval(() => {
      setQueuedCount(getInitialQueuedCount())
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined

    const handleOffline = () => {
      setIsDismissed(false)
      setToastState('offline')
      setQueuedCount(getInitialQueuedCount())
    }

    const handleOnline = () => {
      setIsDismissed(false)
      setToastState('online_restored')
      setQueuedCount(getInitialQueuedCount())
      
      if (hideTimer) clearTimeout(hideTimer)
      hideTimer = setTimeout(() => {
        setToastState('hidden')
      }, 4500)
    }

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)

    return () => {
      if (hideTimer) clearTimeout(hideTimer)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [])

  // Auto-dismiss offline toast after 10 seconds if not interacted with, but keep accessible
  useEffect(() => {
    if (toastState === 'offline' && !isDismissed) {
      const timer = setTimeout(() => {
        setIsDismissed(true)
      }, 10000)
      return () => clearTimeout(timer)
    }
  }, [toastState, isDismissed])

  const shouldShow = (toastState === 'offline' || toastState === 'online_restored') && !isDismissed

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          key="global-offline-toast"
          initial={{ opacity: 0, y: -24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed top-14 left-0 right-0 z-50 px-3 pointer-events-none flex justify-center"
          role="status"
          aria-live="polite"
        >
          <div
            className={`pointer-events-auto w-full max-w-md rounded-2xl p-3.5 shadow-2xl backdrop-blur-lg border transition-all ${
              toastState === 'offline'
                ? 'bg-slate-950/95 text-slate-100 border-amber-500/50 shadow-amber-950/40 ring-1 ring-amber-500/20'
                : 'bg-slate-950/95 text-slate-100 border-emerald-500/50 shadow-emerald-950/40 ring-1 ring-emerald-500/20'
            }`}
          >
            <div className="flex items-start justify-between gap-2.5">
              {/* Icon badge */}
              <div
                className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${
                  toastState === 'offline'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {toastState === 'offline' ? (
                  <WifiOff className="h-4 w-4" />
                ) : (
                  <Wifi className="h-4 w-4" />
                )}
              </div>

              {/* Message Content */}
              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                    {toastState === 'offline' ? (
                      <>
                        <span>{lang === 'sw' ? 'Hali ya Nje ya Mtandao' : 'Offline Mode Active'}</span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-950/80 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-300 border border-amber-800/60">
                          <Clock className="h-2.5 w-2.5" />
                          {lang === 'sw' ? 'Foleni ya AI' : 'AI Queued'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-emerald-300">
                          {lang === 'sw' ? 'Umeunganishwa Mtandaoni' : 'Back Online'}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-950/80 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-400 border border-emerald-800/60">
                          <Sparkles className="h-2.5 w-2.5 text-emerald-400" />
                          {lang === 'sw' ? 'Inapakia' : 'Syncing'}
                        </span>
                      </>
                    )}
                  </h4>
                </div>

                <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                  {toastState === 'offline' ? (
                    lang === 'sw' ? (
                      <>
                        Huna mtandao wa intaneti kwa sasa. Maswali yako kwa <strong>{BRAND.coachName.sw}</strong> na vipimo vimehifadhiwa salama kwenye simu na <strong>vitajibiwa kiotomatiki</strong> mara tu mtandao utakapopatikana.
                      </>
                    ) : (
                      <>
                        You are currently offline. Any clinical questions for <strong>the {BRAND.coachName.en}</strong> are safely queued on this device and will <strong>automatically sync</strong> as soon as your connection is restored.
                      </>
                    )
                  ) : (
                    lang === 'sw' ? (
                      <>
                        Muunganisho wa mtandao umerudi. Maswali na data zilizokuwa kwenye foleni zinatumwa sasa kwa daktari wa AI.
                      </>
                    ) : (
                      <>
                        Internet connection restored. Your queued questions and screenings are now synchronizing with the {BRAND.coachName.en}.
                      </>
                    )
                  )}
                </p>

                {/* Footer Action Links */}
                <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                  <Link
                    to="/doctor"
                    onClick={() => setIsDismissed(true)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-400 hover:text-teal-300 transition"
                  >
                    <Bot className="h-3 w-3" />
                    <span>
                      {lang === 'sw' ? 'Fungua Foleni ya Maswali' : 'Open question queue'}
                    </span>
                    {queuedCount > 0 && (
                      <span className="rounded-full bg-amber-500 text-slate-950 px-1.5 py-0.2 text-[9px] font-black">
                        {queuedCount}
                      </span>
                    )}
                    <ChevronRight className="h-3 w-3" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setIsDismissed(true)}
                    className="text-[11px] font-semibold text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded-lg hover:bg-slate-800/60 transition"
                  >
                    {lang === 'sw' ? 'Nimeelewa' : 'Dismiss'}
                  </button>
                </div>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsDismissed(true)}
                className="h-7 w-7 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center flex-shrink-0 transition active:scale-90"
                aria-label="Close notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
