import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  Sparkles,
  Zap,
  Volume2,
  VolumeX,
  Share2,
  Check,
  Bot,
  Flame,
  Award,
} from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import {
  DAILY_HEALTH_BYTES,
  type HealthByte,
} from '../data/dailyHealthBytes'
import { BRAND } from '../brand'

export interface ExpandableTipsProps {
  tips?: HealthByte[]
  title?: string
  subtitle?: string
  defaultExpandedId?: string
  allowFilter?: boolean
  initialCategory?: string
  maxItems?: number
  theme?: 'dark' | 'light' | 'auto'
  className?: string
  id?: string
}

export function ExpandableTips({
  tips = DAILY_HEALTH_BYTES,
  title,
  subtitle,
  defaultExpandedId,
  allowFilter = true,
  initialCategory = 'all',
  maxItems,
  theme = 'auto',
  className = '',
  id = 'expandable-health-tips',
}: ExpandableTipsProps) {
  const { lang } = useI18n()
  const navigate = useNavigate()

  // Track set of expanded tip IDs
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>()
    if (defaultExpandedId) {
      initial.add(defaultExpandedId)
    }
    return initial
  })

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  // Categories available in the provided tips
  const categories = [
    { id: 'all', labelEn: 'All Tips', labelSw: 'Dondoo Zote' },
    { id: 'glucose', labelEn: 'Blood Sugar', labelSw: 'Sukari ya Damu' },
    { id: 'blood_pressure', labelEn: 'Blood Pressure', labelSw: 'Shinikizo la Damu' },
    { id: 'nutrition', labelEn: 'African Diet', labelSw: 'Vyakula vya Asili' },
    { id: 'activity', labelEn: 'Activity & Movement', labelSw: 'Mazoezi' },
    { id: 'lifestyle', labelEn: 'Rest & Stress', labelSw: 'Usingizi & Msongo' },
    { id: 'medication', labelEn: 'Medication', labelSw: 'Dawa' },
  ]

  const filteredTips = tips.filter((tip) => {
    if (selectedCategory === 'all') return true
    return tip.category === selectedCategory
  })

  const displayedTips = maxItems && !showAll ? filteredTips.slice(0, maxItems) : filteredTips

  const toggleExpand = (tipId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(tipId)) {
        next.delete(tipId)
      } else {
        next.add(tipId)
      }
      return next
    })
  }

  const handleSpeak = (tip: HealthByte, e: React.MouseEvent) => {
    e.stopPropagation()
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

    if (speakingId === tip.id) {
      window.speechSynthesis.cancel()
      setSpeakingId(null)
      return
    }

    window.speechSynthesis.cancel()
    const speechText = `${lang === 'sw' ? tip.titleSw : tip.titleEn}. ${
      lang === 'sw' ? tip.tipSw : tip.tipEn
    }. ${lang === 'sw' ? 'Kitendo cha Leo: ' + tip.actionItemSw : "Today's action: " + tip.actionItemEn}. ${
      lang === 'sw' ? 'Sababu ya kibiolojia: ' + tip.mechanismSw : 'Mechanism: ' + tip.mechanismEn
    }`

    const utterance = new SpeechSynthesisUtterance(speechText)
    utterance.lang = lang === 'sw' ? 'sw-KE' : 'en-US'
    utterance.rate = 0.95

    utterance.onend = () => setSpeakingId(null)
    utterance.onerror = () => setSpeakingId(null)

    setSpeakingId(tip.id)
    window.speechSynthesis.speak(utterance)
  }

  const handleCopyOrShare = async (tip: HealthByte, e: React.MouseEvent) => {
    e.stopPropagation()
    const textToShare = `💡 ${lang === 'sw' ? `Dondoo ya Afya ya ${BRAND.name}` : `${BRAND.name} Health Byte`}:
${lang === 'sw' ? tip.titleSw : tip.titleEn}
"${lang === 'sw' ? tip.tipSw : tip.tipEn}"

✅ ${lang === 'sw' ? 'Kitendo cha Leo' : "Today's Action"}: ${lang === 'sw' ? tip.actionItemSw : tip.actionItemEn}
🔬 ${lang === 'sw' ? 'Sayansi Mwilini' : 'Mechanism'}: ${lang === 'sw' ? tip.mechanismSw : tip.mechanismEn}
📚 ${lang === 'sw' ? 'Ushahidi' : 'Evidence'}: ${lang === 'sw' ? tip.evidenceBadgeSw : tip.evidenceBadgeEn}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: lang === 'sw' ? tip.titleSw : tip.titleEn,
          text: textToShare,
        })
        return
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(textToShare)
      setCopiedId(tip.id)
      setTimeout(() => setCopiedId(null), 2500)
    } catch {
      // Ignored
    }
  }

  const handleAskDoctor = (tip: HealthByte, e: React.MouseEvent) => {
    e.stopPropagation()
    navigate(`/doctor?prompt=${encodeURIComponent(tip.doctorPrompt)}`)
  }

  const isDark = theme === 'dark' || (theme === 'auto' && true)

  return (
    <div
      id={id}
      className={`rounded-2xl sm:rounded-3xl ${
        isDark
          ? 'bg-slate-900/90 border border-slate-800 text-slate-100 shadow-xl'
          : 'bg-white border border-slate-200 text-slate-900 shadow-sm'
      } p-3.5 sm:p-5 space-y-3.5 transition-all ${className}`}
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 flex items-center justify-center font-bold shrink-0 shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black tracking-tight truncate flex items-center gap-1.5">
              <span>{title || (lang === 'sw' ? 'Dondoo za Afya Zinazopanuka' : 'Expandable Health Tips')}</span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.2 text-[9px] font-bold text-emerald-400">
                <Flame className="h-2.5 w-2.5 text-amber-400 fill-amber-400" />
                <span>{filteredTips.length}</span>
              </span>
            </h3>
            <p className="text-[10.5px] sm:text-[11px] text-slate-400 truncate">
              {subtitle || (lang === 'sw' ? 'Gusa dondoo yoyote kuona maelezo ya kina na vitendo' : 'Tap any tip to reveal in-depth mechanism & daily actions')}
            </p>
          </div>
        </div>

        {/* Global Expand All / Collapse All */}
        <button
          type="button"
          onClick={() => {
            if (expandedIds.size === filteredTips.length) {
              setExpandedIds(new Set())
            } else {
              setExpandedIds(new Set(filteredTips.map((t) => t.id)))
            }
          }}
          className={`text-[10.5px] sm:text-[11px] font-bold px-2.5 py-1 rounded-lg transition active:scale-95 shrink-0 ${
            isDark
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
          }`}
        >
          {expandedIds.size === filteredTips.length
            ? (lang === 'sw' ? 'Kunja Yote' : 'Collapse All')
            : (lang === 'sw' ? 'Panua Yote' : 'Expand All')}
        </button>
      </div>

      {/* Category Filter Chips */}
      {allowFilter && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id
            const count = cat.id === 'all' ? tips.length : tips.filter((t) => t.category === cat.id).length
            if (cat.id !== 'all' && count === 0) return null

            return (
              <button
                key={cat.id}
                id={`filter-chip-${cat.id}`}
                aria-label={`Filter by ${cat.labelEn}`}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-full text-[10.5px] sm:text-[11px] font-bold whitespace-nowrap transition active:scale-95 flex items-center gap-1 shrink-0 ${
                  isSelected
                    ? 'bg-emerald-500 text-slate-950 shadow-sm font-black'
                    : isDark
                    ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/60'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200'
                }`}
              >
                <span>{lang === 'sw' ? cat.labelSw : cat.labelEn}</span>
                <span
                  className={`text-[9.5px] px-1 rounded-full ${
                    isSelected ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-700/40 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Tips List */}
      <div className="space-y-2.5" role="list">
        {displayedTips.map((tip) => {
          const isExpanded = expandedIds.has(tip.id)
          const badge = tip.badgeColor
          const isCurrentlySpeaking = speakingId === tip.id
          const isCurrentlyCopied = copiedId === tip.id

          return (
            <div
              key={tip.id}
              id={`tip-card-${tip.id}`}
              className={`rounded-xl sm:rounded-2xl transition-all duration-200 border overflow-hidden ${
                isExpanded
                  ? isDark
                    ? 'bg-slate-950/90 border-emerald-500/40 shadow-lg ring-1 ring-emerald-500/20'
                    : 'bg-white border-emerald-500/50 shadow-md ring-1 ring-emerald-500/20'
                  : isDark
                  ? 'bg-slate-900/60 hover:bg-slate-800/60 border-slate-800/80'
                  : 'bg-slate-50 hover:bg-slate-100/80 border-slate-200'
              }`}
            >
              {/* Card Summary Header (Tappable to expand without page navigation) */}
              <button
                type="button"
                onClick={() => toggleExpand(tip.id)}
                aria-expanded={isExpanded}
                aria-controls={`tip-details-${tip.id}`}
                className="w-full p-3 sm:p-3.5 text-left flex items-start justify-between gap-3 focus:outline-hidden"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="text-xl sm:text-2xl mt-0.5 shrink-0 select-none">{tip.icon}</span>
                  <div className="min-w-0 space-y-0.5">
                    {/* Category pill */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.2 rounded-md text-[9.5px] sm:text-[10px] font-bold border ${badge.bg} ${badge.border} ${badge.text}`}
                      >
                        {lang === 'sw' ? tip.categoryLabelSw : tip.categoryLabelEn}
                      </span>
                      <span
                        className={`text-[9.5px] font-medium ${
                          isDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {lang === 'sw' ? tip.evidenceBadgeSw : tip.evidenceBadgeEn}
                      </span>
                    </div>

                    {/* Title */}
                    <h4
                      className={`text-xs sm:text-sm font-black tracking-tight leading-snug ${
                        isExpanded
                          ? 'text-emerald-400'
                          : isDark
                          ? 'text-white'
                          : 'text-slate-900'
                      }`}
                    >
                      {lang === 'sw' ? tip.titleSw : tip.titleEn}
                    </h4>

                    {/* Brief snippet when collapsed */}
                    {!isExpanded && (
                      <p
                        className={`text-[11px] sm:text-xs line-clamp-1 ${
                          isDark ? 'text-slate-300 font-normal' : 'text-slate-600'
                        }`}
                      >
                        {lang === 'sw' ? tip.tipSw : tip.tipEn}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right side controls: Expand indicator */}
                <div className="flex items-center gap-1.5 shrink-0 mt-1">
                  <div
                    className={`h-6 w-6 rounded-lg flex items-center justify-center transition-transform duration-200 ${
                      isExpanded
                        ? 'bg-emerald-500 text-slate-950 rotate-180'
                        : isDark
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </div>
                </div>
              </button>

              {/* Expanded In-Depth Details (Rendered inline without navigation) */}
              {isExpanded && (
                <div
                  id={`tip-details-${tip.id}`}
                  role="region"
                  aria-labelledby={`tip-card-${tip.id}`}
                  className={`px-3.5 pb-3.5 pt-1 space-y-3 text-xs border-t animate-in fade-in-50 duration-200 ${
                    isDark ? 'border-slate-800/80' : 'border-slate-100'
                  }`}
                >
                  {/* Full High-Impact Clinical Tip */}
                  <div
                    className={`p-3 rounded-xl leading-relaxed font-medium ${
                      isDark
                        ? 'bg-slate-900/90 text-slate-100 border border-slate-800'
                        : 'bg-slate-50 text-slate-800 border border-slate-200/80'
                    }`}
                  >
                    <p className="text-[12px] sm:text-xs">
                      {lang === 'sw' ? tip.tipSw : tip.tipEn}
                    </p>
                  </div>

                  {/* ⚡ Today's Action Item */}
                  <div
                    className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                      isDark
                        ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-100'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    }`}
                  >
                    <div className="h-5 w-5 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Zap className="h-3.5 w-3.5" />
                    </div>
                    <div className="text-[11px] sm:text-xs leading-relaxed">
                      <span className="font-extrabold text-emerald-400 uppercase tracking-wider block text-[10px] mb-0.5">
                        {lang === 'sw' ? '⚡ Kitendo cha Leo (Action Item):' : "⚡ Today's Practical Action:"}
                      </span>
                      <span>{lang === 'sw' ? tip.actionItemSw : tip.actionItemEn}</span>
                    </div>
                  </div>

                  {/* 🔬 Biological Mechanism / How it works */}
                  <div
                    className={`p-3 rounded-xl border space-y-1 ${
                      isDark
                        ? 'bg-slate-900/60 border-slate-800 text-slate-300'
                        : 'bg-slate-100/70 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[10.5px] sm:text-[11px] text-teal-400">
                      <span>🔬</span>
                      <span>
                        {lang === 'sw'
                          ? 'Sayansi na Mfumo wa Mwili (How It Works):'
                          : 'Biological Mechanism & Physiology:'}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs leading-relaxed text-slate-300">
                      {lang === 'sw' ? tip.mechanismSw : tip.mechanismEn}
                    </p>
                  </div>

                  {/* Evidence & Action Bar */}
                  <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
                    {/* Evidence badge */}
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                      <Award className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                      <span>{lang === 'sw' ? tip.evidenceBadgeSw : tip.evidenceBadgeEn}</span>
                    </div>

                    {/* Interactive Action Buttons */}
                    <div className="flex items-center gap-1.5">
                      {/* Audio Narration Button */}
                      <button
                        type="button"
                        onClick={(e) => handleSpeak(tip, e)}
                        aria-label={isCurrentlySpeaking ? 'Stop speaking' : 'Read aloud'}
                        title={lang === 'sw' ? 'Soma kwa sauti' : 'Read aloud'}
                        className={`p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 active:scale-95 ${
                          isCurrentlySpeaking
                            ? 'bg-emerald-500 text-slate-950 animate-pulse font-black'
                            : isDark
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {isCurrentlySpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                        <span className="hidden sm:inline">
                          {isCurrentlySpeaking
                            ? (lang === 'sw' ? 'Inasoma...' : 'Speaking...')
                            : (lang === 'sw' ? 'Sikiliza' : 'Listen')}
                        </span>
                      </button>

                      {/* Copy / Share Button */}
                      <button
                        type="button"
                        onClick={(e) => handleCopyOrShare(tip, e)}
                        aria-label="Share or copy tip"
                        title={lang === 'sw' ? 'Shiriki dondoo' : 'Share tip'}
                        className={`p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 active:scale-95 ${
                          isCurrentlyCopied
                            ? 'bg-emerald-500 text-slate-950 font-black'
                            : isDark
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {isCurrentlyCopied ? <Check className="h-3.5 w-3.5 text-slate-950" /> : <Share2 className="h-3.5 w-3.5" />}
                        <span className="hidden sm:inline">
                          {isCurrentlyCopied
                            ? (lang === 'sw' ? 'Imenakiliwa!' : 'Copied!')
                            : (lang === 'sw' ? 'Shiriki' : 'Share')}
                        </span>
                      </button>

                      {/* Ask the coach */}
                      <button
                        type="button"
                        onClick={(e) => handleAskDoctor(tip, e)}
                        className="px-2.5 py-1 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-300 font-bold text-[10.5px] sm:text-[11px] flex items-center gap-1 active:scale-95 transition"
                      >
                        <Bot className="h-3.5 w-3.5 text-teal-400" />
                        <span>{lang === 'sw' ? `Muulize ${BRAND.coachName.sw}` : `Ask the ${BRAND.coachName.en}`}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {filteredTips.length === 0 && (
          <div className="p-4 rounded-xl text-center text-xs text-slate-400 bg-slate-950/40 border border-slate-800">
            {lang === 'sw' ? 'Hakuna dondoo katika kitengo hiki kwa sasa.' : 'No tips found in this category.'}
          </div>
        )}
      </div>

      {/* Show More / Show Less Toggle (if maxItems provided and more exist) */}
      {maxItems && filteredTips.length > maxItems && (
        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className={`text-xs font-bold px-4 py-2 rounded-xl transition active:scale-95 ${
              isDark
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
            }`}
          >
            {showAll
              ? (lang === 'sw' ? `Onyesha Dondoo ${maxItems} Pekee` : `Show First ${maxItems} Tips`)
              : (lang === 'sw' ? `Ona Dondoo Zote (${filteredTips.length})` : `Show All ${filteredTips.length} Tips`)}
          </button>
        </div>
      )}
    </div>
  )
}
