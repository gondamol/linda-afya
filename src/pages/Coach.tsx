import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { askCoach, detectEmergency, type CoachMsg } from '../ai/coach'
import { latestSelfScreen } from '../db/selfScreen'
import { useI18n } from '../i18n/I18nContext'
import type { StringKey } from '../i18n/strings'

const QUICK_PROMPTS: StringKey[] = [
  'coach_q_lower_sugar',
  'coach_q_lower_bp',
  'coach_q_reverse',
  'coach_q_exercise',
]

interface UiMsg {
  role: 'user' | 'assistant'
  text: string
  emergency?: boolean
  fallback?: boolean
}

/** Public AI coach — a friendly chat for prevention / control / remission.
 *  Always safe: detects emergencies locally and degrades to guidance + library
 *  links when the LLM is offline or unconfigured. */
export function Coach() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const [msgs, setMsgs] = useState<UiMsg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  async function send(text: string) {
    const q = text.trim()
    if (!q || busy) return
    setInput('')
    const emergency = detectEmergency(q)
    const nextUi: UiMsg[] = [...msgs, { role: 'user', text: q }]
    setMsgs(nextUi)

    if (emergency) {
      setMsgs((m) => [...m, { role: 'assistant', text: t('coach_emergency'), emergency: true }])
      return
    }

    setBusy(true)
    try {
      // De-identified context: the person's latest self-screen bands only.
      const latest = await latestSelfScreen()
      const context = latest
        ? {
            diabetes: latest.diabetes_band,
            bp: latest.bp_band,
            cvd: latest.cvd_band,
            findriscScore: latest.findrisc_score,
          }
        : undefined
      const history: CoachMsg[] = nextUi.map((m) => ({ role: m.role, content: m.text }))
      const res = await askCoach(history, lang, context)
      if (res.ok) {
        setMsgs((m) => [...m, { role: 'assistant', text: res.text }])
      } else {
        setMsgs((m) => [...m, { role: 'assistant', text: t('coach_offline_help'), fallback: true }])
      }
    } finally {
      setBusy(false)
      requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }))
    }
  }

  return (
    <Layout title={t('coach_title')} onBack={() => navigate('/screen')}>
      {msgs.length === 0 ? (
        <div className="mb-4">
          <div className="rounded-2xl bg-brand/10 p-4 text-sm text-gray-700">{t('coach_intro')}</div>
          <p className="mb-2 mt-4 text-sm font-semibold text-gray-500">{t('coach_try')}</p>
          <div className="flex flex-col gap-2">
            {QUICK_PROMPTS.map((k) => (
              <button
                key={k}
                type="button"
                className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-left text-sm active:bg-gray-50"
                onClick={() => void send(t(k))}
              >
                {t(k)}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ul className="space-y-3 pb-2">
          {msgs.map((m, i) => (
            <li
              key={i}
              className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${
                m.role === 'user'
                  ? 'ml-auto bg-brand text-white'
                  : m.emergency
                    ? 'bg-risk-urgent text-risk-on-urgent'
                    : 'bg-white text-gray-800 shadow-sm'
              }`}
            >
              {m.emergency ? <span className="mr-1">⚠</span> : null}
              {m.text}
            </li>
          ))}
          {busy ? <li className="text-sm text-gray-500">{t('coach_thinking')}</li> : null}
          <div ref={endRef} />
        </ul>
      )}

      <form
        className="sticky bottom-0 mt-2 flex gap-2 bg-gray-50 py-2"
        onSubmit={(e) => {
          e.preventDefault()
          void send(input)
        }}
      >
        <input
          className="field flex-1"
          placeholder={t('coach_placeholder')}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="btn-primary px-4" disabled={busy || input.trim() === ''}>
          {t('coach_send')}
        </button>
      </form>
      <p className="mt-2 text-center text-xs text-gray-500">{t('coach_disclaimer')}</p>
    </Layout>
  )
}
