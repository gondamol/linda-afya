import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Activity,
  ArrowRight,
  Bot,
  Calendar,
  ChevronRight,
  Heart,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
  Utensils,
  Zap,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { useI18n } from '../i18n/I18nContext'
import { useAuth } from '../auth/AuthContext'
import { listSelfScreens } from '../db/selfScreen'
import { followupStatus } from '../db/longitudinal'
import type { RiskBand } from '../scoring/perCondition'

const BAND_COLORS: Record<RiskBand, { bg: string; text: string; labelEn: string; labelSw: string }> = {
  low: { bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', text: 'text-emerald-400', labelEn: 'Low Risk', labelSw: 'Hatari Ndogo' },
  borderline: { bg: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40', text: 'text-yellow-400', labelEn: 'Borderline', labelSw: 'Wastani' },
  raised: { bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40', text: 'text-amber-400', labelEn: 'Raised Risk', labelSw: 'Imeongezeka' },
  high: { bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40', text: 'text-rose-400', labelEn: 'High Risk', labelSw: 'Hatari Kubwa' },
  very_high: { bg: 'bg-red-500/20 text-red-300 border-red-500/40', text: 'text-red-400', labelEn: 'Very High Risk', labelSw: 'Hatari Sana' },
}

export function AndroidHome() {
  const { lang } = useI18n()
  const { user } = useAuth()
  const navigate = useNavigate()

  const history = useLiveQuery(() => listSelfScreens(), [], [])
  const latestScreen = history?.[0]
  const due = latestScreen ? followupStatus(latestScreen.next_screen_at) : 'none'

  return (
    <AndroidShell activeTab="self">
      <div className="p-4 space-y-4 text-slate-100">
        
        {/* Welcome Header & Greeting Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950 p-5 border border-emerald-800/40 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-700/50 text-[11px] font-bold text-emerald-300">
                <Sparkles className="h-3 w-3 text-emerald-400" />
                {lang === 'sw' ? 'Kipimo cha Afya na Moyo' : 'Cardiometabolic Care & Screening'}
              </span>
              <span className="text-[11px] text-slate-400">
                🇰🇪 Kenya Offline App
              </span>
            </div>

            <h2 className="mt-3 text-xl font-black text-white tracking-tight leading-snug">
              {lang === 'sw'
                ? 'Jipime Afya ya Moyo na Kisukari Kiganjani Mwako'
                : 'Check Your Heart & Diabetes Risk in Minutes'}
            </h2>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
              {lang === 'sw'
                ? 'Uchunguzi wa papo hapo bila bando. Mwongozo wa daktari wa AI, vyakula vya kienyeji, na mpango wa kurudisha nyuma kisukari.'
                : 'Instant 100% offline risk check. AI doctor triage, East African food glycemic analyzer, and remission roadmap.'}
            </p>

            {/* Quick Action Buttons */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/screen/new')}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 active:scale-98 transition"
              >
                <Activity className="h-4 w-4" />
                <span>{latestScreen ? (lang === 'sw' ? 'Pima Tena Sasa' : 'Re-Screen Now') : (lang === 'sw' ? 'Anza Uchunguzi wa Papo Hapo' : 'Start 3-Min Self-Test')}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/doctor')}
                className="w-full py-3.5 px-4 rounded-2xl bg-slate-800/90 hover:bg-slate-700/90 text-white font-bold text-sm border border-slate-700 flex items-center justify-center gap-2 active:scale-98 transition"
              >
                <Bot className="h-4 w-4 text-emerald-400" />
                <span>{lang === 'sw' ? 'Ongea na Daktari AI' : 'Consult AI Doctor'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Overdue / Due Re-check Alert */}
        {latestScreen && (due === 'overdue' || due === 'due_soon') && (
          <div
            className={`rounded-2xl p-4 border flex items-center gap-3 ${
              due === 'overdue'
                ? 'bg-rose-950/60 border-rose-800/60 text-rose-200'
                : 'bg-amber-950/60 border-amber-800/60 text-amber-200'
            }`}
          >
            <div className={`p-2 rounded-xl shrink-0 ${due === 'overdue' ? 'bg-rose-900/60' : 'bg-amber-900/60'}`}>
              <RotateCcw className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1 text-xs">
              <p className="font-bold">
                {due === 'overdue'
                  ? (lang === 'sw' ? 'Uchunguzi wako wa kufuatilia umechelewa!' : 'Your follow-up screening is overdue!')
                  : (lang === 'sw' ? `Uchunguzi ujao: ${latestScreen.next_screen_at.slice(0, 10)}` : `Next check scheduled: ${latestScreen.next_screen_at.slice(0, 10)}`)}
              </p>
              <p className="text-slate-300 text-[11px] mt-0.5">
                {lang === 'sw' ? 'Rudia uchunguzi ili kutathmini mwenendo wa shinikizo na sukari.' : 'Repeat screening to track blood pressure and glucose improvements.'}
              </p>
            </div>
            <button
              onClick={() => navigate('/screen/new')}
              className="px-3 py-1.5 rounded-xl bg-white text-slate-900 font-bold text-xs shrink-0 active:scale-95 transition"
            >
              {lang === 'sw' ? 'Pima' : 'Check'}
            </button>
          </div>
        )}

        {/* Interactive Feature Cards Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {lang === 'sw' ? 'Huduma Kuu za PimaVital' : 'Core PimaVital Capabilities'}
            </h3>
            <span className="text-[11px] text-emerald-400 font-medium">100% Free</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            
            {/* Card 1: AI Doctor */}
            <button
              type="button"
              onClick={() => navigate('/doctor')}
              className="text-left p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 active:scale-98 transition flex flex-col justify-between group"
            >
              <div>
                <div className="h-10 w-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 group-hover:scale-105 transition mb-2.5">
                  <Bot className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-100">
                  {lang === 'sw' ? 'Daktari wa AI' : 'Dr. PimaVital AI'}
                </h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  {lang === 'sw' ? 'Ushauri wa dharura, dalili, na mwongozo wa kisukari masaa 24/7.' : '24/7 clinical endocrinology guidance in English & Kiswahili.'}
                </p>
              </div>
              <div className="mt-3 flex items-center text-[11px] font-semibold text-teal-400 gap-1">
                <span>{lang === 'sw' ? 'Fungua Mazungumzo' : 'Consult Now'}</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </button>

            {/* Card 2: African Meal Analyzer */}
            <button
              type="button"
              onClick={() => navigate('/food')}
              className="text-left p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 active:scale-98 transition flex flex-col justify-between group"
            >
              <div>
                <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition mb-2.5">
                  <Utensils className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-100">
                  {lang === 'sw' ? 'Chakula cha Kienyeji' : 'African Meal Engine'}
                </h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  {lang === 'sw' ? 'Ugali, Chapati, Githeri: Badilisha wanga bila kuacha ladha.' : 'Glycemic load analyzer & unrefined grain swaps for Kenyan staples.'}
                </p>
              </div>
              <div className="mt-3 flex items-center text-[11px] font-semibold text-amber-400 gap-1">
                <span>{lang === 'sw' ? 'Pima Chakula' : 'Analyze Meal'}</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </button>

            {/* Card 3: Digital Metabolic Twin */}
            <button
              type="button"
              onClick={() => navigate('/twin')}
              className="text-left p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 active:scale-98 transition flex flex-col justify-between group"
            >
              <div>
                <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition mb-2.5">
                  <Zap className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-100">
                  {lang === 'sw' ? 'Pacha wa Kimetaboliki' : 'Metabolic Twin'}
                </h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  {lang === 'sw' ? 'Tazama hatari yako ya miaka 10 na jinsi inavyoshuka.' : 'Interactive 10-year CVD trajectory simulator with lifestyle sliders.'}
                </p>
              </div>
              <div className="mt-3 flex items-center text-[11px] font-semibold text-indigo-400 gap-1">
                <span>{lang === 'sw' ? 'Simulisha Sasa' : 'Simulate Risk'}</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </button>

            {/* Card 4: 30-Day Remission Protocol */}
            <button
              type="button"
              onClick={() => navigate('/plan')}
              className="text-left p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 active:scale-98 transition flex flex-col justify-between group"
            >
              <div>
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition mb-2.5">
                  <Calendar className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-100">
                  {lang === 'sw' ? 'Mpango wa Siku 30' : '30-Day Reversal'}
                </h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  {lang === 'sw' ? 'Mazoezi na mlo wa kurudisha nyuma kisukari na BP.' : 'Evidence-based remission protocol for early T2DM and hypertension.'}
                </p>
              </div>
              <div className="mt-3 flex items-center text-[11px] font-semibold text-emerald-400 gap-1">
                <span>{lang === 'sw' ? 'Tazama Mpango' : 'View Protocol'}</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </button>

          </div>
        </div>

        {/* CHP Community Health Promoter Station Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 p-4 border border-sky-800/40 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">
                  {lang === 'sw' ? 'Kitengo cha Mhudumu wa Afya (CHP)' : 'CHP Household Field Station'}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {lang === 'sw' ? 'Sajili na upime wananchi vijijini bila mtandao' : 'Community screening, offline registry & sync queue'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => navigate(user ? '/app' : '/login')}
              className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <span>{lang === 'sw' ? 'Fungua Kazi ya CHP' : 'Launch CHP Portal'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={() => navigate(user ? '/members' : '/login')}
              className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-200 font-semibold border border-slate-700 flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <span>{lang === 'sw' ? 'Daftari la Wanachama' : 'Member Registry'}</span>
            </button>
          </div>
        </div>

        {/* Previous Self-Test History on This Phone */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {lang === 'sw' ? 'Matokeo Yako ya Awali (Kwenye Simu Hii)' : 'Your Test History on This Device'}
            </h3>
            {history && history.length > 0 && (
              <span className="text-[11px] text-slate-400 font-medium">
                {history.length} {lang === 'sw' ? 'vipimo' : 'tests'}
              </span>
            )}
          </div>

          {history && history.length > 0 ? (
            <div className="space-y-2">
              {history.slice(0, 3).map((screen) => {
                const bandInfo = BAND_COLORS[screen.worst_band] || BAND_COLORS.low
                return (
                  <Link
                    key={screen.id}
                    to={`/screen/result/${screen.id}`}
                    className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 flex items-center justify-between gap-3 active:scale-98 transition group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
                        <Activity className="h-4 w-4 text-emerald-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-200">
                            {screen.created_at.slice(0, 10)}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${bandInfo.bg}`}>
                            {lang === 'sw' ? bandInfo.labelSw : bandInfo.labelEn}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          FINDRISC: <span className="text-slate-200 font-semibold">{screen.findrisc_score} pts</span> • CVD: <span className="text-slate-200 font-semibold">{screen.cvd_band}</span>
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-slate-300 transition" />
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center space-y-2">
              <div className="h-10 w-10 rounded-full bg-slate-800/80 flex items-center justify-center mx-auto text-slate-400">
                <Heart className="h-5 w-5" />
              </div>
              <p className="text-xs text-slate-400">
                {lang === 'sw' ? 'Hujapima bado kwenye simu hii.' : 'No previous self-tests saved on this phone yet.'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/screen/new')}
                className="text-xs font-bold text-emerald-400 hover:underline"
              >
                {lang === 'sw' ? '+ Anza Kipimo Chako cha Kwanza' : '+ Take Your First Free Check'}
              </button>
            </div>
          )}
        </div>

        {/* Emergency Red Flags & Hotlines */}
        <div className="rounded-2xl bg-rose-950/30 border border-rose-900/40 p-3.5 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 space-y-1">
            <p className="font-bold text-rose-300">
              {lang === 'sw' ? 'Dalili za Dharura (Emergency Red Flags):' : 'Emergency Warning Signs:'}
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {lang === 'sw'
                ? 'Maumivu makali kifuani, kupooza upande mmoja wa mwili, au BP zaidi ya 180/120 mmHg inahitaji hospitali mara moja.'
                : 'Severe crushing chest pain, sudden facial drooping/weakness, or BP > 180/120 mmHg require immediate emergency attention.'}
            </p>
            <div className="pt-1 flex items-center gap-3 font-semibold text-[11px] text-rose-300">
              <span>🚨 Kenya Emergency: 999 / 112</span>
              <span>• Red Cross: 1199</span>
            </div>
          </div>
        </div>

      </div>
    </AndroidShell>
  )
}
