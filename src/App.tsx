import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { ProtectedRoute } from './components/ProtectedRoute'
import { OfflineQueueToast } from './components/OfflineQueueToast'
import { AndroidHome } from './pages/AndroidHome'
import { Welcome } from './pages/Welcome'
import { useAuth } from './auth/AuthContext'
import { usePublicSession } from './auth/usePublicSession'
import { listSelfScreens } from './db/selfScreen'
import { SelfScreen } from './pages/SelfScreen'
import { SelfResult } from './pages/SelfResult'
import { BRAND } from './brand'
import { RequireAccount } from './auth/RequireAccount'
import { accountsRequired, hasRememberedAccount } from './auth/accountGate'

// Route-level code splitting: only the home + self-screening path ships in the
// entry chunk; everything else loads on demand. All chunks are still precached
// by the service worker, so every route keeps working offline after first load.
function page<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) {
  return lazy(() => load().then((m) => ({ default: m[name] })))
}
const DoctorNavigator = page(() => import('./pages/DoctorNavigator'), 'DoctorNavigator')
const AfricanMealAnalyzer = page(() => import('./pages/AfricanMealAnalyzer'), 'AfricanMealAnalyzer')
const MetabolicTwin = page(() => import('./pages/MetabolicTwin'), 'MetabolicTwin')
const LifestylePlan = page(() => import('./pages/LifestylePlan'), 'LifestylePlan')
const SelfAccount = page(() => import('./pages/SelfAccount'), 'SelfAccount')
const MyProfile = page(() => import('./pages/MyProfile'), 'MyProfile')
const Assess = page(() => import('./pages/Assess'), 'Assess')
const Dashboard = page(() => import('./pages/Dashboard'), 'Dashboard')
const Find = page(() => import('./pages/Find'), 'Find')
const MemberList = page(() => import('./pages/MemberList'), 'MemberList')
const MemberDetail = page(() => import('./pages/MemberDetail'), 'MemberDetail')
const EditMember = page(() => import('./pages/EditMember'), 'EditMember')
const Learn = page(() => import('./pages/Learn'), 'Learn')
const LearnTopic = page(() => import('./pages/LearnTopic'), 'LearnTopic')
const PublicLibrary = page(() => import('./pages/PublicLibrary'), 'PublicLibrary')
const PublicTopic = page(() => import('./pages/PublicTopic'), 'PublicTopic')
const Login = page(() => import('./pages/Login'), 'Login')
const Register = page(() => import('./pages/Register'), 'Register')
const Saved = page(() => import('./pages/Saved'), 'Saved')
const More = page(() => import('./pages/More'), 'More')
const DangerCheck = page(() => import('./pages/DangerCheck'), 'DangerCheck')
const ReferralNoteView = page(() => import('./pages/ReferralNoteView'), 'ReferralNoteView')
const DangerSelfCheck = page(() => import('./pages/DangerSelfCheck'), 'DangerSelfCheck')
// Research prototype (feature flag, off by default): src/labs/rdt-reader/README.md
const RdtReaderPage = page(() => import('./labs/rdt-reader/RdtReaderPage'), 'RdtReaderPage')
const SupervisorDashboard = page(() => import('./pages/SupervisorDashboard'), 'SupervisorDashboard')
// Public programme site (funders, partners, counties), ported from afya-risk.
const Landing = page(() => import('./pages/site/Landing'), 'Landing')
const Science = page(() => import('./pages/site/Science'), 'Science')
const Approach = page(() => import('./pages/site/Approach'), 'Approach')
const Team = page(() => import('./pages/site/Team'), 'Team')
const Insights = page(() => import('./pages/site/Insights'), 'Insights')
const DocsHub = page(() => import('./pages/site/Docs'), 'DocsHub')
const DocsTopic = page(() => import('./pages/site/Docs'), 'DocsTopic')

function Protected({ children, roles }: { children: React.ReactNode; roles?: ('chp' | 'supervisor' | 'admin')[] }) {
  return <ProtectedRoute roles={roles}>{children}</ProtectedRoute>
}

/** Opened as an installed app (home-screen icon) rather than in a browser tab. */
function isInstalledApp(): boolean {
  if (typeof window === 'undefined') return false
  const nav = window.navigator as Navigator & { standalone?: boolean }
  return Boolean(window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone)
}

/** How long to wait for the on-device database before treating the visitor as new. */
const LOCAL_DB_WAIT_MS = 1500

/**
 * Root gateway:
 * - signed-in people get the app home (when accounts are required, only them;
 *   without account support, anyone who has screened before too);
 * - first-time visitors in a browser get the public site;
 * - first-time visitors who opened the installed app get the app welcome.
 * If the on-device database is slow or unavailable, the visitor is treated as new
 * instead of waiting on a spinner.
 */
function HomeGateway() {
  const { user: chpUser } = useAuth()
  const { user: publicUser, ready: publicReady } = usePublicSession()
  const screens = useLiveQuery(() => listSelfScreens(), [], null)
  const [waitedTooLong, setWaitedTooLong] = useState(false)

  useEffect(() => {
    const id = window.setTimeout(() => setWaitedTooLong(true), LOCAL_DB_WAIT_MS)
    return () => window.clearTimeout(id)
  }, [])

  if (publicUser || chpUser) return <AndroidHome />
  if (accountsRequired()) {
    // Accounts are required: only people who have signed in get the app home.
    if (hasRememberedAccount()) return <AndroidHome />
    if (!publicReady && !waitedTooLong) return <GatewaySpinner />
    return isInstalledApp() ? <Welcome /> : <Landing />
  }
  if (screens !== null && screens.length > 0) return <AndroidHome />

  if (screens === null && !waitedTooLong) return <GatewaySpinner />

  return isInstalledApp() ? <Welcome /> : <Landing />
}

function GatewaySpinner() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center text-muted text-sm">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 rounded-full border-2 border-primary-ink border-t-transparent animate-spin" />
        <span className="text-xs text-muted">{BRAND.name}...</span>
      </div>
    </div>
  )
}

function RouteFallback() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-screen items-center justify-center text-sm text-muted">
      Loading…
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <OfflineQueueToast />
      <Routes>
        {/* Linda Afya Android Mobile Root */}
        <Route path="/" element={<HomeGateway />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/dashboard" element={<RequireAccount><AndroidHome /></RequireAccount>} />
        <Route path="/screen" element={<Navigate to="/" replace />} />
        <Route path="/screen/new" element={<RequireAccount><SelfScreen /></RequireAccount>} />
        <Route path="/screen/result/:id" element={<RequireAccount><SelfResult /></RequireAccount>} />
        <Route path="/screen/account" element={<SelfAccount />} />
        <Route path="/me" element={<RequireAccount><MyProfile /></RequireAccount>} />
        <Route path="/screen/danger" element={<DangerSelfCheck />} />
        <Route path="/labs/rdt" element={<RdtReaderPage />} />
      
        {/* AI Doctor Clinical Navigator */}
        <Route path="/doctor" element={<RequireAccount><DoctorNavigator /></RequireAccount>} />
        <Route path="/coach" element={<RequireAccount><DoctorNavigator /></RequireAccount>} />

        {/* Nutrition & lifestyle */}
        <Route path="/food" element={<RequireAccount><AfricanMealAnalyzer /></RequireAccount>} />
        <Route path="/twin" element={<RequireAccount><MetabolicTwin /></RequireAccount>} />
        <Route path="/plan" element={<RequireAccount><LifestylePlan /></RequireAccount>} />

        {/* Public programme site */}
        <Route path="/about" element={<Landing />} />
        <Route path="/science" element={<Science />} />
        <Route path="/approach" element={<Approach />} />
        <Route path="/team" element={<Team />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/docs" element={<DocsHub />} />
        <Route path="/docs/:topicId" element={<DocsTopic />} />

        {/* Health Education Library */}
        <Route path="/library" element={<PublicLibrary />} />
        <Route path="/library/:topicId" element={<PublicTopic />} />

        {/* CHP Community Health Promoter Station */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/app" element={<Protected><Dashboard /></Protected>} />
        <Route path="/find" element={<Protected><Find /></Protected>} />
        <Route path="/assess" element={<Protected><Assess /></Protected>} />
        <Route path="/assess/:memberId" element={<Protected><Assess /></Protected>} />
        <Route path="/saved" element={<Protected><Saved /></Protected>} />
        <Route path="/members" element={<Protected><MemberList /></Protected>} />
        <Route path="/member/:memberId" element={<Protected><MemberDetail /></Protected>} />
        <Route path="/member/:memberId/edit" element={<Protected><EditMember /></Protected>} />
        <Route path="/danger-check/:memberId" element={<Protected><DangerCheck /></Protected>} />
        <Route path="/referral/:checkId" element={<Protected><ReferralNoteView /></Protected>} />
        <Route path="/learn" element={<Protected><Learn /></Protected>} />
        <Route path="/learn/:topicId" element={<Protected><LearnTopic /></Protected>} />
        <Route path="/more" element={<Protected><More /></Protected>} />
        <Route
          path="/supervisor"
          element={
            <Protected roles={['supervisor', 'admin']}>
              <SupervisorDashboard />
            </Protected>
          }
        />
      
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

