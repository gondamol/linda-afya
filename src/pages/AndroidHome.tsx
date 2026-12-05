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
import { du } from '../i18n/dangerUi'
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
    bg: 'from-primary-soft via-surface to-primary-soft',
    border: 'border-primary-ink/30',
    text: 'text-primary-ink',
    icon: '🟢',
    labelEn: 'Low Risk',
    labelSw: 'Hatari Ndogo',
    descEn: 'Metabolic markers are within healthy targets.',
    descSw: 'Vipimo vyako viko kwenye viwango vizuri vya afya.',
  },
  borderline: {
    bg: 'from-accent-soft via-surface to-accent-soft',
    border: 'border-accent/50',
    text: 'text-warn-ink',
    icon: '🟡',
    labelEn: 'Borderline Risk',
    labelSw: 'Hatari ya Wastani',
    descEn: 'Early lifestyle adjustments prevent progression.',
    descSw: 'Mabadiliko ya mapema ya mlo yanazuia matatizo.',
  },
  raised: {
    bg: 'from-accent-soft via-surface to-risk-high/10',
    border: 'border-accent/50',
    text: 'text-warn-ink',
    icon: '🟠',
    labelEn: 'Raised Risk',
    labelSw: 'Hatari Imeongezeka',
    descEn: 'Consult a health worker or CHP for follow-up check.',
    descSw: 'Muone mhudumu wa afya kwa uchunguzi zaidi.',
  },
  high: {
    bg: 'from-risk-urgent/10 via-surface to-risk-urgent/10',
    border: 'border-risk-urgent/50',
    text: 'text-risk-urgent-ink',
    icon: '🔴',
    labelEn: 'High Risk',
    labelSw: 'Hatari Kubwa',
    descEn: 'Clinical appointment recommended this week.',
    descSw: 'Tembelea kituo cha afya wiki hii kwa matibabu.',
  },
  very_high: {
    bg: 'from-risk-urgent/10 via-canvas to-risk-urgent/10',
    border: 'border-risk-urgent/50',
    text: 'text-risk-urgent-ink',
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
      <div className="p-3 sm:p-4 space-y-3 sm:space-y-3.5 text-ink pb-20 max-w-5xl mx-auto">
        <h1 className="sr-only">{lang === 'sw' ? 'Afya yangu' : 'My health'}</h1>
        
        {/* User Greeting Bar */}
        <div className="flex items-center justify-between pt-0.5 px-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8.5 w-8.5 sm:h-9 sm:w-9 rounded-full bg-primary-soft border border-primary-ink/30 flex items-center justify-center text-primary-ink font-black text-xs sm:text-sm shrink-0">
              {publicUser?.email ? '📧' : chpUser ? '🩺' : '👤'}
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-ink flex items-center gap-1.5 truncate">
                <span>
                  {publicUser?.email
                    ? `${lang === 'sw' ? 'Habari' : 'Welcome'}, ${publicUser.email.split('@')[0]}`
                    : chpUser
                    ? `${lang === 'sw' ? 'Afisa' : 'CHP'}: ${chpUser.name}`
                    : (lang === 'sw' ? 'Wasifu Wangu wa Afya' : 'My Health Profile')}
                </span>
              </div>
              <span className="text-[10.5px] sm:text-[11px] text-muted block truncate">
                {latestScreen
                  ? (lang === 'sw' ? `Vipimo vya mwisho: ${latestScreen.created_at.slice(0, 10)}` : `Last screened: ${latestScreen.created_at.slice(0, 10)}`)
                  : (lang === 'sw' ? 'Bado hujapima afya' : 'No screening recorded yet')}
              </span>
            </div>
          </div>

          <Link
            to={chpUser ? '/app' : '/screen/account'}
            aria-label={lang === 'sw' ? 'Akaunti' : 'Account'}
            className="min-h-tap min-w-tap justify-center p-1.5 sm:p-2 rounded-xl bg-surface border border-line text-ink hover:text-ink text-xs font-semibold flex items-center gap-1 shrink-0 active:scale-95 transition"
          >
            <User className="h-3.5 w-3.5 text-primary-ink" />
            <span className="hidden sm:inline">{lang === 'sw' ? 'Akaunti' : 'Account'}</span>
          </Link>
        </div>

        {/* Primary Row: Personalized Risk Status & Daily Health Byte */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-3.5 items-stretch">
          
          {/* 1. Personalized Health Status Hero Card (or First Screen Prompt) */}
          {latestScreen && latestBand ? (
            <div className={`rounded-2xl sm:rounded-3xl bg-gradient-to-br ${latestBand.bg} p-4 sm:p-4.5 border ${latestBand.border} shadow-xl relative overflow-hidden flex flex-col justify-between`}>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs font-black bg-surface/70 border border-line uppercase tracking-wider text-ink">
                    <span>{latestBand.icon}</span>
                    <span>{lang === 'sw' ? latestBand.labelSw : latestBand.labelEn}</span>
                  </span>

                  {/* Countdown badge */}
                  <div className="flex items-center gap-1 text-[11px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-canvas border border-line text-ink">
                    <Clock className="h-3 w-3 text-primary-ink" />
                    <span>
                      {due === 'overdue'
                        ? (lang === 'sw' ? 'Imechelewa!' : 'Overdue')
                        : daysDue > 0
                        ? (lang === 'sw' ? `Siku ${daysDue} zimebaki` : `Due in ${daysDue} d`)
                        : (lang === 'sw' ? 'Leo!' : 'Due today')}
                    </span>
                  </div>
                </div>

                <div className="mt-3 sm:mt-3.5 space-y-1">
                  <h2 className="text-lg sm:text-xl font-black text-ink tracking-tight leading-snug">
                    {lang === 'sw' ? latestBand.descSw : latestBand.descEn}
                  </h2>
                  <div className="flex flex-wrap gap-1.5 text-[11px] sm:text-xs text-ink pt-0.5">
                    <span className="bg-surface/70 text-ink px-2 py-0.5 rounded-md font-semibold">FINDRISC: {latestScreen.findrisc_score} pts</span>
                    <span className="bg-surface/70 text-ink px-2 py-0.5 rounded-md font-semibold">CVD: {latestScreen.cvd_colour}</span>
                    {latestScreen.sbp && latestScreen.dbp && (
                      <span className="bg-surface/70 text-ink px-2 py-0.5 rounded-md font-semibold">BP: {latestScreen.sbp}/{latestScreen.dbp}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Prominent Action Buttons */}
              <div className="mt-3.5 sm:mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/screen/result/${latestScreen.id}`)}
                  className="py-2.5 px-2.5 rounded-xl sm:rounded-2xl bg-surface/15 hover:bg-surface/25 text-ink font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition"
                >
                  <span className="truncate">{lang === 'sw' ? 'Tazama Matokeo' : 'Full Report'}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/screen/new')}
                  className="py-2.5 px-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-primary to-primary-hover hover:from-primary hover:to-primary-hover text-white font-black text-xs flex items-center justify-center gap-1 shadow-md active:scale-95 transition"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{lang === 'sw' ? 'Pima Tena' : 'Re-screen'}</span>
                </button>
              </div>
            </div>
          ) : (
            /* First-Time User Prompt */
            <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-primary-soft via-surface to-primary-soft p-4 sm:p-4.5 border border-primary-ink/30 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-soft border border-primary-ink/30 text-[10.5px] sm:text-[11px] font-bold text-primary-ink">
                    <Sparkles className="h-3 w-3 text-primary-ink" />
                    {lang === 'sw' ? 'Uchunguzi wa Bure' : 'Free 3-Min Check'}
                  </span>
                  <span className="text-[10.5px] sm:text-[11px] text-muted">{lang === 'sw' ? 'Bila intaneti' : 'Works offline'}</span>
                </div>

                <h2 className="mt-2.5 text-base sm:text-lg font-black text-ink tracking-tight leading-snug">
                  {lang === 'sw'
                    ? 'Jua Hatari Yako ya Kisukari na Shinikizo la Damu'
                    : 'Check Your Heart & Diabetes Risk Score in 3 Minutes'}
                </h2>
                <p className="mt-1 text-[11.5px] sm:text-xs text-ink leading-relaxed">
                  {lang === 'sw'
                    ? 'Pata alama yako ya FINDRISC na WHO CVD bila vipimo vya damu maabara, kisha uone mwongozo wa vyakula na taarifa za afya.'
                    : 'Get your FINDRISC and WHO heart-risk score without a blood test, plus meal guidance and health information.'}
                </p>
              </div>

              <div className="mt-3.5 sm:mt-4">
                <button
                  type="button"
                  onClick={() => navigate('/screen/new')}
                  className="w-full py-3 px-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-primary via-primary to-primary-hover hover:from-primary hover:to-primary-hover text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-black/10 active:scale-[0.98] transition"
                >
                  <Activity className="h-4.5 w-4.5" />
                  <span>{lang === 'sw' ? 'Anza Uchunguzi wa Bure' : 'Start Free 3-Min Screening'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Daily High-Impact Clinical Health Byte */}
          <DailyHealthByte className="h-full flex flex-col justify-between" />
        </div>

        {/* Danger-sign self-check: always one tap from home. */}
        <button
          type="button"
          onClick={() => navigate('/screen/danger')}
          className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-risk-urgent/50 bg-risk-urgent/10 px-4 py-3 text-sm font-bold text-risk-urgent-ink active:scale-[0.98] transition"
        >
          🚨 {du('self_cta', lang)}
        </button>

        {/* 2. High-Value Personalized Tools & Quick Services (Optimized 2-Col/3-Col CSS Grid) */}
        <div className="space-y-2 pt-0.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary-ink" />
              <span>{lang === 'sw' ? 'Huduma Zako Binafsi' : 'Personalized Health Tools'}</span>
            </h3>
            <span className="text-[10.5px] text-muted font-medium">
              {lang === 'sw' ? 'Vipengele 5 vya Bure' : '5 Core Tools'}
            </span>
          </div>

          {/* Responsive CSS Grid ensuring all personalized cards are visible even on small viewports */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-2.5">
            
            {/* Card 1: African Meal Analyzer */}
            <button
              type="button"
              onClick={() => navigate('/food')}
              className="p-3 sm:p-3.5 rounded-2xl bg-surface/90 border border-line hover:border-accent/50 active:scale-[0.98] transition flex flex-col justify-between text-left shadow-sm group min-h-[108px] sm:min-h-[120px]"
            >
              <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-accent-soft text-warn-ink flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
                <Utensils className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-[13px] text-ink flex items-center gap-1">
                  <span>🥘</span>
                  <span className="truncate">{lang === 'sw' ? 'Vyakula vya Asili' : 'Meal Analyzer'}</span>
                </h4>
                <p className="text-[10px] sm:text-[10.5px] text-muted mt-0.5 line-clamp-2">
                  {lang === 'sw' ? 'Ugali, Chapati, Githeri' : 'African glycemic guide'}
                </p>
              </div>
            </button>

            {/* Card 2: AI Doctor Navigator */}
            <button
              type="button"
              onClick={() => navigate('/doctor')}
              className="p-3 sm:p-3.5 rounded-2xl bg-surface/90 border border-line hover:border-primary-ink/30 active:scale-[0.98] transition flex flex-col justify-between text-left shadow-sm group min-h-[108px] sm:min-h-[120px]"
            >
              <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-primary-soft text-primary-ink flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
                <Bot className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-[13px] text-ink flex items-center gap-1">
                  <span>🤖</span>
                  <span className="truncate">{lang === 'sw' ? 'Kocha wa Afya' : 'Health Coach'}</span>
                </h4>
                <p className="text-[10px] sm:text-[10.5px] text-muted mt-0.5 line-clamp-2">
                  {lang === 'sw' ? 'Taarifa za afya, si utambuzi' : 'Health information, not a diagnosis'}
                </p>
              </div>
            </button>

            {/* Card 3: Metabolic Twin Simulator */}
            <button
              type="button"
              onClick={() => navigate('/twin')}
              className="p-3 sm:p-3.5 rounded-2xl bg-surface/90 border border-line hover:border-secondary-ink/30 active:scale-[0.98] transition flex flex-col justify-between text-left shadow-sm group min-h-[108px] sm:min-h-[120px]"
            >
              <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-secondary/10 text-secondary-ink flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
                <Zap className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-[13px] text-ink flex items-center gap-1">
                  <span>🧬</span>
                  <span className="truncate">{lang === 'sw' ? 'Pacha wa Mwili' : 'Metabolic Twin'}</span>
                </h4>
                <p className="text-[10px] sm:text-[10.5px] text-muted mt-0.5 line-clamp-2">
                  {lang === 'sw' ? 'Tazama miaka 10 mbele' : '10-yr CVD trajectory'}
                </p>
              </div>
            </button>

            {/* Card 4: 30-Day BP Plan */}
            <button
              type="button"
              onClick={() => navigate('/plan')}
              className="p-3 sm:p-3.5 rounded-2xl bg-surface/90 border border-line hover:border-primary-ink/30 active:scale-[0.98] transition flex flex-col justify-between text-left shadow-sm group min-h-[108px] sm:min-h-[120px]"
            >
              <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-primary-soft text-primary-ink flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
                <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-[13px] text-ink flex items-center gap-1">
                  <span>📅</span>
                  <span className="truncate">{lang === 'sw' ? 'Mpango wa Siku 30' : '30-Day Plan'}</span>
                </h4>
                <p className="text-[10px] sm:text-[10.5px] text-muted mt-0.5 line-clamp-2">
                  {lang === 'sw' ? 'Tabia za kila siku' : 'Everyday healthy habits'}
                </p>
              </div>
            </button>

            {/* Card 5: Health Library */}
            <button
              type="button"
              onClick={() => navigate('/library')}
              className="p-3 sm:p-3.5 rounded-2xl bg-surface/90 border border-line hover:border-secondary-ink/30 active:scale-[0.98] transition flex flex-col justify-between text-left shadow-sm group min-h-[108px] sm:min-h-[120px] col-span-2 sm:col-span-1"
            >
              <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-secondary/10 text-secondary-ink flex items-center justify-center mb-1.5 group-hover:scale-105 transition">
                <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-[13px] text-ink flex items-center gap-1">
                  <span>📚</span>
                  <span className="truncate">{lang === 'sw' ? 'Maktaba ya Afya' : 'Health Library'}</span>
                </h4>
                <p className="text-[10px] sm:text-[10.5px] text-muted mt-0.5 line-clamp-2">
                  {lang === 'sw' ? 'Miongozo ya WHO/MoH' : 'WHO clinical evidence'}
                </p>
              </div>
            </button>

          </div>
        </div>

        {/* 3. Recent Screening History summary (if screened) */}
        {history && history.length > 0 && (
          <div className="space-y-2 pt-0.5">
            <div className="flex items-center justify-between px-0.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-primary-ink" />
                <span>{lang === 'sw' ? 'Historia ya Vipimo' : 'Screening History'}</span>
              </h3>
              <span className="text-[10.5px] text-muted">{history.length} {lang === 'sw' ? 'rekodi' : 'tests'}</span>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              {history.slice(0, 3).map((item) => {
                const b = BAND_META[item.worst_band] || BAND_META.low
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(`/screen/result/${item.id}`)}
                    className="w-full p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-surface/80 border border-line hover:border-line flex items-center justify-between text-left active:scale-[0.99] transition"
                  >
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                      <span className="text-base shrink-0">{b.icon}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-ink truncate">
                          {lang === 'sw' ? b.labelSw : b.labelEn} • {item.findrisc_score} pts
                        </div>
                        <div className="text-[10.5px] text-muted truncate">
                          {item.created_at.slice(0, 10)} {item.sbp && item.dbp ? `• BP ${item.sbp}/${item.dbp}` : ''}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted shrink-0" />
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* 4. CHP Field Station Card */}
        <div className="rounded-2xl bg-gradient-to-r from-secondary/10 via-surface to-secondary/10 p-3.5 sm:p-4 border border-secondary-ink/30 space-y-2.5 sm:space-y-3 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8.5 w-8.5 sm:h-9 sm:w-9 rounded-xl bg-secondary/10 text-secondary-ink flex items-center justify-center shrink-0">
                <Users className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              </div>
              <div>
                <h4 className="font-bold text-xs sm:text-sm text-ink">
                  {lang === 'sw' ? 'Kitengo cha Mhudumu wa Afya (CHP)' : 'CHP Household Field Station'}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-muted">
                  {lang === 'sw' ? 'Sajili na upime wananchi vijijini bila mtandao' : 'Household screening, offline registry & sync queue'}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => navigate(chpUser ? '/app' : '/login')}
              className="w-full py-2 sm:py-2.5 px-3 rounded-xl bg-secondary/10 hover:bg-secondary/10 text-secondary-ink border border-secondary-ink/30 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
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
