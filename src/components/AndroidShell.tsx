import { useState, useEffect, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  Bot,
  ChevronRight,
  Download,
  Heart,
  Layers,
  Share2,
  Sparkles,
  User,
  Users,
  Utensils,
  WifiOff,
  X,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useI18n } from '../i18n/I18nContext'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface AndroidShellProps {
  children: ReactNode
  title?: string
  subtitle?: string
  onBack?: () => void
  showBottomNav?: boolean
  activeTab?: 'self' | 'doctor' | 'nutrition' | 'chp' | 'more'
}

export function AndroidShell({
  children,
  title,
  subtitle,
  onBack,
  showBottomNav = true,
}: AndroidShellProps) {
  const { lang, setLang } = useI18n()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Online / Offline Detection
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [showShareModal, setShowShareModal] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(() => {
    return typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches
  })

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // PWA BeforeInstallPrompt listener
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
    }
  }, [])

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setDeferredPrompt(null)
        setIsInstalled(true)
      }
    } else {
      setShowShareModal(true)
    }
  }

  // Active navigation helper
  const isSelfActive = location.pathname === '/' || location.pathname.startsWith('/screen')
  const isDoctorActive = location.pathname.startsWith('/doctor') || location.pathname.startsWith('/coach')
  const isMealsActive = location.pathname.startsWith('/food') || location.pathname.startsWith('/twin') || location.pathname.startsWith('/plan')
  const isChpActive = location.pathname.startsWith('/app') || location.pathname.startsWith('/assess') || location.pathname.startsWith('/members') || location.pathname.startsWith('/find') || location.pathname.startsWith('/supervisor')
  const isMoreActive = location.pathname.startsWith('/more') || location.pathname.startsWith('/library') || location.pathname.startsWith('/learn')

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex justify-center">
      {/* Mobile container - optimized for Android phone viewports up to tablet */}
      <div className="w-full max-w-md min-h-screen bg-slate-950 flex flex-col shadow-2xl relative border-x border-slate-800">
        
        {/* Android Status & Top App Bar */}
        <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            
            {/* Left: Back button or App Brand */}
            <div className="flex items-center gap-2.5 min-w-0">
              {onBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-200 active:scale-90 hover:bg-slate-700 transition"
                  aria-label="Back"
                >
                  <span className="text-lg font-bold">←</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="flex items-center gap-2 text-left focus:outline-none group"
                >
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-900/40 group-active:scale-95 transition">
                    <Heart className="h-4 w-4 fill-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-base tracking-tight text-white">
                        Pima<span className="text-emerald-400">Vital</span>
                      </span>
                      <span className="inline-flex items-center rounded-md bg-emerald-950 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-400 border border-emerald-800/60">
                        APK v2.4
                      </span>
                    </div>
                  </div>
                </button>
              )}
              
              {title && (
                <div className="min-w-0 flex-1 ml-1">
                  <h1 className="text-sm font-bold text-slate-100 truncate">{title}</h1>
                  {subtitle && <p className="text-[11px] text-slate-400 truncate">{subtitle}</p>}
                </div>
              )}
            </div>

            {/* Right: Actions (Network, Language, Share/Install, Sync) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Online/Offline Status Pill */}
              <div
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium border ${
                  isOnline
                    ? 'bg-emerald-950/70 border-emerald-800/60 text-emerald-400'
                    : 'bg-amber-950/70 border-amber-800/60 text-amber-300'
                }`}
                title={isOnline ? 'Online — Cloud Sync Active' : 'Offline Mode — Local Dexie Database Active'}
              >
                {isOnline ? (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="hidden sm:inline">Online</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="h-2.5 w-2.5 text-amber-400" />
                    <span>Offline</span>
                  </>
                )}
              </div>

              {/* Install / Share APK icon */}
              <button
                type="button"
                onClick={handleInstallPWA}
                className="h-8 px-2.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 text-[11px] font-semibold active:scale-95 transition"
                title="Install or Share Android App"
              >
                <Download className="h-3 w-3" />
                <span className="hidden xs:inline">{isInstalled ? 'Share' : 'Install'}</span>
              </button>

              {/* Language toggle */}
              <button
                type="button"
                onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')}
                className="h-8 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold active:scale-95 transition"
                title="Badili Lugha / Switch Language"
              >
                {lang === 'sw' ? 'SW' : 'EN'}
              </button>
            </div>
          </div>
        </header>

        {/* Sub-Header Quick Modes Banner (Citizen vs CHP Field Worker) */}
        <div className="bg-slate-900/60 border-b border-slate-800/80 px-3 py-1.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">
              {lang === 'sw' ? 'Hali ya Programu:' : 'App Mode:'}
            </span>
            <span className="font-semibold text-emerald-300 flex items-center gap-1">
              {isChpActive ? (
                <>
                  <Users className="h-3 w-3 text-sky-400" />
                  <span className="text-sky-300">{lang === 'sw' ? 'Mhudumu wa Afya (CHP)' : 'CHP Health Worker'}</span>
                </>
              ) : (
                <>
                  <User className="h-3 w-3 text-emerald-400" />
                  <span>{lang === 'sw' ? 'Mwananchi (Self-Test)' : 'Citizen Self-Care'}</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isChpActive ? (
              <button
                onClick={() => navigate(user ? '/app' : '/login')}
                className="text-[11px] font-medium text-sky-400 hover:text-sky-300 flex items-center gap-0.5 active:scale-95 transition"
              >
                <span>{lang === 'sw' ? 'Ingia kama CHP' : 'CHP Mode'}</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            ) : (
              <button
                onClick={() => navigate('/')}
                className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 active:scale-95 transition"
              >
                <span>{lang === 'sw' ? 'Pima Binafsi' : 'Self-Test Mode'}</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <main className={`flex-1 overflow-y-auto ${showBottomNav ? 'pb-24' : 'pb-8'}`}>
          {children}
        </main>

        {/* Native Android Material 3 Bottom Navigation Bar */}
        {showBottomNav && (
          <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 py-1.5 px-3">
            <div className="max-w-md mx-auto grid grid-cols-5 items-center justify-items-center">
              
              {/* 1. Self-Test / Home */}
              <button
                type="button"
                onClick={() => navigate('/')}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition ${
                  isSelfActive ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`px-3 py-0.5 rounded-full transition ${isSelfActive ? 'bg-emerald-950/80 border border-emerald-800/50' : ''}`}>
                  <Activity className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {lang === 'sw' ? 'Pima Afya' : 'Self-Test'}
                </span>
              </button>

              {/* 2. AI Doctor */}
              <button
                type="button"
                onClick={() => navigate('/doctor')}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition ${
                  isDoctorActive ? 'text-teal-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`px-3 py-0.5 rounded-full transition ${isDoctorActive ? 'bg-teal-950/80 border border-teal-800/50' : ''}`}>
                  <Bot className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {lang === 'sw' ? 'Daktari AI' : 'AI Doctor'}
                </span>
              </button>

              {/* 3. Nutrition & Twin */}
              <button
                type="button"
                onClick={() => navigate('/food')}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition ${
                  isMealsActive ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`px-3 py-0.5 rounded-full transition ${isMealsActive ? 'bg-amber-950/80 border border-amber-800/50' : ''}`}>
                  <Utensils className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {lang === 'sw' ? 'Chakula' : 'Meals & Twin'}
                </span>
              </button>

              {/* 4. CHP Field Station */}
              <button
                type="button"
                onClick={() => navigate(user ? '/app' : '/login')}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition ${
                  isChpActive ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`px-3 py-0.5 rounded-full transition ${isChpActive ? 'bg-sky-950/80 border border-sky-800/50' : ''}`}>
                  <Users className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {lang === 'sw' ? 'Kitengo CHP' : 'CHP Field'}
                </span>
              </button>

              {/* 5. More & Education */}
              <button
                type="button"
                onClick={() => navigate('/more')}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition ${
                  isMoreActive ? 'text-purple-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`px-3 py-0.5 rounded-full transition ${isMoreActive ? 'bg-purple-950/80 border border-purple-800/50' : ''}`}>
                  <Layers className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {lang === 'sw' ? 'Zaidi' : 'More'}
                </span>
              </button>

            </div>
          </nav>
        )}

        {/* Android Share & Offline Distribution Modal */}
        {showShareModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl text-slate-100 animate-in fade-in slide-in-from-bottom-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                    <Download className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">
                      {lang === 'sw' ? 'Weka PimaVital Kwenye Simu' : 'Install PimaVital Android App'}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {lang === 'sw' ? 'Inafanya kazi bila bando (Offline)' : 'Runs 100% Offline with zero data'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="h-7 w-7 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="py-4 space-y-3.5 text-xs text-slate-300">
                <div className="rounded-2xl bg-emerald-950/50 border border-emerald-800/40 p-3 flex items-start gap-2.5">
                  <Sparkles className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-emerald-300">
                      {lang === 'sw' ? 'Hatua za Kuweka Simuni (Chrome/Android):' : 'How to Install on Android:'}
                    </p>
                    <ol className="list-decimal list-inside text-slate-300 space-y-1 mt-1">
                      <li>{lang === 'sw' ? 'Bofya vitone vitatu (⋮) juu kulia mwa Chrome' : 'Tap the 3 dots (⋮) top right in Chrome'}</li>
                      <li>{lang === 'sw' ? 'Chagua "Install App" au "Add to Home screen"' : 'Select "Install app" or "Add to Home screen"'}</li>
                      <li>{lang === 'sw' ? 'Ikoni ya PimaVital itaonekana kwenye skrini ya simu yako' : 'PimaVital icon will appear on your phone home screen'}</li>
                    </ol>
                  </div>
                </div>

                {/* Instant Share link button */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: 'PimaVital Android App',
                          text: 'PimaVital: Free Offline Cardiometabolic Screening & AI Doctor in Kenya',
                          url: window.location.origin,
                        }).catch(() => {})
                      } else {
                        navigator.clipboard.writeText(window.location.origin)
                        alert(lang === 'sw' ? 'Kiungo kimenakiliwa!' : 'Link copied to clipboard!')
                      }
                    }}
                    className="flex-1 rounded-xl bg-slate-800 hover:bg-slate-700 py-2.5 px-3 flex items-center justify-center gap-1.5 font-semibold text-slate-200 border border-slate-700 active:scale-95 transition"
                  >
                    <Share2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{lang === 'sw' ? 'Shiriki Kiungo' : 'Share App Link'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowShareModal(false)}
                    className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 px-3 flex items-center justify-center font-bold text-white shadow-md active:scale-95 transition"
                  >
                    {lang === 'sw' ? 'Sawa, Nimeelewa' : 'Got it'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
