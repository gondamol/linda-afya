import { useState, useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Bot,
  Pencil,
  Send,
  ShieldAlert,
  Clock,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { AskExpertSection } from '../components/doctor/AskExpertSection'
import { CommonHealthQuestions } from '../components/doctor/CommonHealthQuestions'
import { useI18n } from '../i18n/I18nContext'
import { db } from '../db/db'
import type { UserBiometricProfile, DoctorMessage } from '../types/navigator'
import { emergencyAdvisory, navigatorTriage } from '../ai/triage'
import { redactIdentifiers, redactTurns } from '../ai/redact'
import { BRAND } from '../brand'
import { STORAGE_KEYS } from '../lib/storageKeys'
import { triageBp } from '../scoring/htn'
import type { HtnCategory } from '../scoring/types'

const STORAGE_PROFILE_KEY = STORAGE_KEYS.bioProfile

/** BP labels from the app's own triage (src/scoring/htn.ts). */
const BP_LABEL: Record<HtnCategory, { en: string; sw: string; color: string }> = {
  crisis: { en: 'Very high', sw: 'Juu sana', color: 'bg-risk-urgent text-risk-on-urgent' },
  stage2: { en: 'High', sw: 'Juu', color: 'bg-risk-high text-risk-on-high' },
  stage1: { en: 'Raised', sw: 'Imeongezeka', color: 'bg-risk-moderate text-risk-on-moderate' },
  elevated: { en: 'Borderline', sw: 'Mpakani', color: 'bg-risk-moderate text-risk-on-moderate' },
  normal: { en: 'Normal', sw: 'Kawaida', color: 'bg-risk-low text-risk-on-low' },
}

const newId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
const clockTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export function DoctorNavigator() {
  const { lang } = useI18n()
  const navigate = useNavigate()
  
  // Profile state
  // Start empty: the coach only ever talks about readings this person has actually entered.
  const [profile, setProfile] = useState<UserBiometricProfile>({})

  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [activeMode, setActiveMode] = useState<'chat' | 'faq' | 'expert'>('chat')
  const [queuedCount, setQueuedCount] = useState(0)

  // Track queued count
  useEffect(() => {
    const updateCount = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.coachQueue)
        if (raw) {
          const list = JSON.parse(raw)
          setQueuedCount(list.filter((q: { status: string }) => q.status === 'queued_offline' || q.status === 'sending').length)
        } else {
          setQueuedCount(0)
        }
      } catch {
        setQueuedCount(0)
      }
    }
    updateCount()
    const interval = setInterval(updateCount, 3000)
    return () => clearInterval(interval)
  }, [])

  // The greeting is derived from the saved profile, so it always quotes the latest real readings.
  const [openedAt] = useState(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
  const [chat, setMessages] = useState<DoctorMessage[]>([])
  const messages = useMemo(() => [welcomeMessage(profile, lang, openedAt), ...chat], [profile, lang, openedAt, chat])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [emergencyAlert, setEmergencyAlert] = useState<string | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Load saved profile or self-screen data on mount
  useEffect(() => {
    async function loadSavedData() {
      try {
        const local = localStorage.getItem(STORAGE_PROFILE_KEY)
        if (local) {
          setProfile(JSON.parse(local))
        } else {
          // Check IndexedDB for recent self-screens
          const recentScreens = await db.selfScreens.orderBy('created_at').reverse().first()
          if (recentScreens) {
            const ageFromDob = recentScreens.dob
              ? Math.max(18, Math.floor((Date.now() - new Date(recentScreens.dob).getTime()) / (365.25 * 24 * 3600 * 1000)))
              : undefined

            const bandMap: Record<string, UserBiometricProfile['riskCategory']> = {
              low: 'Low Risk',
              borderline: 'Moderate Risk',
              raised: 'Moderate Risk',
              high: 'High Risk',
              very_high: 'Very High Risk',
            }

            setProfile((prev) => ({
              ...prev,
              age: ageFromDob ?? prev.age,
              sex: recentScreens.sex || prev.sex,
              heightCm: recentScreens.height || prev.heightCm,
              weightKg: recentScreens.weight || prev.weightKg,
              waistCm: recentScreens.waist ?? prev.waistCm,
              bpSystolic: recentScreens.sbp ?? prev.bpSystolic,
              bpDiastolic: recentScreens.dbp ?? prev.bpDiastolic,
              findriscScore: recentScreens.findrisc_score || prev.findriscScore,
              riskCategory: (recentScreens.worst_band ? bandMap[recentScreens.worst_band] : undefined) || prev.riskCategory,
            }))
          }
        }
      } catch (err) {
        console.error('Failed to load profile:', err)
      }
    }
    loadSavedData()
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim()
    if (!query || isLoading) return

    const userMsg: DoctorMessage = {
      id: newId('user'),
      role: 'user',
      content: query,
      timestamp: clockTime(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInputMessage('')
    setIsLoading(true)
    setEmergencyAlert(null)

    try {
      const res = await fetch('/api/gemini/doctor-navigator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          // Identifiers typed into the chat never leave the device.
          message: redactIdentifiers(query).text,
          history: redactTurns(messages.slice(-6).map((m) => ({ role: m.role, content: m.content }))),
          lang,
        }),
      })

      const data = await res.json()

      if (data.ok && data.text) {
        const assistantMsg: DoctorMessage = {
          id: newId('asst'),
          role: 'assistant',
          content: data.text,
          timestamp: clockTime(),
          triageStatus: data.triageStatus,
        }

        if (data.triageStatus === 'emergency') {
          setEmergencyAlert(
            lang === 'sw'
              ? 'TAHADHARI YA HARAKA: Dalili au vipimo hivi vinahitaji uchunguzi wa daktari mara moja katika kituo cha afya au hospitali iliyo karibu!'
              : 'CRITICAL CLINICAL ADVISORY: The symptoms or vitals described require immediate emergency evaluation at the nearest hospital!',
          )
        }

        setMessages((prev) => [...prev, assistantMsg])
      } else {
        throw new Error(data.error || 'Failed to get doctor response')
      }
    } catch {
      // Local fallback (offline / server error). Run the same deterministic
      // red-flag + BP-crisis triage the server uses so emergencies are still
      // escalated with no connectivity.
      const triage = navigatorTriage({
        message: query,
        bpSystolic: profile.bpSystolic,
        bpDiastolic: profile.bpDiastolic,
      })
      if (triage.status === 'emergency') {
        setEmergencyAlert(emergencyAdvisory(lang === 'sw' ? 'sw' : 'en').replace(/\*\*/g, ''))
      }
      const routineText = lang === 'sw'
        ? 'Asante kwa swali lako. Kwa shinikizo la damu la sasa, hakikisha unapunguza matumizi ya chumvi, unakunywa maji ya kutosha, na unabadilisha ugali wa sembe kuwa ugali wa mtama au ulezi. Onana na mhudumu wako wa afya (CHP) ili kuthibitisha maendeleo yako.'
        : 'Thank you for sharing. Given your current readings, prioritize cutting sodium, drinking 2.5L water daily, and replacing refined maize with whole sorghum or millet ugali. Please confirm these steps with your healthcare provider or Community Health Promoter.'

      setMessages((prev) => [
        ...prev,
        {
          id: `fallback-${Date.now()}`,
          role: 'assistant',
          content:
            triage.status === 'emergency'
              ? `${emergencyAdvisory(lang === 'sw' ? 'sw' : 'en')}\n\n${routineText}`
              : routineText,
          timestamp: clockTime(),
          triageStatus: triage.status,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const saveProfileUpdates = (newProfile: UserBiometricProfile) => {
    setProfile(newProfile)
    localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(newProfile))
    setIsEditingProfile(false)
  }

  const handleTransferToChat = (question: string, answer: string) => {
    const userMsg: DoctorMessage = {
      id: `user-transfer-${Date.now()}`,
      role: 'user',
      content: `[Transferred from Expert Queue]\n${question}`,
      timestamp: clockTime(),
    }

    const asstMsg: DoctorMessage = {
      id: `asst-transfer-${Date.now()}`,
      role: 'assistant',
      content: answer,
      timestamp: clockTime(),
    }

    setMessages((prev) => [...prev, userMsg, asstMsg])
    setActiveMode('chat')
  }

  const handleConsultAIFromFAQ = (prompt: string) => {
    setActiveMode('chat')
    handleSendMessage(prompt)
  }

  // Calculated metrics
  const bmi = profile.heightCm && profile.weightKg
    ? (profile.weightKg / Math.pow(profile.heightCm / 100, 2)).toFixed(1)
    : null

  const hasBp = Boolean(profile.bpSystolic && profile.bpDiastolic)
  const currentBpStage = hasBp ? BP_LABEL[triageBp(profile.bpSystolic!, profile.bpDiastolic!).category] : null

  const quickPrompts = [
    {
      title: lang === 'sw' ? 'Mlo wangu' : 'My meals',
      prompt: lang === 'sw' ? 'Chakula changu cha jioni cha kawaida cha Kenya kinaathiri vipi sukari na shinikizo la damu?' : 'How does my usual Kenyan dinner affect my blood sugar and blood pressure?',
    },
    {
      title: lang === 'sw' ? 'Kupunguza BP' : 'Lower my BP',
      prompt: lang === 'sw' ? 'Ni hatua gani za kila siku zinazosaidia kupunguza shinikizo la damu?' : 'What everyday steps help lower blood pressure?',
    },
    {
      title: lang === 'sw' ? 'Dalili za awali za kisukari' : 'Prediabetes',
      prompt: lang === 'sw' ? 'Dalili za awali za kisukari zina maana gani, na ni tabia gani hupunguza hatari ya kupata kisukari?' : 'What does prediabetes mean, and which habits lower my chance of getting diabetes?',
    },
    {
      title: lang === 'sw' ? 'Matokeo yangu' : 'My result',
      prompt: lang === 'sw' ? 'Matokeo ya kipimo changu yana maana gani, na nifanye nini sasa?' : 'What does my screening result mean, and what should I do next?',
    },
  ]

  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  const modes: { id: 'chat' | 'faq' | 'expert'; label: string; icon: typeof Bot }[] = [
    { id: 'chat', label: L('Chat', 'Mazungumzo'), icon: Bot },
    { id: 'faq', label: L('Common questions', 'Maswali ya kawaida'), icon: BookOpen },
    { id: 'expert', label: L('Ask later', 'Uliza baadaye'), icon: Clock },
  ]
  const field = 'mt-1 w-full rounded-xl border border-control bg-canvas px-3 py-2.5 text-base'

  return (
    <AndroidShell
      activeTab="doctor"
      title={lang === 'sw' ? BRAND.coachName.sw : BRAND.coachName.en}
      subtitle={L('Health information, not a diagnosis', 'Taarifa za afya, si utambuzi')}
      onBack={() => navigate('/')}
    >
      <div className="mx-auto max-w-md space-y-4 px-4 pb-24 pt-4 text-ink">
        <h1 className="sr-only">{lang === 'sw' ? BRAND.coachName.sw : BRAND.coachName.en}</h1>

        {/* Mode switch */}
        <div role="tablist" aria-label={L('Coach mode', 'Hali ya kocha')} className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-surface p-1">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={activeMode === m.id}
              onClick={() => setActiveMode(m.id)}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-sm font-semibold transition ${
                activeMode === m.id ? 'bg-primary text-white' : 'text-ink hover:bg-raised'
              }`}
            >
              <m.icon className="h-4 w-4" aria-hidden="true" />
              <span className="leading-tight">{m.label}</span>
              {m.id === 'expert' && queuedCount > 0 ? (
                <span className="absolute right-1.5 top-1 rounded-full bg-accent px-1.5 text-xs font-bold text-accent-on">{queuedCount}</span>
              ) : null}
            </button>
          ))}
        </div>

        {/* Emergency banner */}
        {emergencyAlert && (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border-2 border-risk-urgent/50 bg-risk-urgent/10 p-4 text-risk-urgent-ink">
            <ShieldAlert className="h-6 w-6 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-bold">{L('Get help now', 'Pata msaada sasa')}</h2>
              <p className="text-sm font-medium">{emergencyAlert}</p>
              <p className="text-sm">
                {L(
                  'Call 999 or 112, or go to the nearest hospital now.',
                  'Piga 999 au 112, au nenda hospitali iliyo karibu sasa.',
                )}
              </p>
            </div>
          </div>
        )}

        {activeMode === 'faq' ? (
          <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
            <CommonHealthQuestions profile={profile} onConsultAI={handleConsultAIFromFAQ} />
          </section>
        ) : activeMode === 'expert' ? (
          <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
            <AskExpertSection profile={profile} onTransferToChat={handleTransferToChat} />
          </section>
        ) : (
          <>
            {/* Readings the coach uses */}
            <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm" aria-labelledby="readings-title">
              <div className="flex items-center justify-between gap-2">
                <h2 id="readings-title" className="text-base font-bold">{L('Your readings', 'Vipimo vyako')}</h2>
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                  aria-expanded={isEditingProfile}
                  className="inline-flex min-h-tap items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary-ink hover:bg-primary-soft"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  {isEditingProfile ? L('Close', 'Funga') : L('Update', 'Badilisha')}
                </button>
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl bg-canvas p-2.5">
                  <dt className="text-muted">{L('Blood pressure', 'Shinikizo la damu')}</dt>
                  <dd className="font-bold">
                    {hasBp ? `${profile.bpSystolic}/${profile.bpDiastolic}` : '—'}
                    {currentBpStage ? <span className={`ml-1.5 rounded-full px-2 py-0.5 text-xs font-bold ${currentBpStage.color}`}>{L(currentBpStage.en, currentBpStage.sw)}</span> : null}
                  </dd>
                </div>
                <div className="rounded-xl bg-canvas p-2.5">
                  <dt className="text-muted">{L('Diabetes risk', 'Hatari ya kisukari')}</dt>
                  <dd className="font-bold">{profile.findriscScore != null ? `FINDRISC ${profile.findriscScore}` : L('Not checked', 'Haijapimwa')}</dd>
                </div>
                <div className="rounded-xl bg-canvas p-2.5">
                  <dt className="text-muted">BMI</dt>
                  <dd className="font-bold">{bmi ? `${bmi} · ${bmiLabel(Number(bmi))}` : '—'}</dd>
                </div>
                <div className="rounded-xl bg-canvas p-2.5">
                  <dt className="text-muted">{L('Waist', 'Kiuno')}</dt>
                  <dd className="font-bold">{profile.waistCm ? `${profile.waistCm} cm` : '—'}</dd>
                </div>
              </dl>
              {!hasBp && profile.findriscScore == null ? (
                <p className="mt-2 text-sm text-muted">
                  {L('Take the 3-minute check so the coach can use your results.', 'Fanya kipimo cha dakika 3 ili kocha atumie matokeo yako.')}{' '}
                  <Link to="/screen/new" className="font-semibold text-primary-ink underline">{L('Start', 'Anza')}</Link>
                </p>
              ) : null}

              {isEditingProfile && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const formData = new FormData(e.currentTarget)
                    saveProfileUpdates({
                      ...profile,
                      bpSystolic: Number(formData.get('bpSystolic')) || profile.bpSystolic,
                      bpDiastolic: Number(formData.get('bpDiastolic')) || profile.bpDiastolic,
                      weightKg: Number(formData.get('weightKg')) || profile.weightKg,
                      waistCm: Number(formData.get('waistCm')) || profile.waistCm,
                      age: Number(formData.get('age')) || profile.age,
                    })
                  }}
                  className="mt-3 border-t border-line pt-3"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm font-semibold">
                      {L('Top BP number', 'Namba ya juu ya BP')}
                      <input type="number" inputMode="numeric" name="bpSystolic" defaultValue={profile.bpSystolic} className={field} />
                    </label>
                    <label className="text-sm font-semibold">
                      {L('Bottom BP number', 'Namba ya chini ya BP')}
                      <input type="number" inputMode="numeric" name="bpDiastolic" defaultValue={profile.bpDiastolic} className={field} />
                    </label>
                    <label className="text-sm font-semibold">
                      {L('Weight (kg)', 'Uzito (kg)')}
                      <input type="number" inputMode="decimal" name="weightKg" defaultValue={profile.weightKg} className={field} />
                    </label>
                    <label className="text-sm font-semibold">
                      {L('Waist (cm)', 'Kiuno (cm)')}
                      <input type="number" inputMode="decimal" name="waistCm" defaultValue={profile.waistCm} className={field} />
                    </label>
                  </div>
                  <button type="submit" className="btn-primary mt-3 min-h-[44px] w-full rounded-xl text-sm">
                    {L('Save readings', 'Hifadhi vipimo')}
                  </button>
                </form>
              )}
            </section>

            {/* Chat */}
            <section className="flex flex-col rounded-2xl border border-line bg-surface shadow-sm" aria-label={L('Chat with the coach', 'Ongea na kocha')}>
              <div className="max-h-[60vh] min-h-[320px] flex-1 space-y-4 overflow-y-auto p-4" tabIndex={0} role="log" aria-live="polite" aria-label="Chat">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
                        <Bot className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-base leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-primary text-white'
                          : msg.triageStatus === 'emergency'
                            ? 'border border-risk-urgent/50 bg-risk-urgent/10 text-risk-urgent-ink'
                            : 'border border-line bg-canvas text-ink'
                      }`}
                    >
                      <div className="whitespace-pre-line">{msg.content}</div>
                      <div className={`mt-1 text-right text-xs ${msg.role === 'user' ? 'text-white/75' : 'text-muted'}`}>{msg.timestamp}</div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-center gap-2.5 text-sm text-muted" role="status">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="flex items-center gap-1.5 rounded-2xl border border-line bg-canvas px-4 py-3">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:0.2s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:0.4s]" />
                      <span className="ml-1">{L('Thinking…', 'Inafikiri…')}</span>
                    </span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Suggestions */}
              <div className="flex gap-2 overflow-x-auto border-t border-line px-4 py-3">
                {quickPrompts.map((qp, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSendMessage(qp.prompt)}
                    className="min-h-tap shrink-0 whitespace-nowrap rounded-full border border-line bg-canvas px-3.5 text-sm font-medium hover:border-primary hover:bg-primary-soft"
                  >
                    {qp.title}
                  </button>
                ))}
              </div>

              {/* Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSendMessage()
                }}
                className="border-t border-line p-3"
              >
                <div className="flex items-center gap-2">
                  <label htmlFor="coach-input" className="sr-only">{L('Your question', 'Swali lako')}</label>
                  <input
                    id="coach-input"
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder={L('Ask about meals, blood pressure or symptoms', 'Uliza kuhusu vyakula, shinikizo la damu au dalili')}
                    className="min-h-[48px] flex-1 rounded-xl border border-control bg-canvas px-4 text-base focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isLoading}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary-hover disabled:opacity-40"
                    aria-label={L('Send', 'Tuma')}
                  >
                    <Send className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2 px-1 text-sm text-muted">
                  {L(
                    'Health information, not a diagnosis. Based on WHO and Kenya guidance. Check any change to treatment with your health worker.',
                    'Taarifa za afya, si utambuzi. Kwa kuzingatia miongozo ya WHO na Kenya. Thibitisha mabadiliko yoyote ya matibabu na mhudumu wa afya.',
                  )}
                </p>
              </form>
            </section>
          </>
        )}
      </div>
    </AndroidShell>
  )
}

function bmiLabel(b: number) {
  if (b < 18.5) return 'Underweight'
  if (b < 25) return 'Healthy'
  if (b < 30) return 'Overweight'
  return 'Obesity'
}

// The opening message. It quotes only readings the person has entered, and it never promises
// remission or replaces a clinician.
function welcomeMessage(p: UserBiometricProfile, lang: string, timestamp: string): DoctorMessage {
  const bp = p.bpSystolic && p.bpDiastolic ? `${p.bpSystolic}/${p.bpDiastolic} mmHg` : null
  const sw = lang === 'sw'
  const content = sw
    ? [
        `Habari. Mimi ni ${BRAND.coachName.sw}. Ninatoa taarifa za afya, si utambuzi wa ugonjwa. Kwa uamuzi wowote wa matibabu, ongea na mhudumu wako wa afya.`,
        bp
          ? `Shinikizo la damu lako la mwisho lililorekodiwa ni ${bp}.`
          : 'Bado sina vipimo vyako. Fanya uchunguzi wa dakika 3 ili ushauri wangu ulingane nawe.',
        'Watu wengi hupunguza shinikizo la damu na sukari kwa kubadilisha chakula na kuongeza mazoezi. Niulize kuhusu chakula, dalili au mpango wa kila siku.',
      ]
    : [
        `Hello. I am the ${BRAND.coachName.en}. I give health information, not a diagnosis. For any decision about treatment, talk to your health worker.`,
        bp
          ? `Your last recorded blood pressure is ${bp}.`
          : 'I do not have your readings yet. Take the three-minute screen so my suggestions fit you.',
        'Many people bring their blood pressure and blood sugar down by changing what they eat and moving more. Ask me about meals, symptoms or a daily plan.',
      ]
  return {
    id: 'welcome-1',
    role: 'assistant',
    content: content.join('\n\n'),
    timestamp,
  }
}
