import { useState } from 'react'
import {
  HelpCircle,
  Search,
  ChevronDown,
  Sparkles,
  Heart,
  Activity,
  Utensils,
  Pill,
  Flame,
  Bot,
  Copy,
  CheckCircle2,
  BookOpen,
} from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import { COMMON_HEALTH_QUESTIONS, type FAQItem } from '../../data/healthFaqs'
import type { UserBiometricProfile } from '../../types/navigator'
import { BRAND } from '../../brand'
import { Ico } from '../Ico'

interface Props {
  profile: UserBiometricProfile
  onConsultAI: (prompt: string, category: FAQItem['category']) => void
}

export function CommonHealthQuestions({ profile, onConsultAI }: Props) {
  const { lang } = useI18n()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [expandedId, setExpandedId] = useState<string | null>('bp-reading-meaning')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const categories: { id: string; labelEn: string; labelSw: string; icon: string }[] = [
    { id: 'all', labelEn: 'All Topics', labelSw: 'Mada Zote', icon: '✨' },
    { id: 'hypertension', labelEn: 'Blood Pressure', labelSw: 'Shinikizo la Damu', icon: '❤️' },
    { id: 'diabetes', labelEn: 'Diabetes & Sugar', labelSw: 'Kisukari & Sukari', icon: '🩸' },
    { id: 'nutrition', labelEn: 'Kenyan Nutrition', labelSw: 'Vyakula vya Kenya', icon: '🥗' },
    { id: 'medication', labelEn: 'Medications', labelSw: 'Dawa & Matumizi', icon: '💊' },
    { id: 'lifestyle', labelEn: 'Activity & Waist', labelSw: 'Mazoezi & Kiuno', icon: '🏃' },
  ]

  const filteredQuestions = COMMON_HEALTH_QUESTIONS.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory
    const qText = lang === 'sw' ? `${item.questionSw} ${item.answerSw}` : `${item.questionEn} ${item.answerEn}`
    const matchesSearch = searchQuery.trim() === '' || qText.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-4">
      {/* Top Banner Card */}
      <div className="rounded-2xl border border-primary-ink/30 bg-gradient-to-br from-primary-soft via-white to-primary-soft p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-xs">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-ink text-base leading-tight">
                  {lang === 'sw' ? 'Maswali ya Kawaida ya Afya (Bila Mtandao)' : 'Common Health Questions (works offline)'}
                </h2>
                <span className="rounded-full bg-primary-soft text-primary-ink border border-primary-ink/30 px-2 py-0.5 text-xs font-bold">
                  {lang === 'sw' ? 'Bila intaneti' : 'No internet needed'}
                </span>
              </div>
              <p className="text-xs text-muted mt-1 max-w-xl leading-relaxed">
                {lang === 'sw'
                  ? 'Majibu ya haraka ya kitabibu yaliyoidhinishwa na WHO kuhusu shinikizo, kisukari, dawa na vyakula vya Kenya. Yanasoma hata bila intaneti.'
                  : 'Instant, evidence-based answers to everyday cardiometabolic questions grounded in WHO and Kenya clinical guidelines. Works entirely offline.'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-semibold text-muted">
              {filteredQuestions.length} {lang === 'sw' ? 'maswali yanapatikana' : 'guides available'}
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-4 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === 'sw'
                ? 'Tafuta swali au mada (k.m. chumvi, sembe, sukari ya asubuhi, dozi uliyosahau)...'
                : 'Search questions or keywords (e.g. salt, ugali swap, fasting glucose, missed dose)...'
            }
            className="w-full rounded-xl border border-control bg-surface pl-10 pr-4 py-2.5 text-xs text-ink placeholder:text-muted focus:border-primary-ink focus:outline-none shadow-2xs transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted hover:text-ink"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition active:scale-95 ${
                selectedCategory === cat.id
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-surface text-ink hover:bg-canvas border border-line'
              }`}
            >
              <Ico e={cat.icon} />
              <span>{lang === 'sw' ? cat.labelSw : cat.labelEn}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Questions Accordion List */}
      <div className="space-y-3">
        {filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center text-muted space-y-2">
            <HelpCircle className="h-8 w-8 mx-auto text-muted" />
            <p className="text-sm font-semibold">
              {lang === 'sw' ? 'Hakuna swali linalolingana na utafutaji wako.' : 'No matching questions found.'}
            </p>
            <p className="text-xs text-muted">
              {lang === 'sw'
                ? 'Unaweza kumuuliza daktari wa AI swali hili maalum moja kwa moja.'
                : `You can ask the ${BRAND.coachName.en} this specific inquiry directly.`}
            </p>
            <button
              type="button"
              onClick={() => onConsultAI(searchQuery || 'Clinical inquiry', 'hypertension')}
              className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-primary-hover"
            >
              <Bot className="h-3.5 w-3.5" />
              <span>{lang === 'sw' ? 'Muulize Kocha Sasa' : 'Ask the Coach now'}</span>
            </button>
          </div>
        ) : (
          filteredQuestions.map((item) => {
            const isExpanded = expandedId === item.id
            const questionTitle = lang === 'sw' ? item.questionSw : item.questionEn
            const questionSummary = lang === 'sw' ? item.summarySw : item.summaryEn
            const answerBody = lang === 'sw' ? item.answerSw : item.answerEn
            const clinicalNote = lang === 'sw' ? item.clinicalNoteSw : item.clinicalNoteEn

            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-all ${
                  isExpanded
                    ? 'border-primary-ink/30 bg-surface shadow-sm ring-1 ring-primary-ink/50'
                    : 'border-line bg-surface hover:border-control'
                }`}
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  onClick={() => toggleExpand(item.id)}
                  className="w-full p-4 text-left flex items-start justify-between gap-3 focus:outline-none"
                  aria-expanded={isExpanded}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-canvas px-2 py-0.5 text-xs font-bold text-ink uppercase tracking-wider">
                        {item.category === 'hypertension' && <Heart className="h-2.5 w-2.5 text-risk-urgent-ink" />}
                        {item.category === 'diabetes' && <Activity className="h-2.5 w-2.5 text-warn-ink" />}
                        {item.category === 'nutrition' && <Utensils className="h-2.5 w-2.5 text-primary-ink" />}
                        {item.category === 'medication' && <Pill className="h-2.5 w-2.5 text-secondary-ink" />}
                        {item.category === 'lifestyle' && <Flame className="h-2.5 w-2.5 text-risk-high-ink" />}
                        <span>{item.category}</span>
                      </span>
                      <span className="text-xs text-primary-ink font-bold bg-primary-soft px-1.5 py-0.2 rounded border border-primary-ink/30">
                        {lang === 'sw' ? 'Jibu la Haraka' : 'Quick Guide'}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-ink leading-snug">
                      {questionTitle}
                    </h3>

                    {!isExpanded && (
                      <p className="text-xs text-muted line-clamp-1">
                        {questionSummary}
                      </p>
                    )}
                  </div>

                  <div
                    className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-canvas text-muted transition-transform ${
                      isExpanded ? 'rotate-180 bg-primary-soft text-primary-ink' : ''
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>

                {/* Accordion Body */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-line space-y-3 text-xs leading-relaxed animate-in">
                    {/* Main Answer */}
                    <div className="whitespace-pre-line text-ink bg-canvas p-3.5 rounded-xl border border-line font-normal">
                      {answerBody}
                    </div>

                    {/* Clinical Alert/Note */}
                    {clinicalNote && (
                      <div className="rounded-xl border border-accent/50 bg-accent-soft p-3 text-warn-ink flex items-start gap-2">
                        <Sparkles className="h-4 w-4 text-warn-ink flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">
                            {lang === 'sw' ? 'Ushauri wa Kitabibu: ' : 'Clinical Note: '}
                          </span>
                          {clinicalNote}
                        </div>
                      </div>
                    )}

                    {/* Action Bar: Consult AI with Bio Profile + Copy Answer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
                      <div className="text-xs text-muted font-medium">
                        {lang === 'sw'
                          ? 'Unahitaji ushauri zaidi unaozingatia vipimo vyako?'
                          : 'Need deeper personalization for your exact profile?'}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(`${questionTitle}\n\n${answerBody}`, item.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-muted hover:bg-canvas transition"
                        >
                          {copiedId === item.id ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-primary-ink" />
                              <span>{lang === 'sw' ? 'Imenakiliwa' : 'Copied'}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>{lang === 'sw' ? 'Nakili' : 'Copy'}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const enrichedPrompt = `${item.suggestedPrompt}\n\n[Context: My current BP is ${profile.bpSystolic || 140}/${profile.bpDiastolic || 90} mmHg, Risk: ${profile.riskCategory || 'High'}, FINDRISC: ${profile.findriscScore || 16}/26]`
                            onConsultAI(enrichedPrompt, item.category)
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-primary-hover active:scale-95 transition"
                        >
                          <Bot className="h-3.5 w-3.5" />
                          <span>
                            {lang === 'sw' ? 'Muulize Kocha (Vipimo Vyangu)' : 'Ask the Coach with my readings'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
