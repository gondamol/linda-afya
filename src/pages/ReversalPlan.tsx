import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { useI18n } from '../i18n/I18nContext'
import type { ReversalPlanResult } from '../types/navigator'
import { BRAND } from '../brand'
import { STORAGE_KEYS } from '../lib/storageKeys'

const STORAGE_PLAN_PROGRESS_KEY = STORAGE_KEYS.planProgress

export function ReversalPlan() {
  const { lang } = useI18n()
  const navigate = useNavigate()
  const [activeWeek, setActiveWeek] = useState(1)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const savedProgress = localStorage.getItem(STORAGE_PLAN_PROGRESS_KEY)
      return savedProgress ? JSON.parse(savedProgress) : {}
    } catch {
      return {}
    }
  })
  const [plan, setPlan] = useState<ReversalPlanResult | null>(null)

  // Fetch plan
  useEffect(() => {
    async function loadPlan() {
      try {
        const res = await fetch('/api/gemini/reversal-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lang }),
        })
        const data = await res.json()
        if (data.ok) {
          setPlan(data)
        }
      } catch (err) {
        console.error('Failed to load plan:', err)
      }
    }
    loadPlan()
  }, [lang])

  const toggleCheck = (id: string) => {
    const next = { ...checkedItems, [id]: !checkedItems[id] }
    setCheckedItems(next)
    localStorage.setItem(STORAGE_PLAN_PROGRESS_KEY, JSON.stringify(next))
  }

  // Calculate completed count
  const completedCount = Object.values(checkedItems).filter(Boolean).length
  const totalTasks = 16 // 4 tasks * 4 weeks
  const progressPercent = Math.round((completedCount / totalTasks) * 100)

  return (
    <AndroidShell
      activeTab="nutrition"
      title={lang === 'sw' ? 'Mpango wa Siku 30' : '30-Day Reversal Plan'}
      subtitle={lang === 'sw' ? 'Kurudisha Nyuma Hatari ya Kisukari' : 'Cardiometabolic Remission Protocol'}
      onBack={() => navigate('/')}
    >
      <div className="p-4 space-y-4">
        {/* Header Hero Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 p-5 text-white shadow-xl border border-emerald-800/40 relative overflow-hidden">
          <div className="flex flex-col gap-4">
            <div className="space-y-1 relative z-10">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                <Sparkles className="h-3 w-3" /> Clinical Remission Protocol
              </div>
              <h1 className="text-xl font-black tracking-tight">
                {lang === 'sw' ? 'Mpango wa Siku 30 wa Kurudisha Nyuma Hatari' : '30-Day Cardiometabolic Remission Roadmap'}
              </h1>
              <p className="text-xs text-slate-300 leading-relaxed">
                {lang === 'sw'
                  ? 'Hatua kwa hatua kuelekea shinikizo la damu la kawaida na udhibiti kamili wa sukari kwa mabadiliko halisi ya vyakula vya kienyeji.'
                  : 'Structured week-by-week metabolic protocol designed to reduce systolic BP by 8-14 mmHg and restore insulin sensitivity.'}
              </p>
            </div>

            {/* Streak & Progress Pill */}
            <div className="rounded-2xl bg-slate-900/80 p-3.5 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-amber-300 font-extrabold text-[11px] uppercase tracking-wider">
                  <Trophy className="h-3.5 w-3.5" /> Remission Progress
                </div>
                <div className="text-xl font-black text-white mt-0.5">
                  {completedCount} <span className="text-xs font-normal text-slate-400">/ 16 Tasks</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-black text-emerald-400">{progressPercent}%</span>
                <div className="w-24 bg-slate-800 h-2 rounded-full mt-1 overflow-hidden border border-slate-700">
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Expected Outcomes Header */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
            <div className="text-xs font-bold text-gray-500 uppercase">Target BP Reduction</div>
            <div className="text-2xl font-black text-brand mt-1">
              {plan?.expectedOutcomes.systolicReduction || '8 - 14 mmHg'}
            </div>
            <div className="text-[11px] text-gray-400 mt-0.5">Systolic decompression</div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
            <div className="text-xs font-bold text-gray-500 uppercase">HbA1c Glycemic Shift</div>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              {plan?.expectedOutcomes.hba1cReduction || '0.8 - 1.4%'}
            </div>
            <div className="text-[11px] text-gray-400 mt-0.5">Fasting glucose normalization</div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs">
            <div className="text-xs font-bold text-gray-500 uppercase">Visceral Fat Target</div>
            <div className="text-2xl font-black text-blue-600 mt-1">
              {plan?.expectedOutcomes.projectedWeightLossKg || '2.5 - 4.0 kg'}
            </div>
            <div className="text-[11px] text-gray-400 mt-0.5">Waistline reduction</div>
          </div>
        </div>

        {/* Week Selector Tabs */}
        <div className="flex gap-2 border-b border-gray-200 pb-2 overflow-x-auto">
          {[1, 2, 3, 4].map((wk) => (
            <button
              key={wk}
              type="button"
              onClick={() => setActiveWeek(wk)}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold transition sm:text-sm ${
                activeWeek === wk
                  ? 'bg-brand text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Calendar className="h-4 w-4" />
              Week {wk}: {wk === 1 ? 'Staple Shift' : wk === 2 ? 'Sodium Flush' : wk === 3 ? 'Insulin Reset' : 'Consolidation'}
            </button>
          ))}
        </div>

        {/* Active Week Details & Daily Checklist */}
        {plan?.weeks && (
          <div className="space-y-6">
            {(() => {
              const currentWkData = plan.weeks.find((w) => w.week === activeWeek) || plan.weeks[0]
              return (
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-6">
                  <div className="border-b pb-4">
                    <span className="text-xs font-extrabold text-brand uppercase tracking-wider">
                      Week {currentWkData.week} Strategic Focus
                    </span>
                    <h3 className="text-xl font-black text-gray-900 mt-1">{currentWkData.focus}</h3>
                    <p className="text-sm text-gray-600 mt-1 font-medium bg-emerald-50 text-emerald-950 p-3 rounded-xl border border-emerald-200 mt-3">
                      <strong>Weekly Milestone:</strong> {currentWkData.milestone}
                    </p>
                  </div>

                  {/* Daily Habits Checklist */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Daily Actions & Habits:
                    </h4>

                    <div className="space-y-2.5">
                      {currentWkData.dailyChecklist.map((task, idx) => {
                        const taskId = `wk${activeWeek}-task${idx}`
                        const isDone = !!checkedItems[taskId]
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => toggleCheck(taskId)}
                            className={`w-full flex items-center justify-between rounded-xl border p-4 text-left transition ${
                              isDone
                                ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                                : 'bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-800'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-6 w-6 items-center justify-center rounded-lg border text-white transition ${
                                  isDone ? 'bg-emerald-600 border-emerald-600' : 'bg-white border-gray-300'
                                }`}
                              >
                                {isDone && <CheckCircle2 className="h-4 w-4" />}
                              </div>
                              <span className={`text-sm font-semibold ${isDone ? 'line-through text-emerald-800' : ''}`}>
                                {task}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-gray-400">
                              {isDone ? 'Completed' : 'Tap to mark done'}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        {/* Footer Navigation CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-gray-50 border border-gray-200 p-5">
          <div className="text-xs text-gray-600">
            Have questions about your 30-day meals or medications?
          </div>
          <div className="flex gap-3">
            <Link
              to="/doctor"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark shadow transition"
            >
              Ask the {BRAND.coachName.en} <ChevronRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/food"
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100 transition"
            >
              Analyze Your Meal <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </AndroidShell>
  )
}
