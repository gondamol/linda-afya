import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Activity,
  ArrowRight,
  Bot,
  Calendar,
  ChevronRight,
  Clock,
  History,
  RotateCcw,
  Sparkles,
  User,
  Users,
  Utensils,
  Zap,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { DailyHealthByte } from '../components/DailyHealthByte'
import { useI18n } from '../i18n/I18nContext'
import { useAuth } from '../auth/AuthContext'
import { usePublicSession } from '../auth/usePublicSession'
import { listSelfScreens } from '../db/selfScreen'
import { followupStatus } from '../db/longitudinal'
import type { RiskBand } from '../scoring/perCondition'

const BAND_META: Record<
  RiskBand,
  { bg: string; border: string; text: string; icon: string; labelEn: string; labelSw: string; descEn: string; descSw: string }
> = {
  low: {
    bg: 'from-emerald-950 via-slate-900 to-teal-950',
    border: 'border-emerald-500/50',
    text: 'text-emerald-300',
    icon: '🟢',
    labelEn: 'Low Risk',
    labelSw: 'Hatari Ndogo',
    descEn: 'Metabolic markers are within healthy targets.',
    descSw: 'Vipimo vyako viko kwenye viwango vizuri vya afya.',
  },
  borderline: {
    bg: 'from-yellow-950 via-slate-900 to-amber-950',
    border: 'border-yellow-500/50',
    text: 'text-yellow-300',
    icon: '🟡',
    labelEn: 'Borderline Risk',
    labelSw: 'Hatari ya Wastani',
    descEn: 'Early lifestyle adjustments prevent progression.',
    descSw: 'Mabadiliko ya mapema ya mlo yanazuia matatizo.',
  },
  raised: {
    bg: 'from-amber-950 via-slate-900 to-orange-950',
    border: 'border-amber-500/50',
    text: 'text-amber-300',
    icon: '🟠',
    labelEn: 'Raised Risk',
    labelSw: 'Hatari Imeongezeka',
    descEn: 'Consult a health worker or CHP for follow-up check.',
    descSw: 'Muone mhudumu wa afya kwa uchunguzi zaidi.',
  },
  high: {
    bg: 'from-rose-950 via-slate-900 to-red-950',
    border: 'border-rose-500/60',
    text: 'text-rose-300',
    icon: '🔴',
    labelEn: 'High Risk',
    labelSw: 'Hatari Kubwa',
    descEn: 'Clinical appointment recommended this week.',
    descSw: 'Tembelea kituo cha afya wiki hii kwa matibabu.',
  },
  very_high: {
    bg: 'from-red-950 via-slate-950 to-rose-950',
    border: 'border-red-500/70',
    text: 'text-red-300',
    icon: '🔴',
    labelEn: 'Very High Risk',
    labelSw: 'Hatari Kubwa Sana',
    descEn: 'Immediate clinical evaluation recommended.',
    descSw: 'Tathmini ya dharura ya daktari inahitajika.',
  },
}

function getDaysUntilDue(dueDateStr: string): number {
  const target = new Date(dueDateStr).getTime()
  const now = new Date().getTime()
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24))
}

export function AndroidHome() {
  const { lang } = useI18n()
  const { user: chpUser } = useAuth()
  const { user: publicUser } = usePublicSession()
  const navigate = useNavigate()

  const history = useLiveQuery(() => listSelfScreens(), [], [])
  const latestScreen = history?.[0]
  const due = latestScreen ? followupStatus(latestScreen.next_screen_at) : 'none'

  const daysDue = latestScreen ? getDaysUntilDue(latestScreen.next_screen_at) : 0
  const latestBand = latestScreen?.worst_band ? BAND_META[latestScreen.worst_band] : null

  return (
    <AndroidShell>
      <div className="p-4 space-y-4 text-slate-100 pb-20">
        
        {/* User Greeting Bar */}
        <div className="flex items-center justify-between pt-1 px-1">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-emerald-950 border border-emerald-700/60 flex items-center justify-center text-emerald-400 font-black text-sm">
              {publicUser?.email ? '📧' : chpUser ? '🩺' : '👤'}
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>
                  {publicUser?.email
                    ? `${lang === 'sw' ? 'Habari' : 'Welcome'}, ${publicUser.email.split('@')[0]}`
                    : chpUser
                    ? `${lang === 'sw' ? 'Afisa' : 'CHP'}: ${chpUser.name}`
                    : (lang === 'sw' ? 'Wasifu Wangu wa Afya' : 'My Health Profile')}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                {latestScreen
                  ? (lang === 'sw' ? `Vipimo vya mwisho: ${latestScreen.created_at.slice(0, 10)}` : `Last screened: ${latestScreen.created_at.slice(0, 10)}`)
                  : (lang === 'sw' ? 'Bado hujapima afya' : 'No screening recorded yet')}
              </span>
            </div>
          </div>

          <Link
            to={chpUser ? '/app' : '/screen/account'}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1"
          >
            <User className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">{lang === 'sw' ? 'Akaunti' : 'Account'}</span>
          </Link>
        </div>

        {/* 1. Personalized Health Status Hero Card (or First Screen Prompt) */}
        {latestScreen && latestBand ? (
          <div className={`rounded-3xl bg-gradient-to-br ${latestBand.bg} p-5 border ${latestBand.border} shadow-2xl relative overflow-hidden`}>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-black/40 border border-white/20 uppercase tracking-wider text-white">
                <span>{latestBand.icon}</span>
                <span>{lang === 'sw' ? latestBand.labelSw : latestBand.labelEn}</span>
              </span>

              {/* Countdown badge */}
              <div className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-slate-950/70 border border-slate-800 text-slate-300">
                <Clock className="h-3 w-3 text-emerald-400" />
                <span>
                  {due === 'overdue'
                    ? (lang === 'sw' ? 'Imechelewa!' : 'Overdue')
                    : daysDue > 0
                    ? (lang === 'sw' ? `Siku ${daysDue} zimebaki` : `Due in ${daysDue} days`)
                    : (lang === 'sw' ? 'Leo!' : 'Due today')}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-1">
              <h2 className="text-xl font-black text-white tracking-tight">
                {lang === 'sw' ? latestBand.descSw : latestBand.descEn}
              </h2>
              <div className="flex flex-wrap gap-2 text-xs text-slate-300 pt-1">
                <span className="bg-black/30 px-2 py-0.5 rounded-lg">FINDRISC: {latestScreen.findrisc_score} pts</span>
                <span className="bg-black/30 px-2 py-0.5 rounded-lg">CVD: {latestScreen.cvd_colour}</span>
                {latestScreen.sbp && latestScreen.dbp && (
                  <span className="bg-black/30 px-2 py-0.5 rounded-lg">BP: {latestScreen.sbp}/{latestScreen.dbp}</span>
                )}
              </div>
            </div>

            {/* Prominent Action Buttons */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate(`/screen/result/${latestScreen.id}`)}
                className="py-3 px-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
              >
                <span>{lang === 'sw' ? 'Tazama Matokeo' : 'View Full Report'}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/screen/new')}
                className="py-3 px-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{lang === 'sw' ? 'Pima Tena Sasa' : 'Update Numbers'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* First-Time User Prompt */
          <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 p-5 border border-emerald-500/40 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-700/60 text-[11px] font-bold text-emerald-300">
                <Sparkles className="h-3 w-3 text-emerald-400" />
                {lang === 'sw' ? 'Uchunguzi wa Bure' : 'Free 3-Minute Screening'}
              </span>
              <span className="text-[11px] text-slate-400">100% Offline</span>
            </div>

            <h2 className="mt-3 text-xl font-black text-white tracking-tight leading-snug">
              {lang === 'sw'
                ? 'Jua Hatari Yako ya Kisukari na Shinikizo la Damu'
                : 'Check Your Heart & Diabetes Risk Score in Minutes'}
            </h2>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
              {lang === 'sw'
                ? 'Pata alama yako ya FINDRISC na WHO CVD bila vipimo vya damu maabara, kisha uone mwongozo wa vyakula na daktari wa AI.'
                : 'Take your first 3-minute risk screening to unlock your personalized health score, African diet guide, & AI doctor advice.'}
            </p>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => navigate('/screen/new')}
                className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-950/80 active:scale-[0.98] transition"
              >
                <Activity className="h-5 w-5" />
                <span>{lang === 'sw' ? 'Anza Uchunguzi wa Bure' : 'Start Free 3-Min Screening'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Daily High-Impact Clinical Health Byte */}
        <DailyHealthByte />

        {/* 2. Action Chips / Quick Shortcuts Row (Horizontal Scroll on Mobile) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {lang === 'sw' ? 'Huduma za Haraka' : 'Quick Actions'}
            </h3>
            <span className="text-[11px] text-slate-500">{lang === 'sw' ? 'Telezesha' : 'Swipe'}</span>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4">
            
            {/* Chip 1: African Meal Analyzer */}
            <button
              type="button"
              onClick={() => navigate('/food')}
              className="min-w-[155px] p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 active:scale-95 transition flex flex-col justify-between text-left shrink-0 shadow-sm"
            >
              <div className="h-8 w-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center mb-2">
                <Utensils className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-white">
                  {lang === 'sw' ? '🥘 Vyakula vya Asili' : '🥘 Meal Analyzer'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'sw' ? 'Ugali, Chapati, Githeri' : 'Kenyan food glycemic load'}
                </p>
              </div>
            </button>

            {/* Chip 2: AI Doctor Navigator */}
            <button
              type="button"
              onClick={() => navigate('/doctor')}
              className="min-w-[155px] p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-teal-500/50 active:scale-95 transition flex flex-col justify-between text-left shrink-0 shadow-sm"
            >
              <div className="h-8 w-8 rounded-xl bg-teal-500/15 text-teal-400 flex items-center justify-center mb-2">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-white">
                  {lang === 'sw' ? '🤖 Daktari wa AI' : '🤖 Dr. PimaVital AI'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'sw' ? 'Endocrinology 24/7' : 'Clinical triage & tips'}
                </p>
              </div>
            </button>

            {/* Chip 3: Metabolic Twin Simulator */}
            <button
              type="button"
              onClick={() => navigate('/twin')}
              className="min-w-[155px] p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 active:scale-95 transition flex flex-col justify-between text-left shrink-0 shadow-sm"
            >
              <div className="h-8 w-8 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mb-2">
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-white">
                  {lang === 'sw' ? '🧬 Pacha wa Mwili' : '🧬 Metabolic Twin'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'sw' ? 'Tazama miaka 10 mbele' : '10-year CVD trajectory'}
                </p>
              </div>
            </button>

            {/* Chip 4: 30-Day BP Plan */}
            <button
              type="button"
              onClick={() => navigate('/plan')}
              className="min-w-[155px] p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 active:scale-95 transition flex flex-col justify-between text-left shrink-0 shadow-sm"
            >
              <div className="h-8 w-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-2">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-white">
                  {lang === 'sw' ? '📅 Mpango wa Siku 30' : '📅 30-Day Protocol'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'sw' ? 'Kurudisha nyuma BP' : 'Hypertension remission'}
                </p>
              </div>
            </button>

            {/* Chip 5: Health Library */}
            <button
              type="button"
              onClick={() => navigate('/library')}
              className="min-w-[155px] p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/50 active:scale-95 transition flex flex-col justify-between text-left shrink-0 shadow-sm"
            >
              <div className="h-8 w-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center mb-2">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-white">
                  {lang === 'sw' ? '📚 Maktaba ya Afya' : '📚 Health Library'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'sw' ? 'Miongozo ya WHO' : 'WHO guidelines in EN/SW'}
                </p>
              </div>
            </button>

          </div>
        </div>

        {/* 3. Recent Screening History summary (if screened) */}
        {history && history.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-emerald-400" />
                <span>{lang === 'sw' ? 'Historia ya Vipimo' : 'Screening History'}</span>
              </h3>
              <span className="text-[11px] text-slate-500">{history.length} {lang === 'sw' ? 'rekodi' : 'tests'}</span>
            </div>

            <div className="space-y-2">
              {history.slice(0, 3).map((item) => {
                const b = BAND_META[item.worst_band] || BAND_META.low
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(`/screen/result/${item.id}`)}
                    className="w-full p-3 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 flex items-center justify-between text-left active:scale-98 transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-base">{b.icon}</span>
                      <div>
                        <div className="text-xs font-bold text-white">
                          {lang === 'sw' ? b.labelSw : b.labelEn} • {item.findrisc_score} pts
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.created_at.slice(0, 10)} {item.sbp && item.dbp ? `• BP ${item.sbp}/${item.dbp}` : ''}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* 4. CHP Field Station Card */}
        <div className="rounded-2xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 p-4 border border-sky-800/40 space-y-3 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">
                  {lang === 'sw' ? 'Kitengo cha Mhudumu wa Afya (CHP)' : 'CHP Household Field Station'}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {lang === 'sw' ? 'Sajili na upime wananchi vijijini bila mtandao' : 'Household screening, offline registry & sync queue'}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => navigate(chpUser ? '/app' : '/login')}
              className="w-full py-2.5 px-3 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 text-sky-200 border border-sky-500/30 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <span>{chpUser ? (lang === 'sw' ? 'Fungua Dashibodi ya CHP' : 'Open CHP Station') : (lang === 'sw' ? 'Ingia kama Mhudumu (CHP Login)' : 'CHP Field Worker Login')}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

      </div>
    </AndroidShell>
  )
}
