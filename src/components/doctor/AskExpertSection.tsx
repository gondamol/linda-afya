import { redactIdentifiers } from '../../ai/redact'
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
import { BRAND } from '../../brand'
import { STORAGE_KEYS } from '../../lib/storageKeys'

const QUEUE_STORAGE_KEY = STORAGE_KEYS.coachQueue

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
    // No seeded example: an answered question here would look like real expert advice.
    return []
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
        : `Transmitting ${pending.length} queued question(s) to the ${BRAND.coachName.en}...`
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
            message: `[Expert Inquiry - Topic: ${q.category.toUpperCase()}]\n${redactIdentifiers(q.question).text}`,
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
          : `✓ ${successCount} queued question(s) answered by the ${BRAND.coachName.en}.`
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
            message: `[Expert Inquiry - Topic: ${category.toUpperCase()}]\n${redactIdentifiers(trimmed).text}`,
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
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-ink leading-tight text-base">
                {lang === 'sw' ? 'Uliza Mtaalamu wa Afya (Bila Mtandao)' : 'Ask an Expert (Offline-Ready Queue)'}
              </h2>
              <p className="text-xs text-muted">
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
                  ? 'bg-primary-soft text-primary-ink border border-primary-ink/30'
                  : 'bg-accent-soft text-warn-ink border border-accent/50 animate-pulse'
              }`}
            >
              {effectiveOnline ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-primary-ink" />
                  <span>{lang === 'sw' ? 'Mtandao Upo (Online)' : 'Online Connected'}</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-warn-ink" />
                  <span>{lang === 'sw' ? 'Nje ya Mtandao (Offline Queue)' : 'Offline (Queuing)'}</span>
                </>
              )}
            </div>

            {/* Offline Test Simulation Button */}
            <button
              type="button"
              onClick={() => setSimulateOffline(!simulateOffline)}
              className="text-[11px] font-semibold text-muted hover:text-ink px-2 py-1 rounded-md border border-line bg-canvas"
              title="Toggle to test offline queueing behavior without disconnecting network"
            >
              {simulateOffline ? 'Disable Test Mode' : 'Test Offline Mode'}
            </button>
          </div>
        </div>

        {/* Offline Status Alert Info */}
        {!effectiveOnline && (
          <div className="rounded-xl border border-accent/50 bg-accent-soft p-3 text-warn-ink flex items-start gap-2.5 text-xs">
            <WifiOff className="h-4 w-4 text-warn-ink flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">
                {lang === 'sw' ? 'Hali ya Nje ya Mtandao Imewashwa: ' : 'Offline Storage Active: '}
              </span>
              {lang === 'sw'
                ? 'Unaweza kuandika na kuhifadhi maswali yako sasa. Yatahifadhiwa salama kwenye simu hii na yatasasishwa na daktari wa AI mara tu utakapo unganishwa na mtandao.'
                : `You can write and submit your clinical questions now. They are stored locally on your device and will automatically sync with the ${BRAND.coachName.en} when internet is detected.`}
            </div>
          </div>
        )}

        {/* Feedback Alert */}
        {syncFeedback && (
          <div className="rounded-xl border border-primary-ink/30 bg-primary-soft p-3 text-primary-ink flex items-center justify-between text-xs animate-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary-ink" />
              <span className="font-medium">{syncFeedback}</span>
            </div>
            {effectiveOnline && pendingCount > 0 && (
              <button
                type="button"
                onClick={syncPendingQuestions}
                disabled={isSyncing}
                className="font-bold underline text-primary-ink hover:text-primary-ink"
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
            <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-2">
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
                      ? 'bg-primary text-white shadow-sm ring-2 ring-primary-ink/50'
                      : 'bg-canvas text-ink hover:bg-raised border border-line'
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
            <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">
              {lang === 'sw' ? 'Swali Lako kwa Mtaalamu' : 'Your Clinical Question'}
            </label>
            <textarea
              rows={3}
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder={
                lang === 'sw'
                  ? 'Andika swali lako la kina hapa (k.m. kuhusu shinikizo la damu, mlo wa ugali, athari za dawa, au dalili)...'
                  : 'Describe your question about food, activity, readings or symptoms...'
              }
              className="w-full rounded-xl border border-control p-3 text-sm focus:border-primary-ink focus:outline-none bg-canvas focus:bg-surface transition leading-relaxed"
            />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-warn-ink" />{' '}
              {lang === 'sw' ? 'Mapendekezo ya Maswali:' : 'Sample Inquiries:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setNewQuestion(q)}
                  className="rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] text-muted hover:bg-canvas hover:text-primary-ink text-left transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Options & Submit */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={attachVitals}
                onChange={(e) => setAttachVitals(e.target.checked)}
                className="h-4 w-4 rounded border-control text-primary-ink focus:ring-primary-ink/50"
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
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover active:scale-95 disabled:opacity-40 transition"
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
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary-ink" />
            <h3 className="font-bold text-ink text-sm">
              {lang === 'sw' ? 'Orodha ya Maswali Yako' : 'Expert Consultation Queue'}
            </h3>
            <span className="rounded-full bg-canvas px-2.5 py-0.5 text-xs font-bold text-muted">
              {questions.length}
            </span>
          </div>

          {pendingCount > 0 && effectiveOnline && (
            <button
              type="button"
              onClick={syncPendingQuestions}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary-ink/30 bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary-ink hover:bg-primary-soft transition"
            >
              <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : `Sync ${pendingCount} Pending`}</span>
            </button>
          )}
        </div>

        {questions.length === 0 ? (
          <div className="p-8 text-center text-muted space-y-2">
            <HelpCircle className="h-8 w-8 mx-auto text-muted" />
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
                      ? 'border-primary-ink/30 bg-primary-soft'
                      : q.status === 'sending'
                      ? 'border-primary-ink/30 bg-primary-soft'
                      : q.status === 'failed'
                      ? 'border-risk-urgent/50 bg-risk-urgent/10'
                      : 'border-accent/50 bg-accent-soft'
                  } p-4 space-y-3`}
                >
                  {/* Item Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-canvas border border-line px-2 py-0.5 text-[10px] font-bold text-ink uppercase">
                        {q.category}
                      </span>
                      <span className="text-[11px] text-muted">
                        {new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} •{' '}
                        {new Date(q.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    {/* Status Pill */}
                    <div className="flex items-center gap-2">
                      {q.status === 'answered' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft text-primary-ink border border-primary-ink/30 px-2.5 py-0.5 text-[10px] font-bold">
                          <CheckCircle2 className="h-3 w-3 text-primary-ink" />
                          {lang === 'sw' ? 'Imejibiwa na Kocha' : 'Answered by the Coach'}
                        </span>
                      ) : q.status === 'sending' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft text-primary-ink border border-primary-ink/30 px-2.5 py-0.5 text-[10px] font-bold animate-pulse">
                          <RefreshCw className="h-3 w-3 animate-spin text-primary-ink" />
                          {lang === 'sw' ? 'Inatuma...' : 'Transmitting to AI...'}
                        </span>
                      ) : q.status === 'failed' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-risk-urgent/10 text-risk-urgent-ink border border-risk-urgent/50 px-2.5 py-0.5 text-[10px] font-bold">
                          <AlertCircle className="h-3 w-3 text-risk-urgent-ink" />
                          {lang === 'sw' ? 'Imeshindwa (Itaendelea)' : 'Offline / Retry Pending'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft text-warn-ink border border-accent/50 px-2.5 py-0.5 text-[10px] font-bold">
                          <Clock className="h-3 w-3 text-warn-ink" />
                          {lang === 'sw' ? 'Foleni ya Nje ya Mtandao' : 'Queued (Offline)'}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(q.id)}
                        className="text-muted hover:text-risk-urgent-ink p-1 transition"
                        title="Delete question"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Question Content */}
                  <div>
                    <p className="text-sm font-semibold text-ink leading-snug">
                      "{q.question}"
                    </p>
                    {q.biometricSnapshot && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] text-muted font-medium">
                        <span className="bg-surface/80 border border-line px-1.5 py-0.5 rounded">
                          BP: {q.biometricSnapshot.bp}
                        </span>
                        <span className="bg-surface/80 border border-line px-1.5 py-0.5 rounded">
                          FINDRISC: {q.biometricSnapshot.findriscScore}/26
                        </span>
                        <span className="bg-surface/80 border border-line px-1.5 py-0.5 rounded">
                          Risk: {q.biometricSnapshot.riskCategory}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Answer Section if available */}
                  {q.answer && (
                    <div className="rounded-xl border border-primary-ink/30 bg-surface p-4 space-y-2 text-xs shadow-xs">
                      <div className="flex items-center justify-between border-b border-line pb-1.5">
                        <div className="flex items-center gap-1.5 font-bold text-primary-ink">
                          <Bot className="h-3.5 w-3.5 text-primary-ink" />
                          <span>{lang === 'sw' ? 'Jibu la Kocha' : 'Coach response'}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(q.answer!, q.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-ink"
                          >
                            <Copy className="h-3 w-3" />
                            {copiedId === q.id ? 'Copied!' : 'Copy'}
                          </button>

                          {onTransferToChat && (
                            <button
                              type="button"
                              onClick={() => onTransferToChat(q.question, q.answer!)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-primary-ink hover:text-primary-ink"
                            >
                              <CornerDownRight className="h-3 w-3" />
                              {lang === 'sw' ? 'Weka kwenye Mazungumzo' : 'Send to Chat'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="whitespace-pre-line text-ink leading-relaxed pt-1">
                        {q.answer}
                      </div>

                      {q.answeredAt && (
                        <div className="text-[10px] text-muted text-right">
                          Processed at: {new Date(q.answeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Queued / Retry Prompt */}
                  {q.status === 'queued_offline' && (
                    <div className="text-xs text-warn-ink bg-accent-soft rounded-lg p-2.5 flex items-center justify-between">
                      <span>
                        {lang === 'sw'
                          ? 'Swali limerekodiwa. Litatumwa kwa daktari pindi intaneti itakapopatikana.'
                          : 'Stored locally. Will be automatically dispatched once device connects to the internet.'}
                      </span>
                      {effectiveOnline && (
                        <button
                          type="button"
                          onClick={syncPendingQuestions}
                          className="font-bold underline text-warn-ink"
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
