import { Navigate, Route, Routes } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { ProtectedRoute } from './components/ProtectedRoute'
import { OfflineQueueToast } from './components/OfflineQueueToast'
import { AndroidHome } from './pages/AndroidHome'
import { Welcome } from './pages/Welcome'
import { DoctorNavigator } from './pages/DoctorNavigator'
import { AfricanMealAnalyzer } from './pages/AfricanMealAnalyzer'
import { MetabolicTwin } from './pages/MetabolicTwin'
import { ReversalPlan } from './pages/ReversalPlan'
import { SelfScreen } from './pages/SelfScreen'
import { SelfResult } from './pages/SelfResult'
import { SelfAccount } from './pages/SelfAccount'
import { Assess } from './pages/Assess'
import { Dashboard } from './pages/Dashboard'
import { Find } from './pages/Find'
import { MemberList } from './pages/MemberList'
import { MemberDetail } from './pages/MemberDetail'
import { EditMember } from './pages/EditMember'
import { Learn } from './pages/Learn'
import { LearnTopic } from './pages/LearnTopic'
import { PublicLibrary } from './pages/PublicLibrary'
import { PublicTopic } from './pages/PublicTopic'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Saved } from './pages/Saved'
import { More } from './pages/More'
import { SupervisorDashboard } from './pages/SupervisorDashboard'
import { useAuth } from './auth/AuthContext'
import { usePublicSession } from './auth/usePublicSession'
import { listSelfScreens } from './db/selfScreen'

function Protected({ children, roles }: { children: React.ReactNode; roles?: ('chp' | 'supervisor' | 'admin')[] }) {
  return <ProtectedRoute roles={roles}>{children}</ProtectedRoute>
}

/** Root Gateway: Routes first-time visitors to Welcome and returning/screened/logged-in users to AndroidHome Dashboard */
function HomeGateway() {
  const { user: chpUser } = useAuth()
  const { user: publicUser } = usePublicSession()
  const screens = useLiveQuery(() => listSelfScreens(), [], null)

  // Loading state while checking local DB
  if (screens === null) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
          <span className="text-xs text-slate-500">PimaVital...</span>
        </div>
      </div>
    )
  }

  // If user has screened before, or is authenticated (public or CHP), show the personalized Dashboard
  if (screens.length > 0 || publicUser || chpUser) {
    return <AndroidHome />
  }

  // First time visitor with no local data
  return <Welcome />
}

export default function App() {
  return (
    <>
      <OfflineQueueToast />
      <Routes>
        {/* PimaVital Android Mobile Root */}
      <Route path="/" element={<HomeGateway />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/dashboard" element={<AndroidHome />} />
      <Route path="/screen" element={<Navigate to="/" replace />} />
      <Route path="/screen/new" element={<SelfScreen />} />
      <Route path="/screen/result/:id" element={<SelfResult />} />
      <Route path="/screen/account" element={<SelfAccount />} />
      
      {/* AI Doctor Clinical Navigator */}
      <Route path="/doctor" element={<DoctorNavigator />} />
      <Route path="/coach" element={<DoctorNavigator />} />

      {/* Nutrition & Metabolic Reversal */}
      <Route path="/food" element={<AfricanMealAnalyzer />} />
      <Route path="/twin" element={<MetabolicTwin />} />
      <Route path="/plan" element={<ReversalPlan />} />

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
    </>
  )
}

