import { useState, useEffect, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  Bot,
  ChevronRight,
  Download,
  Heart,
  Home,
  Share2,
  Sparkles,
  User,
  Users,
  WifiOff,
  X,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useI18n } from '../i18n/I18nContext'
import { BRAND } from '../brand'
import { ThemeToggle } from './ThemeToggle'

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
  const isHomeActive = location.pathname === '/' || location.pathname === '/dashboard'
  const isScreenActive = location.pathname.startsWith('/screen/new') || location.pathname.startsWith('/screen/result')
  const isDoctorActive = location.pathname.startsWith('/doctor') || location.pathname.startsWith('/coach')
  const isChpActive =
    location.pathname.startsWith('/app') ||
    location.pathname.startsWith('/assess') ||
    location.pathname.startsWith('/members') ||
    location.pathname.startsWith('/find') ||
    location.pathname.startsWith('/supervisor')
  const isProfileActive =
    location.pathname.startsWith('/screen/account') ||
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/register') ||
    isChpActive ||
    location.pathname.startsWith('/more') ||
    location.pathname.startsWith('/saved')

  return (
    <div className="min-h-screen bg-surface text-ink flex justify-center">
      {/* Mobile container - optimized for Android phone viewports up to tablet */}
      <div className="w-full max-w-md min-h-screen bg-canvas flex flex-col shadow-2xl relative border-x border-line">
        
        {/* Android Status & Top App Bar */}
        <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-line px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            
            {/* Left: Back button or App Brand */}
            <div className="flex items-center gap-2.5 min-w-0">
              {onBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  className="min-h-tap min-w-tap rounded-full bg-raised flex items-center justify-center text-ink active:scale-90 hover:bg-line transition"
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
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-primary to-primary-hover flex items-center justify-center text-white shadow-md shadow-black/10 group-active:scale-95 transition">
                    <Heart className="h-4 w-4 fill-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-base tracking-tight text-ink">
                        {BRAND.name.split(' ')[0]} <span className="text-primary-ink">{BRAND.name.split(' ').slice(1).join(' ')}</span>
                      </span>
                      <span className="inline-flex items-center rounded-md bg-primary-soft px-1.5 py-0.5 text-[9px] font-semibold text-primary-ink border border-primary-ink/30">
                        Beta
                      </span>
                    </div>
                  </div>
                </button>
              )}
              
              {title && (
                <div className="min-w-0 flex-1 ml-1">
                  <h1 className="text-sm font-bold text-ink truncate">{title}</h1>
                  {subtitle && <p className="text-[11px] text-muted truncate">{subtitle}</p>}
                </div>
              )}
            </div>

            {/* Right: Actions (Network, Language, Share/Install, Sync) */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Online/Offline Status Pill */}
              <div
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium border ${
                  isOnline
                    ? 'bg-primary-soft border-primary-ink/30 text-primary-ink'
                    : 'bg-accent-soft border-accent/50 text-warn-ink'
                }`}
                title={isOnline ? 'Online — Cloud Sync Active' : 'Offline Mode — Local Dexie Database Active'}
              >
                {isOnline ? (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    <span className="hidden sm:inline">Online</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="h-2.5 w-2.5 text-warn-ink" />
                    <span>Offline</span>
                  </>
                )}
              </div>

              {/* Install / Share APK icon */}
              <button
                type="button"
                onClick={handleInstallPWA}
                className="min-h-tap min-w-tap justify-center px-2.5 rounded-lg bg-primary-soft hover:bg-primary-soft text-primary-ink border border-primary-ink/30 flex items-center gap-1 text-[11px] font-semibold active:scale-95 transition"
                title="Install or Share Android App"
                aria-label={isInstalled ? 'Share' : 'Install'}
              >
                <Download className="h-3 w-3" />
                <span className="hidden xs:inline">{isInstalled ? 'Share' : 'Install'}</span>
              </button>

              <ThemeToggle className="!rounded-lg" />

              {/* Language toggle */}
              <button
                type="button"
                onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')}
                aria-label={lang === 'sw' ? 'SW: badilisha lugha kwenda Kiingereza' : 'EN: switch language to Swahili'}
                className="min-h-tap min-w-tap px-2 rounded-lg bg-raised hover:bg-line text-ink border border-line text-[11px] font-bold active:scale-95 transition"
                title="Badili Lugha / Switch Language"
              >
                {lang === 'sw' ? 'SW' : 'EN'}
              </button>
            </div>
          </div>
        </header>

        {/* Sub-Header Quick Modes Banner (Citizen vs CHP Field Worker) */}
        <div className="bg-surface/60 border-b border-line px-3 py-1.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-muted text-[11px]">
              {lang === 'sw' ? 'Hali ya Programu:' : 'App Mode:'}
            </span>
            <span className="font-semibold text-primary-ink flex items-center gap-1">
              {isChpActive ? (
                <>
                  <Users className="h-3 w-3 text-secondary-ink" />
                  <span className="text-secondary-ink">{lang === 'sw' ? 'Mhudumu wa Afya (CHP)' : 'CHP Health Worker'}</span>
                </>
              ) : (
                <>
                  <User className="h-3 w-3 text-primary-ink" />
                  <span>{lang === 'sw' ? 'Mwananchi (Self-Test)' : 'Citizen Self-Care'}</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isChpActive ? (
              <button
                onClick={() => navigate(user ? '/app' : '/login')}
                className="text-[11px] font-medium text-secondary-ink hover:text-secondary-ink flex items-center gap-0.5 active:scale-95 transition"
              >
                <span>{lang === 'sw' ? 'Ingia kama CHP' : 'CHP Mode'}</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            ) : (
              <button
                onClick={() => navigate('/')}
                className="text-[11px] font-medium text-primary-ink hover:text-primary-ink flex items-center gap-0.5 active:scale-95 transition"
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

        {/* Native Android Material 3 Bottom Navigation Bar (4 Tabs) */}
        {showBottomNav && (
          <nav className="fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-lg border-t border-line py-1.5 px-3">
            <div className="max-w-md mx-auto grid grid-cols-4 items-center justify-items-center">
              
              {/* 1. Home */}
              <button
                type="button"
                onClick={() => navigate('/')}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition ${
                  isHomeActive ? 'text-primary-ink font-bold' : 'text-muted hover:text-ink'
                }`}
              >
                <div className={`px-4 py-0.5 rounded-full transition ${isHomeActive ? 'bg-primary-soft border border-primary-ink/30' : ''}`}>
                  <Home className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {lang === 'sw' ? 'Nyumbani' : 'Home'}
                </span>
              </button>

              {/* 2. Screen */}
              <button
                type="button"
                onClick={() => navigate('/screen/new')}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition ${
                  isScreenActive ? 'text-primary-ink font-bold' : 'text-muted hover:text-ink'
                }`}
              >
                <div className={`px-4 py-0.5 rounded-full transition ${isScreenActive ? 'bg-primary-soft border border-primary-ink/30' : ''}`}>
                  <Activity className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {lang === 'sw' ? 'Pima Afya' : 'Screen'}
                </span>
              </button>

              {/* 3. AI Doctor */}
              <button
                type="button"
                onClick={() => navigate('/doctor')}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition ${
                  isDoctorActive ? 'text-primary-ink font-bold' : 'text-muted hover:text-ink'
                }`}
              >
                <div className={`px-4 py-0.5 rounded-full transition ${isDoctorActive ? 'bg-primary-soft border border-primary-ink/30' : ''}`}>
                  <Bot className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {lang === 'sw' ? 'Kocha' : 'Coach'}
                </span>
              </button>

              {/* 4. Profile / Account */}
              <button
                type="button"
                onClick={() => navigate(user ? '/app' : '/screen/account')}
                className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition ${
                  isProfileActive ? 'text-primary-ink font-bold' : 'text-muted hover:text-ink'
                }`}
              >
                <div className={`px-4 py-0.5 rounded-full transition ${isProfileActive ? 'bg-primary-soft border border-primary-ink/30' : ''}`}>
                  <User className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {lang === 'sw' ? 'Wasifu' : 'Profile'}
                </span>
              </button>

            </div>
          </nav>
        )}

        {/* Android Share & Offline Distribution Modal */}
        {showShareModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
            <div className="w-full max-w-sm bg-surface border border-line rounded-3xl p-5 shadow-2xl text-ink animate-in fade-in slide-in-from-bottom-6">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white">
                    <Download className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-ink">
                      {lang === 'sw' ? `Weka ${BRAND.name} Kwenye Simu` : `Install ${BRAND.name} Android App`}
                    </h3>
                    <p className="text-[11px] text-muted">
                      {lang === 'sw' ? 'Inafanya kazi bila intaneti baada ya kufunguka' : 'Works without internet once loaded'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="h-7 w-7 rounded-full bg-raised flex items-center justify-center text-muted hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="py-4 space-y-3.5 text-xs text-ink">
                <div className="rounded-2xl bg-primary-soft border border-primary-ink/30 p-3 flex items-start gap-2.5">
                  <Sparkles className="h-4 w-4 text-primary-ink shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-primary-ink">
                      {lang === 'sw' ? 'Hatua za Kuweka Simuni (Chrome/Android):' : 'How to Install on Android:'}
                    </p>
                    <ol className="list-decimal list-inside text-ink space-y-1 mt-1">
                      <li>{lang === 'sw' ? 'Bofya vitone vitatu (⋮) juu kulia mwa Chrome' : 'Tap the 3 dots (⋮) top right in Chrome'}</li>
                      <li>{lang === 'sw' ? 'Chagua "Install App" au "Add to Home screen"' : 'Select "Install app" or "Add to Home screen"'}</li>
                      <li>{lang === 'sw' ? `Ikoni ya ${BRAND.name} itaonekana kwenye skrini ya simu yako` : `${BRAND.name} icon will appear on your phone home screen`}</li>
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
                          title: `${BRAND.name} Android App`,
                          text: `${BRAND.name}: Free Offline Cardiometabolic Screening & Health Coach in Kenya`,
                          url: window.location.origin,
                        }).catch(() => {})
                      } else {
                        navigator.clipboard.writeText(window.location.origin)
                        alert(lang === 'sw' ? 'Kiungo kimenakiliwa!' : 'Link copied to clipboard!')
                      }
                    }}
                    className="flex-1 rounded-xl bg-raised hover:bg-line py-2.5 px-3 flex items-center justify-center gap-1.5 font-semibold text-ink border border-line active:scale-95 transition"
                  >
                    <Share2 className="h-3.5 w-3.5 text-primary-ink" />
                    <span>{lang === 'sw' ? 'Shiriki Kiungo' : 'Share App Link'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowShareModal(false)}
                    className="flex-1 rounded-xl bg-primary hover:bg-primary py-2.5 px-3 flex items-center justify-center font-bold text-white shadow-md active:scale-95 transition"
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
