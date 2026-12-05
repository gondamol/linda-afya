import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  Shuffle,
  Volume2,
  VolumeX,
  Share2,
  Check,
  Bot,
  ChevronDown,
  ChevronUp,
  Award,
  Zap,
} from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import {
  getDailyHealthByte,
  getRandomHealthByte,
  type HealthByte,
} from '../data/dailyHealthBytes'
import { BRAND } from '../brand'
import { Ico } from './Ico'

interface DailyHealthByteProps {
  initialByte?: HealthByte
  className?: string
}

export function DailyHealthByte({ initialByte, className = '' }: DailyHealthByteProps) {
  const { lang } = useI18n()
  const navigate = useNavigate()

  const [currentByte, setCurrentByte] = useState<HealthByte>(
    initialByte || getDailyHealthByte()
  )
  const [showMechanism, setShowMechanism] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)

  // Stop any active speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const handleNextTip = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
    const next = getRandomHealthByte(currentByte.id)
    setCurrentByte(next)
    setShowMechanism(false)
  }

  const handleCopyOrShare = async () => {
    const textToShare = `💡 ${lang === 'sw' ? `Baiti ya Afya ya ${BRAND.name}` : `${BRAND.name} Daily Health Byte`}:
${lang === 'sw' ? currentByte.titleSw : currentByte.titleEn}
"${lang === 'sw' ? currentByte.tipSw : currentByte.tipEn}"

✅ ${lang === 'sw' ? 'Ushauri wa Kitendo' : 'Action'}: ${lang === 'sw' ? currentByte.actionItemSw : currentByte.actionItemEn}
📚 ${lang === 'sw' ? 'Ushahidi' : 'Evidence'}: ${lang === 'sw' ? currentByte.evidenceBadgeSw : currentByte.evidenceBadgeEn}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: lang === 'sw' ? currentByte.titleSw : currentByte.titleEn,
          text: textToShare,
        })
        return
      } catch {
        // Fallback to clipboard if share cancelled or failed
      }
    }

    try {
      await navigator.clipboard.writeText(textToShare)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard write failures in restricted contexts
    }
  }

  const handleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }

    window.speechSynthesis.cancel()
    const speechText = `${lang === 'sw' ? currentByte.titleSw : currentByte.titleEn}. ${
      lang === 'sw' ? currentByte.tipSw : currentByte.tipEn
    }. ${lang === 'sw' ? currentByte.actionItemSw : currentByte.actionItemEn}`

    const utterance = new SpeechSynthesisUtterance(speechText)
    utterance.lang = lang === 'sw' ? 'sw-KE' : 'en-US'
    utterance.rate = 0.95

    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    setIsSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  const handleConsultDoctor = () => {
    // Navigate to DoctorNavigator with prefilled query
    navigate(`/doctor?prompt=${encodeURIComponent(currentByte.doctorPrompt)}`)
  }

  const badge = currentByte.badgeColor

  return (
    <div
      className={`rounded-2xl bg-surface p-5 border border-line shadow-sm relative overflow-hidden transition-all duration-300 ${className}`}
      id="daily-health-byte-card"
    >
      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 relative z-10">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-lg sm:rounded-xl bg-gradient-to-br from-accent-soft to-primary-hover text-ink font-black shadow-xs shrink-0">
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-extrabold uppercase tracking-wider text-primary-ink truncate">
                {lang === 'sw' ? 'Dondoo ya leo' : 'Tip of the day'}
              </span>
            </div>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Read aloud audio */}
          <button
            type="button"
            onClick={handleSpeak}
            aria-label={isSpeaking ? 'Stop speaking' : 'Read aloud'}
            title={lang === 'sw' ? 'Soma kwa sauti' : 'Read aloud'}
            className={`p-1.5 rounded-lg sm:rounded-xl text-xs transition border active:scale-95 ${
              isSpeaking
                ? 'bg-primary text-white border-primary-ink animate-pulse font-bold'
                : 'bg-raised hover:bg-line text-ink border-line'
            }`}
          >
            {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          {/* Share / Copy */}
          <button
            type="button"
            onClick={handleCopyOrShare}
            aria-label="Share or copy tip"
            title={lang === 'sw' ? 'Shiriki dondoo' : 'Share tip'}
            className="p-1.5 rounded-lg sm:rounded-xl bg-raised hover:bg-line text-ink border border-line text-xs transition active:scale-95"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-primary-ink" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
          </button>

          {/* Shuffle Next Tip */}
          <button
            type="button"
            onClick={handleNextTip}
            aria-label="Next health tip"
            title={lang === 'sw' ? 'Dondoo lingine' : 'Shuffle tip'}
            className="p-1.5 rounded-lg sm:rounded-xl bg-raised hover:bg-line text-ink border border-line text-xs transition active:scale-95 hover:text-ink"
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Category Pill + Icon */}
      <div className="mt-2.5 sm:mt-3 flex items-center gap-2 flex-wrap relative z-10">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${badge.bg} ${badge.border} ${badge.text}`}
        >
          <Ico e={currentByte.icon} />
          <span>{lang === 'sw' ? currentByte.categoryLabelSw : currentByte.categoryLabelEn}</span>
        </span>

        <span className="text-xs text-muted flex items-center gap-1 font-medium">
          <Award className="h-3 w-3 text-warn-ink" />
          <span>{lang === 'sw' ? currentByte.evidenceBadgeSw : currentByte.evidenceBadgeEn}</span>
        </span>
      </div>

      {/* Main High-Impact Tip Title & Text */}
      <div className="mt-2 space-y-1 relative z-10">
        <h3 className="text-xs sm:text-sm font-black text-ink tracking-tight flex items-center gap-1.5">
          <span>{lang === 'sw' ? currentByte.titleSw : currentByte.titleEn}</span>
        </h3>
        <p className="text-sm text-ink leading-relaxed">
          {lang === 'sw' ? currentByte.tipSw : currentByte.tipEn}
        </p>
      </div>

      {/* Action Takeaway Highlight Box */}
      <div className="mt-2.5 rounded-xl sm:rounded-2xl bg-primary-soft border border-primary-ink/30 p-2 sm:p-2.5 flex items-start gap-2 relative z-10">
        <div className="h-4.5 w-4.5 sm:h-5 sm:w-5 rounded-md sm:rounded-lg bg-primary-soft text-primary-ink flex items-center justify-center shrink-0 mt-0.5">
          <Zap className="h-3 w-3" />
        </div>
        <div className="text-xs leading-snug">
          <span className="font-bold text-primary-ink">
            {lang === 'sw' ? 'Kitendo cha Leo:' : "Today's Action:"}{' '}
          </span>
          <span className="text-ink">
            {lang === 'sw' ? currentByte.actionItemSw : currentByte.actionItemEn}
          </span>
        </div>
      </div>

      {/* Biological Mechanism Accordion (Why it works) */}
      <div className="mt-2 relative z-10">
        <button
          type="button"
          onClick={() => setShowMechanism(!showMechanism)}
          className="flex items-center justify-between w-full py-0.5 text-xs font-bold text-muted hover:text-ink transition"
        >
          <span>
            {lang === 'sw' ? 'Kwa nini inafanya kazi mwilini?' : 'How it works in your body'}
          </span>
          {showMechanism ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        {showMechanism && (
          <div className="mt-1 p-2 sm:p-2.5 rounded-xl bg-canvas border border-line text-xs text-ink leading-relaxed animate-in fade-in duration-200">
            {lang === 'sw' ? currentByte.mechanismSw : currentByte.mechanismEn}
          </div>
        )}
      </div>

      {/* Interactive Footer: Ask AI Doctor */}
      <div className="mt-2.5 pt-2 border-t border-line flex items-center justify-between gap-2 relative z-10">
        <span className="text-xs text-muted">
          {lang === 'sw' ? 'Ungependa kujua zaidi?' : 'Want to dive deeper?'}
        </span>

        <button
          type="button"
          onClick={handleConsultDoctor}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-primary-soft hover:bg-primary-soft border border-primary-ink/30 text-primary-ink font-bold text-xs active:scale-95 transition"
        >
          <Bot className="h-3.5 w-3.5 text-primary-ink" />
          <span>{lang === 'sw' ? `Muulize ${BRAND.coachName.sw}` : `Ask the ${BRAND.coachName.en}`}</span>
        </button>
      </div>
    </div>
  )
}
