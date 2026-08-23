import { useState, useEffect } from 'react'
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Clock,
  Copy,
  CornerDownRight,
  HelpCircle,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react'
import type { QueuedExpertQuestion, UserBiometricProfile } from '../../types/navigator'
import { useI18n } from '../../i18n/I18nContext'

const QUEUE_STORAGE_KEY = 'afya_expert_offline_queue'

interface Props {
  profile: UserBiometricProfile
  onTransferToChat?: (question: string, answer: string) => void
}

export function AskExpertSection({ profile, onTransferToChat }: Props) {
  const { lang } = useI18n()
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [simulateOffline, setSimulateOffline] = useState(false)
  const effectiveOnline = isOnline && !simulateOffline

  const [questions, setQuestions] = useState<QueuedExpertQuestion[]>(() => {
    try {
      const saved = localStorage.getItem(QUEUE_STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch (e) {
      console.error('Failed to load queued questions:', e)
    }
    return [
      {
        id: 'sample-1',
        question:
          'What are the best low-glycemic Kenyan vegetable and whole-grain swaps for someone with stage 1 hypertension and prediabetes?',
        category: 'nutrition',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        status: 'answered',
        biometricSnapshot: {
          bp: '142/92 mmHg',
          riskCategory: 'High Risk',
          findriscScore: 16,
          bmi: '28.6',
        },
        answer:
          '### Clinical Nutritional Guidance for Hypertension & Prediabetes\n\n1. **Whole-Grain Ugali Swaps:** Replace white sifted maize (*sembe*) with whole sorghum (*mtama*), finger millet (*ulezi*), or unrefined maize (*dona*). This cuts the post-meal glucose spike by up to 45%.\n2. **Indigenous Greens:** Increase intake of *Managu* (African nightshade), *Terere* (amaranth), and *Sukuma Wiki*. Prepare with minimal salt and sauté with light vegetable/olive oil rather than solid fats.\n3. **Sodium Reduction:** Keep daily salt under 1 teaspoon across all meals. Use lemon juice, ginger, garlic, and fresh coriander (*dhania*) for flavor.\n4. **Hydration:** Aim for 2.5 Liters of pure water daily.',
        answeredAt: new Date(Date.now() - 3600000).toISOString(),
      },
    ]
  })

  const [newQuestion, setNewQuestion] = useState('')
  const [category, setCategory] = useState<QueuedExpertQuestion['category']>('hypertension')
  const [attachVitals, setAttachVitals] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Persist questions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(questions))
    } catch (e) {
      console.error('Failed to save queued questions:', e)
    }
  }, [questions])

  // Track online/offline browser state
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
    }
    const handleOffline = () => {
      setIsOnline(false)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Auto-sync when effective connection is restored
  useEffect(() => {
    if (effectiveOnline) {
      const hasPending = questions.some(
        (q) => q.status === 'queued_offline' || q.status === 'failed'
      )
      if (hasPending) {
        syncPendingQuestions()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveOnline])

  const syncPendingQuestions = async () => {
    if (isSyncing || !effectiveOnline) return

    const pending = questions.filter(
      (q) => q.status === 'queued_offline' || q.status === 'failed'
    )
    if (pending.length === 0) return

    setIsSyncing(true)
    setSyncFeedback(
      lang === 'sw'
        ? `Inatuma maswali ${pending.length} yaliyokuwa kwenye foleni kwa daktari wa AI...`
        : `Transmitting ${pending.length} queued question(s) to Dr. Afya AI...`
    )

    let successCount = 0

    for (const q of pending) {
      // Mark as sending
      setQuestions((prev) =>
        prev.map((item) => (item.id === q.id ? { ...item, status: 'sending' } : item))
      )

      try {
        const res = await fetch('/api/gemini/doctor-navigator', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profile: q.biometricSnapshot ? profile : undefined,
            message: `[Expert Inquiry - Topic: ${q.category.toUpperCase()}]\n${q.question}`,
            lang,
          }),
        })

        const data = await res.json()

        if (data.ok && data.text) {
          successCount++
          setQuestions((prev) =>
            prev.map((item) =>
              item.id === q.id
                ? {
                    ...item,
                    status: 'answered',
                    answer: data.text,
                    answeredAt: new Date().toISOString(),
                    errorMessage: undefined,
                  }
                : item
            )
          )
        } else {
          throw new Error(data.error || 'Failed to receive AI response')
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Network failure'
        setQuestions((prev) =>
          prev.map((item) =>
            item.id === q.id
              ? {
                  ...item,
                  status: 'failed',
                  errorMessage: errorMsg,
                }
              : item
          )
        )
      }
    }

    setIsSyncing(false)
    if (successCount > 0) {
      setSyncFeedback(
        lang === 'sw'
          ? `✓ Maswali ${successCount} yamejibiwa na mtaalamu wa AI!`
          : `✓ ${successCount} queued question(s) successfully answered by Dr. Afya Specialist!`
      )
      setTimeout(() => setSyncFeedback(null), 6000)
    } else {
      setSyncFeedback(
        lang === 'sw'
          ? 'Imeshindwa kusasisha baadhi ya maswali. Jaribu tena mtandao ukiwa imara.'
          : 'Sync completed with errors. Will retry on next connection.'
      )
      setTimeout(() => setSyncFeedback(null), 6000)
    }
  }

  const handleQueueQuestion = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newQuestion.trim()
    if (!trimmed) return

    const bmi =
      profile.heightCm && profile.weightKg
        ? (profile.weightKg / Math.pow(profile.heightCm / 100, 2)).toFixed(1)
        : undefined

    const queuedItem: QueuedExpertQuestion = {
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      question: trimmed,
      category,
      createdAt: new Date().toISOString(),
      status: effectiveOnline ? 'sending' : 'queued_offline',
      biometricSnapshot: attachVitals
        ? {
            bp: `${profile.bpSystolic || 140}/${profile.bpDiastolic || 90} mmHg`,
            riskCategory: profile.riskCategory || 'High Risk',
            findriscScore: profile.findriscScore || 16,
            bmi,
          }
        : undefined,
    }

    setQuestions((prev) => [queuedItem, ...prev])
    setNewQuestion('')

    if (effectiveOnline) {
      // Send immediately if online
      setIsSyncing(true)
      try {
        const res = await fetch('/api/gemini/doctor-navigator', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profile: attachVitals ? profile : undefined,
            message: `[Expert Inquiry - Topic: ${category.toUpperCase()}]\n${trimmed}`,
            lang,
          }),
        })

        const data = await res.json()
        if (data.ok && data.text) {
          setQuestions((prev) =>
            prev.map((item) =>
              item.id === queuedItem.id
                ? {
                    ...item,
                    status: 'answered',
                    answer: data.text,
                    answeredAt: new Date().toISOString(),
                  }
                : item
            )
          )
        } else {
          throw new Error(data.error || 'Server error')
        }
      } catch (err) {
        setQuestions((prev) =>
          prev.map((item) =>
            item.id === queuedItem.id
              ? {
                  ...item,
                  status: 'failed',
                  errorMessage: err instanceof Error ? err.message : 'Offline or connection failed',
                }
              : item
          )
        )
      } finally {
        setIsSyncing(false)
      }
    } else {
      setSyncFeedback(
        lang === 'sw'
          ? 'Swali lako limehifadhiwa kwenye foleni ya nje ya mtandao. Litatumwa kiotomatiki ukiunganisha intaneti.'
          : 'Your question is queued offline on this device. It will be sent automatically as soon as internet connection is restored.'
      )
      setTimeout(() => setSyncFeedback(null), 6000)
    }
  }

  const handleDelete = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id))
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const pendingCount = questions.filter(
    (q) => q.status === 'queued_offline' || q.status === 'sending' || q.status === 'failed'
  ).length

  const categories: { id: QueuedExpertQuestion['category']; labelEn: string; labelSw: string; icon: string }[] = [
    { id: 'hypertension', labelEn: 'Blood Pressure & Heart', labelSw: 'Shinikizo & Moyo', icon: '❤️' },
    { id: 'diabetes', labelEn: 'Diabetes & Glucose', labelSw: 'Kisukari & Sukari', icon: '🩸' },
    { id: 'nutrition', labelEn: 'Kenyan Diet & Meals', labelSw: 'Vyakula & Lishe', icon: '🥗' },
    { id: 'medication', labelEn: 'Medications & Prescriptions', labelSw: 'Dawa & Matumizi', icon: '💊' },
    { id: 'general', labelEn: 'Symptoms & Triage', labelSw: 'Dalili & Uchunguzi', icon: '🩺' },
  ]

  const suggestedQuestions = [
    'How do I manage morning blood pressure spikes naturally without changing drug doses?',
    'What traditional Kenyan staple can replace white maize ugali for diabetic glycemic control?',
    'Is it normal to experience mild dizziness after starting Amlodipine 5mg?',
    'What are the warning signs of hypertensive emergency that require urgent hospital visit?',
  ]

  return (
    <div className="space-y-6">
      {/* 1. Header & Connectivity Banner */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 leading-tight text-base">
                {lang === 'sw' ? 'Uliza Mtaalamu wa Afya (Bila Mtandao)' : 'Ask an Expert (Offline-Ready Queue)'}
              </h3>
              <p className="text-xs text-gray-500">
                {lang === 'sw'
                  ? 'Tuma maswali magumu ya kimatibabu. Maswali yanahifadhiwa ukiwa nje ya mtandao na kutumwa unaporudi hewani.'
                  : 'Specialist clinical escalation. Queue questions even without internet; auto-sent to AI when back online.'}
              </p>
            </div>
          </div>

          {/* Connectivity Badge & Simulation Switch */}
          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                effectiveOnline
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
              }`}
            >
              {effectiveOnline ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{lang === 'sw' ? 'Mtandao Upo (Online)' : 'Online Connected'}</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-amber-700" />
                  <span>{lang === 'sw' ? 'Nje ya Mtandao (Offline Queue)' : 'Offline (Queuing)'}</span>
                </>
              )}
            </div>

            {/* Offline Test Simulation Button */}
            <button
              type="button"
              onClick={() => setSimulateOffline(!simulateOffline)}
              className="text-[11px] font-semibold text-gray-500 hover:text-gray-900 px-2 py-1 rounded-md border border-gray-200 bg-gray-50"
              title="Toggle to test offline queueing behavior without disconnecting network"
            >
              {simulateOffline ? 'Disable Test Mode' : 'Test Offline Mode'}
            </button>
          </div>
        </div>

        {/* Offline Status Alert Info */}
        {!effectiveOnline && (
          <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-3 text-amber-900 flex items-start gap-2.5 text-xs">
            <WifiOff className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">
                {lang === 'sw' ? 'Hali ya Nje ya Mtandao Imewashwa: ' : 'Offline Storage Active: '}
              </span>
              {lang === 'sw'
                ? 'Unaweza kuandika na kuhifadhi maswali yako sasa. Yatahifadhiwa salama kwenye simu hii na yatasasishwa na daktari wa AI mara tu utakapo unganishwa na mtandao.'
                : 'You can write and submit your clinical questions now. They are stored locally on your device and will automatically sync with Dr. Afya AI when internet is detected.'}
            </div>
          </div>
        )}

        {/* Feedback Alert */}
        {syncFeedback && (
          <div className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-teal-900 flex items-center justify-between text-xs animate-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              <span className="font-medium">{syncFeedback}</span>
            </div>
            {effectiveOnline && pendingCount > 0 && (
              <button
                type="button"
                onClick={syncPendingQuestions}
                disabled={isSyncing}
                className="font-bold underline text-teal-800 hover:text-teal-950"
              >
                {lang === 'sw' ? 'Tuma Sasa' : 'Sync Now'}
              </button>
            )}
          </div>
        )}

        {/* 2. Question Form */}
        <form onSubmit={handleQueueQuestion} className="space-y-4 pt-1">
          {/* Category Chips */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              {lang === 'sw' ? 'Chagua Mada ya Kimatibabu' : 'Select Clinical Specialty'}
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    category === c.id
                      ? 'bg-teal-600 text-white shadow-sm ring-2 ring-teal-600/30'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
                  }`}
                >
                  <span>{c.icon}</span>
                  <span>{lang === 'sw' ? c.labelSw : c.labelEn}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Question Text Area */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              {lang === 'sw' ? 'Swali Lako kwa Mtaalamu' : 'Your Clinical Question'}
            </label>
            <textarea
              rows={3}
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder={
                lang === 'sw'
                  ? 'Andika swali lako la kina hapa (k.m. kuhusu shinikizo la damu, mlo wa ugali, athari za dawa, au dalili)...'
                  : 'Describe your symptoms, dietary concerns, medication questions, or reversal inquiries in detail...'
              }
              className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:border-teal-600 focus:outline-none bg-gray-50/50 focus:bg-white transition leading-relaxed"
            />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-amber-500" />{' '}
              {lang === 'sw' ? 'Mapendekezo ya Maswali:' : 'Sample Inquiries:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setNewQuestion(q)}
                  className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] text-gray-600 hover:bg-gray-50 hover:text-teal-700 text-left transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Options & Submit */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={attachVitals}
                onChange={(e) => setAttachVitals(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
              />
              <span>
                {lang === 'sw'
                  ? `Ambatisha Vipimo vya Sasa (BP: ${profile.bpSystolic || 140}/${profile.bpDiastolic || 90}, Hatari: ${profile.riskCategory || 'High'})`
                  : `Attach Current Vitals (BP: ${profile.bpSystolic || 140}/${profile.bpDiastolic || 90}, Risk: ${profile.riskCategory || 'High'})`}
              </span>
            </label>

            <button
              type="submit"
              disabled={!newQuestion.trim() || isSyncing}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-teal-700 active:scale-95 disabled:opacity-40 transition"
            >
              {effectiveOnline ? (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>{lang === 'sw' ? 'Tuma kwa Mtaalamu' : 'Send to Expert'}</span>
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  <span>{lang === 'sw' ? 'Hifadhi kwenye Foleni (Offline)' : 'Queue Question (Offline)'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* 3. Queued & Answered Questions List */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-teal-600" />
            <h4 className="font-bold text-gray-900 text-sm">
              {lang === 'sw' ? 'Orodha ya Maswali Yako' : 'Expert Consultation Queue'}
            </h4>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-bold text-gray-600">
              {questions.length}
            </span>
          </div>

          {pendingCount > 0 && effectiveOnline && (
            <button
              type="button"
              onClick={syncPendingQuestions}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800 hover:bg-teal-100 transition"
            >
              <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : `Sync ${pendingCount} Pending`}</span>
            </button>
          )}
        </div>

        {questions.length === 0 ? (
          <div className="p-8 text-center text-gray-400 space-y-2">
            <HelpCircle className="h-8 w-8 mx-auto text-gray-300" />
            <p className="text-xs font-medium">
              {lang === 'sw'
                ? 'Bado hujauliza swali. Andika swali lako hapo juu.'
                : 'No expert inquiries yet. Ask a question above to get started.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {questions.map((q) => {
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border transition ${
                    q.status === 'answered'
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : q.status === 'sending'
                      ? 'border-teal-300 bg-teal-50/30'
                      : q.status === 'failed'
                      ? 'border-red-200 bg-red-50/20'
                      : 'border-amber-200 bg-amber-50/20'
                  } p-4 space-y-3`}
                >
                  {/* Item Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-gray-100 border border-gray-200 px-2 py-0.5 text-[10px] font-bold text-gray-700 uppercase">
                        {q.category}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} •{' '}
                        {new Date(q.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    {/* Status Pill */}
                    <div className="flex items-center gap-2">
                      {q.status === 'answered' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 text-[10px] font-bold">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          {lang === 'sw' ? 'Imejibiwa na Daktari' : 'Answered by AI Doctor'}
                        </span>
                      ) : q.status === 'sending' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 text-teal-800 border border-teal-300 px-2.5 py-0.5 text-[10px] font-bold animate-pulse">
                          <RefreshCw className="h-3 w-3 animate-spin text-teal-600" />
                          {lang === 'sw' ? 'Inatuma...' : 'Transmitting to AI...'}
                        </span>
                      ) : q.status === 'failed' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-800 border border-red-300 px-2.5 py-0.5 text-[10px] font-bold">
                          <AlertCircle className="h-3 w-3 text-red-600" />
                          {lang === 'sw' ? 'Imeshindwa (Itaendelea)' : 'Offline / Retry Pending'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 text-[10px] font-bold">
                          <Clock className="h-3 w-3 text-amber-700" />
                          {lang === 'sw' ? 'Foleni ya Nje ya Mtandao' : 'Queued (Offline)'}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(q.id)}
                        className="text-gray-400 hover:text-red-600 p-1 transition"
                        title="Delete question"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Question Content */}
                  <div>
                    <p className="text-sm font-semibold text-gray-900 leading-snug">
                      "{q.question}"
                    </p>
                    {q.biometricSnapshot && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] text-gray-500 font-medium">
                        <span className="bg-white/80 border border-gray-200 px-1.5 py-0.5 rounded">
                          BP: {q.biometricSnapshot.bp}
                        </span>
                        <span className="bg-white/80 border border-gray-200 px-1.5 py-0.5 rounded">
                          FINDRISC: {q.biometricSnapshot.findriscScore}/26
                        </span>
                        <span className="bg-white/80 border border-gray-200 px-1.5 py-0.5 rounded">
                          Risk: {q.biometricSnapshot.riskCategory}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Answer Section if available */}
                  {q.answer && (
                    <div className="rounded-xl border border-emerald-200/80 bg-white p-4 space-y-2 text-xs shadow-xs">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-1.5">
                        <div className="flex items-center gap-1.5 font-bold text-emerald-950">
                          <Bot className="h-3.5 w-3.5 text-emerald-700" />
                          <span>{lang === 'sw' ? 'Ushauri wa Kitabibu wa Daktari' : 'Specialist Clinical Response'}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(q.answer!, q.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-900"
                          >
                            <Copy className="h-3 w-3" />
                            {copiedId === q.id ? 'Copied!' : 'Copy'}
                          </button>

                          {onTransferToChat && (
                            <button
                              type="button"
                              onClick={() => onTransferToChat(q.question, q.answer!)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:text-teal-900"
                            >
                              <CornerDownRight className="h-3 w-3" />
                              {lang === 'sw' ? 'Weka kwenye Mazungumzo' : 'Send to Chat'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="whitespace-pre-line text-gray-800 leading-relaxed pt-1">
                        {q.answer}
                      </div>

                      {q.answeredAt && (
                        <div className="text-[10px] text-gray-400 text-right">
                          Processed at: {new Date(q.answeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Queued / Retry Prompt */}
                  {q.status === 'queued_offline' && (
                    <div className="text-xs text-amber-800 bg-amber-100/50 rounded-lg p-2.5 flex items-center justify-between">
                      <span>
                        {lang === 'sw'
                          ? 'Swali limerekodiwa. Litatumwa kwa daktari pindi intaneti itakapopatikana.'
                          : 'Stored locally. Will be automatically dispatched once device connects to the internet.'}
                      </span>
                      {effectiveOnline && (
                        <button
                          type="button"
                          onClick={syncPendingQuestions}
                          className="font-bold underline text-amber-900"
                        >
                          Sync Now
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
