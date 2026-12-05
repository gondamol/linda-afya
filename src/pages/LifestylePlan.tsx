import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bot, Check, ChevronRight, Utensils } from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { useI18n } from '../i18n/I18nContext'
import { defaultPlan, type Plan } from '../data/lifestylePlan'
import { STORAGE_KEYS } from '../lib/storageKeys'

const STORAGE_PLAN_PROGRESS_KEY = STORAGE_KEYS.planProgress
const card = 'rounded-2xl border border-line bg-surface shadow-sm'

function loadProgress(): Record<string, boolean> {
  try {
    const saved = localStorage.getItem(STORAGE_PLAN_PROGRESS_KEY)
    return saved ? JSON.parse(saved) : {}
  } catch {
    return {}
  }
}

export function LifestylePlan() {
  const { lang } = useI18n()
  const navigate = useNavigate()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  const [activeWeek, setActiveWeek] = useState(1)
  const [checked, setChecked] = useState<Record<string, boolean>>(loadProgress)
  // The built-in plan shows at once (and offline); a personalised plan from
  // the server replaces it when one comes back.
  const [served, setServed] = useState<{ lang: string; plan: Plan } | null>(null)
  const plan = served && served.lang === lang ? served.plan : defaultPlan(lang)

  useEffect(() => {
    let cancelled = false
    fetch('/api/gemini/lifestyle-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.ok && Array.isArray(data.weeks) && data.weeks.length) setServed({ lang, plan: data })
      })
      .catch(() => {
        // Offline or not configured: keep the built-in plan.
      })
    return () => {
      cancelled = true
    }
  }, [lang])

  const toggle = (id: string) => {
    const next = { ...checked, [id]: !checked[id] }
    setChecked(next)
    localStorage.setItem(STORAGE_PLAN_PROGRESS_KEY, JSON.stringify(next))
  }

  const allIds = plan.weeks.flatMap((w) => w.dailyChecklist.map((_, i) => `wk${w.week}-task${i}`))
  const done = allIds.filter((id) => checked[id]).length
  const percent = allIds.length ? Math.round((done / allIds.length) * 100) : 0
  const week = plan.weeks.find((w) => w.week === activeWeek) ?? plan.weeks[0]

  return (
    <AndroidShell
      activeTab="nutrition"
      title={L('30-day plan', 'Mpango wa siku 30')}
      subtitle={L('Everyday habits that lower risk', 'Tabia za kila siku za kupunguza hatari')}
      onBack={() => navigate('/')}
    >
      <div className="mx-auto max-w-md space-y-5 px-4 pb-24 pt-4 text-ink">
        {/* Intro and progress */}
        <section className={`${card} p-5`}>
          <h1 className="text-xl font-extrabold leading-snug tracking-tight">{L('Your 30-day lifestyle plan', 'Mpango wako wa siku 30')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {L(
              'Small weekly steps with local food, activity and sleep that help lower your risk of diabetes and high blood pressure.',
              'Hatua ndogo za kila wiki kwa vyakula vya kienyeji, mazoezi na usingizi zinazosaidia kupunguza hatari ya kisukari na shinikizo la damu.',
            )}
          </p>
          <div className="mt-4">
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">{L('Your progress', 'Maendeleo yako')}</span>
              <span className="text-muted">
                {L(`${done} of ${allIds.length} done`, `${done} kati ya ${allIds.length}`)}
              </span>
            </div>
            <div
              className="mt-2 h-2.5 overflow-hidden rounded-full bg-raised"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-label={L('Plan progress', 'Maendeleo ya mpango')}
            >
              <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${percent}%` }} />
            </div>
          </div>
        </section>

        {/* Safety note: education, not treatment */}
        <p role="note" className="rounded-2xl border-l-4 border-l-accent bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink">
          <strong>{L('Before you start: ', 'Kabla ya kuanza: ')}</strong>
          {L(
            'this is health education, not treatment. If you take medicine for diabetes or blood pressure, talk to a health worker before changing how you eat, and do not stop your medicine.',
            'huu ni mpango wa elimu ya afya, si matibabu. Ukitumia dawa za kisukari au shinikizo la damu, zungumza na mhudumu wa afya kabla ya kubadilisha mlo, na usiache dawa zako.',
          )}
        </p>

        {/* Week picker */}
        <div role="group" aria-label={L('Choose a week', 'Chagua wiki')} className="grid grid-cols-4 gap-2">
          {plan.weeks.map((w) => {
            const ids = w.dailyChecklist.map((_, i) => `wk${w.week}-task${i}`)
            const complete = ids.length > 0 && ids.every((id) => checked[id])
            const active = w.week === activeWeek
            return (
              <button
                key={w.week}
                type="button"
                onClick={() => setActiveWeek(w.week)}
                aria-pressed={active}
                className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl border text-sm font-bold transition ${
                  active ? 'border-primary bg-primary text-white' : 'border-line bg-surface text-ink hover:bg-raised'
                }`}
              >
                <span>{L(`Week ${w.week}`, `Wiki ${w.week}`)}</span>
                {complete ? <Check className="h-4 w-4" aria-label={L('done', 'imekamilika')} /> : null}
              </button>
            )
          })}
        </div>

        {/* The week */}
        <section className={`${card} p-5`} aria-labelledby="week-title">
          <p className="text-sm font-semibold text-primary-ink">{L(`Week ${week.week}`, `Wiki ${week.week}`)}</p>
          <h2 id="week-title" className="mt-1 text-xl font-extrabold tracking-tight">{week.focus}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{week.milestone}</p>

          <h3 className="mt-5 text-base font-bold">{L('Every day this week', 'Kila siku wiki hii')}</h3>
          <ul className="mt-2 space-y-2">
            {week.dailyChecklist.map((task, i) => {
              const id = `wk${week.week}-task${i}`
              const isDone = !!checked[id]
              return (
                <li key={id}>
                  <label
                    className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                      isDone ? 'border-primary-ink/30 bg-primary-soft' : 'border-line bg-canvas hover:bg-raised'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => toggle(id)}
                      className="h-5 w-5 shrink-0 rounded accent-[rgb(var(--c-primary))]"
                    />
                    <span className={`text-base ${isDone ? 'text-muted line-through' : ''}`}>{task}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        </section>

        {/* Next */}
        <section className={`${card} overflow-hidden`}>
          <p className="px-4 pt-4 text-sm text-muted">
            {L('Questions about your meals? For anything about medicine, ask a health worker.', 'Maswali kuhusu milo yako? Kwa jambo lolote kuhusu dawa, muulize mhudumu wa afya.')}
          </p>
          <ul className="mt-2 divide-y divide-line">
            <li>
              <Link to="/doctor" className="flex min-h-[56px] items-center gap-3 px-4 py-3 hover:bg-canvas">
                <Bot className="h-5 w-5 text-primary-ink" aria-hidden="true" />
                <span className="flex-1 text-base font-semibold">{L('Ask the health coach', 'Muulize kocha wa afya')}</span>
                <ChevronRight className="h-5 w-5 text-muted" aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link to="/food" className="flex min-h-[56px] items-center gap-3 px-4 py-3 hover:bg-canvas">
                <Utensils className="h-5 w-5 text-warn-ink" aria-hidden="true" />
                <span className="flex-1 text-base font-semibold">{L('Check a meal', 'Kagua mlo')}</span>
                <ChevronRight className="h-5 w-5 text-muted" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </AndroidShell>
  )
}
