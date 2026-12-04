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
import type { LifestylePlanResult } from '../types/navigator'
import { BRAND } from '../brand'
import { STORAGE_KEYS } from '../lib/storageKeys'

const STORAGE_PLAN_PROGRESS_KEY = STORAGE_KEYS.planProgress

export function LifestylePlan() {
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
  const [plan, setPlan] = useState<LifestylePlanResult | null>(null)

  // Fetch plan
  useEffect(() => {
    async function loadPlan() {
      try {
        const res = await fetch('/api/gemini/lifestyle-plan', {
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
      title={lang === 'sw' ? 'Mpango wa Siku 30' : '30-Day Lifestyle Plan'}
      subtitle={lang === 'sw' ? 'Tabia za kila siku za kupunguza hatari' : 'Everyday habits that lower risk'}
      onBack={() => navigate('/')}
    >
      <div className="p-4 space-y-4">
        {/* Header Hero Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-primary-soft via-surface to-primary-soft p-5 text-ink shadow-xl border border-primary-ink/30 relative overflow-hidden">
          <div className="flex flex-col gap-4">
            <div className="space-y-1 relative z-10">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft border border-primary-ink/30 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-primary-ink">
                <Sparkles className="h-3 w-3" /> {lang === 'sw' ? 'Elimu ya afya' : 'Health education'}
              </div>
              <h1 className="text-xl font-black tracking-tight">
                {lang === 'sw' ? 'Mpango wa Siku 30 wa Mtindo wa Maisha' : 'Your 30-day lifestyle plan'}
              </h1>
              <p className="text-xs text-ink leading-relaxed">
                {lang === 'sw'
                  ? 'Hatua ndogo za kila wiki kwa vyakula vya kienyeji, mazoezi na usingizi zinazosaidia kupunguza hatari ya kisukari na shinikizo la damu.'
                  : 'Small weekly steps with local food, activity and sleep that help lower your risk of diabetes and high blood pressure.'}
              </p>
            </div>

            {/* Streak & Progress Pill */}
            <div className="rounded-2xl bg-surface/80 p-3.5 border border-line flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-warn-ink font-extrabold text-[11px] uppercase tracking-wider">
                  <Trophy className="h-3.5 w-3.5" /> {lang === 'sw' ? 'Maendeleo' : 'Your progress'}
                </div>
                <div className="text-xl font-black text-ink mt-0.5">
                  {completedCount} <span className="text-xs font-normal text-muted">/ 16 Tasks</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-black text-primary-ink">{progressPercent}%</span>
                <div className="w-24 bg-raised h-2 rounded-full mt-1 overflow-hidden border border-line">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Safety note: education, not treatment */}
        <div role="note" className="rounded-2xl border border-line bg-surface p-4 text-xs text-ink leading-relaxed">
          <strong>{lang === 'sw' ? 'Kabla ya kuanza: ' : 'Before you start: '}</strong>
          {lang === 'sw'
            ? 'Huu ni mpango wa elimu ya afya, si matibabu. Ukitumia dawa za kisukari au shinikizo la damu, zungumza na mhudumu wa afya kabla ya kubadilisha mlo, na usiache dawa zako.'
            : 'This is a health-education plan, not treatment. If you take medicine for diabetes or blood pressure, talk to a health worker before changing how you eat, and do not stop your medicine.'}
        </div>

        {/* Week Selector Tabs */}
        <div className="flex gap-2 border-b border-line pb-2 overflow-x-auto">
          {[1, 2, 3, 4].map((wk) => (
            <button
              key={wk}
              type="button"
              onClick={() => setActiveWeek(wk)}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold transition sm:text-sm ${
                activeWeek === wk
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-canvas text-ink hover:bg-raised'
              }`}
            >
              <Calendar className="h-4 w-4" />
              Week {wk}: {wk === 1 ? 'Staple shift' : wk === 2 ? 'Less salt' : wk === 3 ? 'Steady routine' : 'Check in'}
            </button>
          ))}
        </div>

        {/* Active Week Details & Daily Checklist */}
        {plan?.weeks && (
          <div className="space-y-6">
            {(() => {
              const currentWkData = plan.weeks.find((w) => w.week === activeWeek) || plan.weeks[0]
              return (
                <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-6">
                  <div className="border-b pb-4">
                    <span className="text-xs font-extrabold text-primary-ink uppercase tracking-wider">
                      Week {currentWkData.week} focus
                    </span>
                    <h3 className="text-xl font-black text-ink mt-1">{currentWkData.focus}</h3>
                    <p className="text-sm text-muted mt-1 font-medium bg-primary-soft text-primary-ink p-3 rounded-xl border border-primary-ink/30 mt-3">
                      <strong>Weekly Milestone:</strong> {currentWkData.milestone}
                    </p>
                  </div>

                  {/* Daily Habits Checklist */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted">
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
                                ? 'bg-primary-soft border-primary-ink/30 text-primary-ink'
                                : 'bg-canvas border-line hover:bg-canvas text-ink'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-6 w-6 items-center justify-center rounded-lg border text-ink transition ${
                                  isDone ? 'bg-primary border-primary-ink' : 'bg-surface border-control'
                                }`}
                              >
                                {isDone && <CheckCircle2 className="h-4 w-4" />}
                              </div>
                              <span className={`text-sm font-semibold ${isDone ? 'line-through text-primary-ink' : ''}`}>
                                {task}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-muted">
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
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-canvas border border-line p-5">
          <div className="text-xs text-muted">
            Questions about your meals? For anything about medicine, ask a health worker.
          </div>
          <div className="flex gap-3">
            <Link
              to="/doctor"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-hover shadow transition"
            >
              Ask the {BRAND.coachName.en} <ChevronRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/food"
              className="inline-flex items-center gap-1.5 rounded-xl border border-control bg-surface px-4 py-2 text-xs font-bold text-ink hover:bg-canvas transition"
            >
              Analyze Your Meal <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </AndroidShell>
  )
}
