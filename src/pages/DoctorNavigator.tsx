import { useState, useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronRight,
  Heart,
  HelpCircle,
  Pencil,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  Utensils,
  User,
  WifiOff,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { AskExpertSection } from '../components/doctor/AskExpertSection'
import { CommonHealthQuestions } from '../components/doctor/CommonHealthQuestions'
import { useI18n } from '../i18n/I18nContext'
import { db } from '../db/db'
import type { UserBiometricProfile, DoctorMessage } from '../types/navigator'
import { emergencyAdvisory, navigatorTriage } from '../ai/triage'
import { BRAND } from '../brand'
import { STORAGE_KEYS } from '../lib/storageKeys'

const STORAGE_PROFILE_KEY = STORAGE_KEYS.bioProfile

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
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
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
          message: query,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          lang,
        }),
      })

      const data = await res.json()

      if (data.ok && data.text) {
        const assistantMsg: DoctorMessage = {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          content: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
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
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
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
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    const asstMsg: DoctorMessage = {
      id: `asst-transfer-${Date.now()}`,
      role: 'assistant',
      content: answer,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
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

  const bpStage = (sys: number, dia: number) => {
    if (sys >= 180 || dia >= 120) return { label: 'Hypertensive Crisis', color: 'bg-red-600 text-white' }
    if (sys >= 140 || dia >= 90) return { label: 'Stage 2 Hypertension', color: 'bg-red-500 text-white' }
    if (sys >= 130 || dia >= 80) return { label: 'Stage 1 Hypertension', color: 'bg-amber-500 text-white' }
    if (sys >= 120 && dia < 80) return { label: 'Elevated BP', color: 'bg-yellow-500 text-gray-900' }
    return { label: 'Normal BP', color: 'bg-emerald-600 text-white' }
  }

  const hasBp = Boolean(profile.bpSystolic && profile.bpDiastolic)
  const currentBpStage = hasBp ? bpStage(profile.bpSystolic!, profile.bpDiastolic!) : null

  const quickPrompts = [
    { title: 'Meal Analysis', prompt: 'How does my traditional Kenyan dinner affect my blood sugar and blood pressure?' },
    { title: 'Lower my BP', prompt: 'What specific lifestyle steps can drop my systolic BP by 10-15 mmHg without increasing drugs?' },
    { title: 'Explain Remission', prompt: 'Can Type 2 Diabetes or Prediabetes truly be reversed into remission? How long does it take?' },
    { title: 'Review Medications', prompt: 'What side-effects or interactions should I watch out for with my blood pressure medications?' },
  ]

  return (
    <AndroidShell
      activeTab="doctor"
      title={lang === 'sw' ? BRAND.coachName.sw : BRAND.coachName.en}
      subtitle={lang === 'sw' ? 'Taarifa za afya, si utambuzi' : 'Health information, not a diagnosis'}
      onBack={() => navigate('/')}
    >
      <div className="p-4 space-y-4">
        {/* Top Header Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-teal-950 via-slate-900 to-emerald-950 p-5 text-white shadow-xl border border-teal-800/40 relative overflow-hidden">
          <div className="space-y-1 relative z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 border border-teal-500/30 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-teal-300 uppercase">
              <Sparkles className="h-3 w-3" /> {BRAND.coachName.en}
            </div>
            <h1 className="text-xl font-black tracking-tight">
              {lang === 'sw' ? 'Kocha Wako wa Afya ya Moyo na Kisukari' : 'Your heart and diabetes health coach'}
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              {lang === 'sw'
                ? 'Uchambuzi wa kibinafsi wa kisukari na shinikizo la damu, unaozingatia miongozo ya WHO na vyakula vya Kenya.'
                : 'Continuous NCD management, reversal pathways, and personalized guidance grounded in WHO & Kenya MOH clinical standards.'}
            </p>
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="mt-3 flex flex-wrap items-center gap-2 relative z-10">
            <button
              type="button"
              onClick={() => setActiveMode('chat')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                activeMode === 'chat'
                  ? 'bg-teal-500 text-slate-950 shadow-md ring-2 ring-teal-400/50'
                  : 'bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200'
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              {lang === 'sw' ? 'Ongea na Kocha' : 'Coach chat'}
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('faq')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                activeMode === 'faq'
                  ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300/50'
                  : 'bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{lang === 'sw' ? 'Maswali ya Kawaida (Offline)' : 'Common Questions (Offline)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('expert')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                activeMode === 'expert'
                  ? 'bg-emerald-400 text-slate-950 shadow-md ring-2 ring-emerald-300/50'
                  : 'bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>{lang === 'sw' ? 'Uliza Mtaalamu (Queue)' : 'Ask an Expert (Queue)'}</span>
              {queuedCount > 0 && (
                <span className="rounded-full bg-amber-500 text-slate-950 px-1.5 py-0.2 text-[10px] font-black animate-pulse">
                  {queuedCount}
                </span>
              )}
            </button>

            <Link
              to="/food"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 transition active:scale-95"
            >
              <Utensils className="h-3.5 w-3.5 text-amber-400" />
              {lang === 'sw' ? 'Changanua Chakula' : 'Meal Analyzer'}
            </Link>
            <Link
              to="/twin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 transition active:scale-95"
            >
              <Activity className="h-3.5 w-3.5 text-cyan-400" />
              {lang === 'sw' ? 'Metabolic Twin' : 'Metabolic Twin'}
            </Link>
            <Link
              to="/plan"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 transition active:scale-95"
            >
              <Heart className="h-3.5 w-3.5 text-rose-400" />
              {lang === 'sw' ? 'Mpango wa Siku 30' : '30-Day Plan'}
            </Link>
          </div>
        </div>

        {/* Emergency Alert Banner if triggered */}
        {emergencyAlert && (
          <div className="flex items-start gap-3 rounded-2xl border-2 border-red-500 bg-red-50 p-4 text-red-900 shadow-sm animate-pop">
            <ShieldAlert className="h-6 w-6 flex-shrink-0 text-red-600" />
            <div className="space-y-1">
              <h4 className="font-bold text-red-900">{lang === 'sw' ? 'Tahadhari ya Matibabu' : 'Urgent Clinical Warning'}</h4>
              <p className="text-sm font-medium">{emergencyAlert}</p>
              <p className="text-xs text-red-700">
                Call Kenya National Emergency 999/112 or visit the nearest sub-county level 4/5 hospital immediately.
              </p>
            </div>
          </div>
        )}

        {/* Main Grid: Biometric Twin (Left) & AI Doctor Consultation (Right) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Biometric Twin Profile */}
          <div className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-brand" />
                  <h3 className="font-bold text-gray-900">
                    {lang === 'sw' ? 'Wasifu Wako wa Afya' : 'Your Metabolic Profile'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
                >
                  <Pencil className="h-3 w-3" />
                  {isEditingProfile ? 'Done' : 'Edit Vitals'}
                </button>
              </div>

              {/* Vitals Summary Badges */}
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-700 font-bold text-xs">
                      BP
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 font-medium">Blood Pressure</div>
                      <div className="font-extrabold text-gray-900">
                        {hasBp ? (
                          <>
                            {profile.bpSystolic}/{profile.bpDiastolic} <span className="text-xs text-gray-500 font-normal">mmHg</span>
                          </>
                        ) : (
                          <span className="text-sm font-medium text-gray-500">Not recorded yet</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {currentBpStage && (
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${currentBpStage.color}`}>
                      {currentBpStage.label}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-gray-50 p-3">
                    <div className="text-xs text-gray-500 font-medium">BMI (Body Mass)</div>
                    <div className="text-base font-bold text-gray-900">
                      {bmi ?? '—'} {bmi && <span className="text-xs font-normal text-amber-700">{bmiLabel(Number(bmi))}</span>}
                    </div>
                  </div>
                  <div className="rounded-xl bg-gray-50 p-3">
                    <div className="text-xs text-gray-500 font-medium">Waistline</div>
                    <div className="text-base font-bold text-gray-900">{profile.waistCm ?? '—'} <span className="text-xs text-gray-500 font-normal">cm</span></div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-gray-50 p-3">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-risk-urgent-ink" />
                    <div>
                      <div className="text-xs text-gray-500 font-medium">FINDRISC T2D Risk</div>
                      <div className="text-sm font-bold text-gray-900">{profile.findriscScore != null ? `Score ${profile.findriscScore}` : 'Not screened yet'}</div>
                    </div>
                  </div>
                  {profile.riskCategory && (
                    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-800">{profile.riskCategory}</span>
                  )}
                </div>

                {profile.medications && profile.medications.length > 0 && (
                  <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-3">
                    <div className="text-xs font-bold text-teal-900 mb-1">Current Prescriptions:</div>
                    <ul className="text-xs text-teal-800 space-y-0.5 list-disc list-inside">
                      {profile.medications.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Edit Vitals Form if toggled */}
              {isEditingProfile && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const form = e.currentTarget
                    const formData = new FormData(form)
                    saveProfileUpdates({
                      ...profile,
                      bpSystolic: Number(formData.get('bpSystolic')) || profile.bpSystolic,
                      bpDiastolic: Number(formData.get('bpDiastolic')) || profile.bpDiastolic,
                      weightKg: Number(formData.get('weightKg')) || profile.weightKg,
                      waistCm: Number(formData.get('waistCm')) || profile.waistCm,
                      age: Number(formData.get('age')) || profile.age,
                    })
                  }}
                  className="mt-4 space-y-3 border-t border-gray-100 pt-3"
                >
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-600">Update Latest Vitals</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-gray-600">Systolic (mmHg)</label>
                      <input
                        type="number"
                        name="bpSystolic"
                        defaultValue={profile.bpSystolic}
                        className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-gray-600">Diastolic (mmHg)</label>
                      <input
                        type="number"
                        name="bpDiastolic"
                        defaultValue={profile.bpDiastolic}
                        className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-gray-600">Weight (kg)</label>
                      <input
                        type="number"
                        name="weightKg"
                        defaultValue={profile.weightKg}
                        className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-gray-600">Waist (cm)</label>
                      <input
                        type="number"
                        name="waistCm"
                        defaultValue={profile.waistCm}
                        className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-brand py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-dark"
                  >
                    Save & Update AI Context
                  </button>
                </form>
              )}

              {/* Remission Tracker teaser */}
              <div className="mt-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-4 border border-emerald-200/70">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {lang === 'sw' ? 'Kinga kupitia mtindo wa maisha' : 'Prevention through lifestyle'}
                </div>
                <p className="mt-1 text-xs text-emerald-800 leading-relaxed">
                  {lang === 'sw' ? 'Katika utafiti wa Diabetes Prevention Program, watu wenye dalili za awali za kisukari waliopunguza karibu asilimia 7 ya uzito wao walipunguza hatari ya kupata kisukari kwa asilimia 58.' : 'In the Diabetes Prevention Program, people with prediabetes who lost about 7% of their body weight cut their risk of developing diabetes by 58%.'}
                </p>
                <Link
                  to="/twin"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-emerald-900 underline"
                >
                  Explore in Metabolic Twin Simulator <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            {/* Clinical Evidence Card */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4 text-xs text-gray-600 shadow-sm space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-gray-800">
                <HelpCircle className="h-4 w-4 text-brand" />
                Clinical Reference Standards
              </div>
              <p>
                Modeled after the WHO HEARTS Technical Package, Kenya National NCD Guidelines (2021-2026), and Virta/DPP chronic disease remission trials.
              </p>
            </div>
          </div>

          {/* Right Column: AI Doctor Consultation / Ask an Expert / Common Questions */}
          <div className="flex flex-col rounded-2xl border border-gray-200 bg-white shadow-sm lg:col-span-8 min-h-[580px]">
            {/* Header Tabs: Live Chat vs Common Questions (Offline) vs Ask an Expert (Offline Queue) */}
            <div className="flex flex-wrap items-center justify-between border-b border-gray-100 px-4 py-3 bg-gray-50/80 rounded-t-2xl gap-3">
              {/* Tab Selector */}
              <div className="flex items-center gap-1.5 p-1 bg-gray-200/70 rounded-xl overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveMode('chat')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    activeMode === 'chat'
                      ? 'bg-white text-gray-900 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Bot className="h-3.5 w-3.5 text-brand" />
                  <span>{lang === 'sw' ? 'Ongea na Kocha' : 'Coach chat'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMode('faq')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    activeMode === 'faq'
                      ? 'bg-white text-amber-900 shadow-xs'
                      : 'text-gray-600 hover:text-amber-900'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                  <span>{lang === 'sw' ? 'Maswali ya Kawaida' : 'Common Questions'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMode('expert')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    activeMode === 'expert'
                      ? 'bg-white text-teal-800 shadow-xs'
                      : 'text-gray-600 hover:text-teal-800'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  <span>{lang === 'sw' ? 'Uliza Mtaalamu (Queue)' : 'Ask an Expert'}</span>
                  {queuedCount > 0 && (
                    <span className="rounded-full bg-amber-500 text-slate-950 px-1.5 py-0.2 text-[10px] font-black animate-pulse">
                      {queuedCount}
                    </span>
                  )}
                </button>
              </div>

              {activeMode === 'chat' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSendMessage('Please summarize my key clinical risks and give me top 3 action items')}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 shadow-xs"
                  >
                    <RefreshCw className="h-3 w-3 text-brand" /> Auto-Review
                  </button>
                </div>
              )}
            </div>

            {/* Render Tab Content */}
            {activeMode === 'faq' ? (
              <div className="p-4 sm:p-5">
                <CommonHealthQuestions profile={profile} onConsultAI={handleConsultAIFromFAQ} />
              </div>
            ) : activeMode === 'expert' ? (
              <div className="p-4 sm:p-5">
                <AskExpertSection profile={profile} onTransferToChat={handleTransferToChat} />
              </div>
            ) : (
              <>
                {/* Chat Messages Log */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[500px]">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                          <Bot className="h-4 w-4" />
                        </div>
                      )}

                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-brand text-white'
                            : msg.triageStatus === 'emergency'
                            ? 'bg-red-50 border border-red-200 text-red-950'
                            : 'bg-gray-50 border border-gray-100 text-gray-900'
                        }`}
                      >
                        {/* Render message with line breaks and markdown format */}
                        <div className="whitespace-pre-line prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-ul:my-1">
                          {msg.content}
                        </div>
                        <div
                          className={`mt-1.5 text-[10px] text-right font-medium ${
                            msg.role === 'user' ? 'text-white/70' : 'text-gray-400'
                          }`}
                        >
                          {msg.timestamp}
                        </div>
                      </div>

                      {msg.role === 'user' && (
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-700">
                          <User className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex items-center gap-3 text-sm text-gray-500 animate-in">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-brand">
                        <Bot className="h-4 w-4 animate-spin" />
                      </div>
                      <div className="flex items-center gap-1.5 rounded-2xl bg-gray-50 px-4 py-3 border border-gray-100">
                        <div className="h-2 w-2 rounded-full bg-brand animate-bounce" />
                        <div className="h-2 w-2 rounded-full bg-brand animate-bounce [animation-delay:0.2s]" />
                        <div className="h-2 w-2 rounded-full bg-brand animate-bounce [animation-delay:0.4s]" />
                        <span className="text-xs text-gray-500 font-medium ml-1">Analyzing clinical parameters...</span>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Quick Prompt Suggestions */}
                <div className="border-t border-gray-100 px-4 py-2.5 bg-gray-50/50">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    <span className="text-[11px] font-bold text-gray-400 whitespace-nowrap uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-amber-500" /> Topics:
                    </span>
                    {quickPrompts.map((qp, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSendMessage(qp.prompt)}
                        className="whitespace-nowrap rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700 hover:border-brand hover:text-brand transition shadow-2xs"
                      >
                        {qp.title}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chat Input Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleSendMessage()
                  }}
                  className="border-t border-gray-200 p-3 sm:p-4 bg-white rounded-b-2xl"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder={
                        lang === 'sw'
                          ? 'Uliza daktari wako wa AI kuhusu vipimo, chakula, au dalili...'
                          : `Ask the ${BRAND.coachName.en} about your blood pressure, meals, symptoms, or medications...`
                      }
                      className="flex-1 rounded-xl border border-gray-300 bg-gray-50/50 px-4 py-3 text-sm focus:border-brand focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!inputMessage.trim() || isLoading}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white shadow transition hover:bg-brand-dark disabled:opacity-40"
                      aria-label="Send message"
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-gray-500 px-1 gap-2 flex-wrap">
                    <span>
                      The {BRAND.coachName.en} gives health information, not a diagnosis. Check any change to treatment with your health worker.
                    </span>
                    <div className="flex items-center gap-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => setActiveMode('faq')}
                        className="text-amber-700 hover:underline inline-flex items-center gap-1"
                      >
                        <BookOpen className="h-3 w-3" /> {lang === 'sw' ? 'Miongozo ya Offline' : 'Offline Q&A'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveMode('expert')}
                        className="text-teal-700 hover:underline inline-flex items-center gap-1"
                      >
                        <WifiOff className="h-3 w-3" /> {lang === 'sw' ? 'Foleni ya Maswali' : 'Expert Queue'}
                      </button>
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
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
