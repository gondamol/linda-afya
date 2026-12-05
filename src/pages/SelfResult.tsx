import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Activity,
  Bot,
  Calendar,
  Check,
  ChevronRight,
  PhoneCall,
  RotateCcw,
  Share2,
  ShieldAlert,
  UserPlus,
  Utensils,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { RiskLenses } from '../components/RiskLenses'
import { ExpandableTips } from '../components/ExpandableTips'
import { guidanceEngine } from '../ai/guidance'
import { ageFromDob } from '../db/ids'
import { followupStatus } from '../db/longitudinal'
import { getSelfScreen, listSelfScreens } from '../db/selfScreen'
import { getTopic } from '../learn/content'
import { RISK_BAND_RANK } from '../scoring/perCondition'
import { notificationPermission, requestNotifications, showNotification } from '../lib/notify'
import { pushAvailable, subscribeToPush } from '../lib/push'
import { getPublicUser } from '../auth/publicAuth'
import { usePublicSession } from '../auth/usePublicSession'
import { scoreCvd } from '../scoring/cvd'
import { bmiFromMeasurements, scoreFindrisc } from '../scoring/findrisc'
import { triageBp } from '../scoring/htn'
import { combineRisk } from '../scoring/combined'
import { getRecommendedHealthBytes } from '../data/dailyHealthBytes'
import type { RiskBand } from '../scoring/perCondition'
import { useI18n } from '../i18n/I18nContext'
import { BRAND } from '../brand'
import { Ico } from '../components/Ico'

function relevantTopics(
  diabetes: RiskBand,
  bp: RiskBand | null,
  cvd: RiskBand,
): string[] {
  const ids = ['prevent', 'numbers']
  const raised = (b: RiskBand | null) => b != null && RISK_BAND_RANK[b] >= RISK_BAND_RANK.raised
  if (raised(diabetes)) ids.unshift('findrisc')
  if (raised(cvd) || raised(bp)) ids.unshift('cvd-chart')
  return [...new Set(ids)].slice(0, 4)
}

interface HeroStyle {
  bgGradient: string
  borderColor: string
  textColor: string
  badgeBg: string
  icon: string
  titleEn: string
  titleSw: string
  msgEn: string
  msgSw: string
}

const HERO_MAP: Record<RiskBand, HeroStyle> = {
  low: {
    bgGradient: 'from-primary-soft via-surface to-primary-soft',
    borderColor: 'border-primary-ink/30',
    textColor: 'text-primary-ink',
    badgeBg: 'bg-primary-soft text-primary-ink border-primary-ink/30',
    icon: '🟢',
    titleEn: 'Great news! Your risk is low.',
    titleSw: 'Habari njema! Hatari yako ni ndogo.',
    msgEn: 'Keep maintaining your balanced African diet, regular walking, and healthy lifestyle habits.',
    msgSw: 'Endelea kudumisha mlo bora wa asili, mazoezi ya kila siku, na tabia njema za afya.',
  },
  borderline: {
    bgGradient: 'from-accent-soft via-surface to-accent-soft',
    borderColor: 'border-accent/50',
    textColor: 'text-warn-ink',
    badgeBg: 'bg-accent-soft text-warn-ink border-accent/50',
    icon: '🟡',
    titleEn: 'Your risk is borderline.',
    titleSw: 'Hatari yako ni ya wastani.',
    msgEn: 'Small changes made right now can prevent major blood pressure and diabetes complications.',
    msgSw: 'Mabadiliko madogo ya mlo na mazoezi sasa yanaweza kuzuia matatizo makubwa baadaye.',
  },
  raised: {
    bgGradient: 'from-accent-soft via-surface to-risk-high/10',
    borderColor: 'border-accent/50',
    textColor: 'text-warn-ink',
    badgeBg: 'bg-accent-soft text-warn-ink border-accent/50',
    icon: '🟠',
    titleEn: 'Action needed: Raised risk detected.',
    titleSw: 'Hatua inahitajika: Hatari imeongezeka.',
    msgEn: 'We recommend seeing a healthcare provider or community health promoter (CHP) within the next month.',
    msgSw: 'Inashauriwa kumwona mhudumu wa afya au daktari ndani ya mwezi ujao kwa uchunguzi zaidi.',
  },
  high: {
    bgGradient: 'from-risk-urgent/10 via-surface to-risk-urgent/10',
    borderColor: 'border-risk-urgent/50',
    textColor: 'text-risk-urgent-ink',
    badgeBg: 'bg-risk-urgent/10 text-risk-urgent-ink border-risk-urgent/50',
    icon: '🔴',
    titleEn: 'Urgent: Please visit a health facility this week.',
    titleSw: 'Dharura: Tafadhali tembelea kituo cha afya wiki hii.',
    msgEn: 'Multiple elevated cardiometabolic indicators detected. Professional clinical evaluation is recommended.',
    msgSw: 'Vipimo vinaonyesha viashiria vilivyoongezeka. Unashauriwa kufanya tathmini ya daktari hospitalini.',
  },
  very_high: {
    bgGradient: 'from-risk-urgent/10 via-canvas to-risk-urgent/10',
    borderColor: 'border-risk-urgent/50',
    textColor: 'text-risk-urgent-ink',
    badgeBg: 'bg-risk-urgent/10 text-risk-urgent-ink border-risk-urgent/50',
    icon: '🔴',
    titleEn: 'Urgent: Immediate clinical evaluation required.',
    titleSw: 'Dharura: Tathmini ya haraka ya daktari inahitajika.',
    msgEn: 'High cardiovascular and metabolic risk score. Please consult a qualified doctor at a nearby hospital promptly.',
    msgSw: 'Alama ya juu ya hatari ya moyo na kimetaboliki. Tafadhali muone daktari hospitalini bila kuchelewa.',
  },
}

export function SelfResult() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const { user: publicUser } = usePublicSession()
  const [reminderOn, setReminderOn] = useState(notificationPermission() === 'granted')
  const [copied, setCopied] = useState(false)

  const allScreens = useLiveQuery(() => listSelfScreens(), [], [])
  const rec = useLiveQuery(() => getSelfScreen(id), [id])

  if (rec === undefined) {
    return (
      <AndroidShell title={t('self_result_title')}>
        <div className="p-8 text-center space-y-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary-ink border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-muted">{t('loading')}</p>
        </div>
      </AndroidShell>
    )
  }

  if (rec === null || !rec) {
    return (
      <AndroidShell title={t('self_result_title')} onBack={() => navigate('/')}>
        <div className="p-8 text-center space-y-4">
          <p className="text-sm text-muted">Result record not found on this phone.</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            {lang === 'sw' ? 'Rudi Nyumbani' : 'Return Home'}
          </button>
        </div>
      </AndroidShell>
    )
  }

  const age = ageFromDob(rec.dob)
  const bmi = bmiFromMeasurements(rec.weight, rec.height)
  const findrisc = scoreFindrisc({
    ageYears: age,
    bmi,
    waistCm: rec.waist ?? 0,
    sex: rec.sex,
    onAntihypertensives: rec.on_antihypertensives,
    historyHighGlucose: rec.history_high_glucose,
  })
  const cvd = scoreCvd({
    hasDiabetes: rec.has_diabetes,
    sex: rec.sex,
    isSmoker: rec.is_smoker,
    ageYears: age,
    sbp: rec.sbp ?? 120,
  })
  const htn = rec.sbp != null && rec.dbp != null ? triageBp(rec.sbp, rec.dbp) : undefined
  const combined = combineRisk(findrisc, cvd, htn)

  const guidance = guidanceEngine
    .advise({
      sex: rec.sex,
      ageYears: age,
      bmi,
      waistCm: rec.waist ?? 0,
      isSmoker: rec.is_smoker,
      hasDiabetes: rec.has_diabetes,
      onAntihypertensives: rec.on_antihypertensives,
      findriscRefer: findrisc.referForGlucoseTest,
      cvdColour: cvd.colour,
      htnCategory: htn?.category,
      isCrisis: htn?.isCrisis ?? false,
      combinedLevel: combined.level,
      riskFactors: {},
    })
    .slice(0, 4)

  const tailoredHealthBytes = getRecommendedHealthBytes({
    hasDiabetes: rec.has_diabetes,
    findriscScore: rec.findrisc_score,
    sbp: rec.sbp,
    dbp: rec.dbp,
    worstBand: rec.worst_band,
  })

  const hero = HERO_MAP[rec.worst_band] || HERO_MAP.low
  const dueDate = rec.next_screen_at.slice(0, 10)
  const overdue = followupStatus(rec.next_screen_at) === 'overdue'
  const isHighRisk = rec.worst_band === 'high' || rec.worst_band === 'very_high'
  const isRaisedOrWorse = RISK_BAND_RANK[rec.worst_band] >= RISK_BAND_RANK.raised
  const isFirstScreen = allScreens && allScreens.length <= 1

  async function enableReminder() {
    const perm = await requestNotifications()
    if (perm === 'granted') {
      setReminderOn(true)
      showNotification(t('self_reminder_set_title'), t('self_reminder_set_body', { date: dueDate }))
      if (pushAvailable()) {
        const u = await getPublicUser()
        if (u) void subscribeToPush(u.id)
      }
    }
  }

  // Doctor Share text generator
  const handleShareWithDoctor = async () => {
    const summaryText = `*${BRAND.name} Kenya — Cardiometabolic Screening Summary*\n` +
      `Date: ${rec.created_at.slice(0, 10)}\n` +
      `Demographics: ${rec.sex.toUpperCase()}, Age ${age} (DOB: ${rec.dob})\n` +
      `BMI: ${bmi.toFixed(1)} kg/m² (${rec.weight}kg, ${rec.height}cm)\n` +
      `Waist: ${rec.waist ? `${rec.waist}cm` : 'Not recorded'}\n` +
      `Smoking: ${rec.is_smoker ? 'Yes' : 'No'}\n` +
      `Diabetes History: ${rec.has_diabetes ? 'Yes' : 'No'}\n` +
      `BP Meds: ${rec.on_antihypertensives ? 'Yes' : 'No'}\n` +
      `Blood Pressure: ${rec.sbp && rec.dbp ? `${rec.sbp}/${rec.dbp} mmHg` : 'Non-lab surrogate model'}\n` +
      `----------------------------------------\n` +
      `FINDRISC Score: ${rec.findrisc_score} pts (${rec.diabetes_band})\n` +
      `WHO 10-Yr CVD Risk: ${rec.cvd_colour} (${rec.cvd_band})\n` +
      `Worst Risk Band: ${rec.worst_band.toUpperCase()}\n` +
      `Recommended Re-Screen: ${dueDate}\n` +
      `Generated by ${BRAND.name} (${BRAND.url})`

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${BRAND.name} Health Screening Report`,
          text: summaryText,
        })
        return
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(summaryText)
      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    } catch {
      // Ignored
    }
  }

  return (
    <AndroidShell
      title={lang === 'sw' ? 'Matokeo ya Uchunguzi' : 'Your Screening Results'}
      subtitle={`${age} yrs • ${rec.sex} • ${rec.created_at.slice(0, 10)}`}
      onBack={() => navigate('/')}
    >
      <div className="p-4 space-y-4 max-w-md mx-auto text-ink pb-16">
        
        {/* 1. Risk Result Hero Card with Traffic Light Metaphor */}
        <div className={`rounded-3xl bg-gradient-to-br ${hero.bgGradient} p-5 border ${hero.borderColor} shadow-2xl relative overflow-hidden`}>
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${hero.badgeBg} uppercase tracking-wider`}>
              <Ico e={hero.icon} />
              <span>{rec.worst_band.replace('_', ' ')}</span>
            </span>
            <span className="text-xs text-muted font-medium">
              {rec.created_at.slice(0, 10)}
            </span>
          </div>

          <h2 className="mt-3 text-xl font-black text-ink tracking-tight leading-snug">
            {lang === 'sw' ? hero.titleSw : hero.titleEn}
          </h2>

          <p className="mt-1 text-xs text-ink leading-relaxed font-normal">
            {lang === 'sw' ? hero.msgSw : hero.msgEn}
          </p>

          {/* Quick Doctor Share & Re-screen Action Pill */}
          <div className="mt-4 flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleShareWithDoctor}
              className="flex-1 py-2.5 px-3 rounded-xl bg-surface/10 hover:bg-surface/20 text-ink font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-primary-ink" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copied ? (lang === 'sw' ? 'Imenakiliwa!' : 'Copied!') : (lang === 'sw' ? 'Mtumie Daktari' : 'Share with Doctor')}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/screen/new')}
              className="py-2.5 px-3 rounded-xl bg-surface/90 hover:bg-raised text-ink font-semibold text-xs border border-line flex items-center justify-center gap-1 active:scale-95 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{lang === 'sw' ? 'Pima Tena' : 'Re-test'}</span>
            </button>
          </div>
        </div>

        {/* Emergency Banner: ONLY displayed when High or Very High */}
        {isHighRisk && (
          <div className="rounded-2xl bg-risk-urgent/10 border-2 border-risk-urgent/50 p-4 space-y-2.5 shadow-xl animate-in">
            <div className="flex items-center gap-2 text-risk-urgent-ink font-black text-sm">
              <ShieldAlert className="h-5 w-5 text-risk-urgent-ink shrink-0" />
              <span>{lang === 'sw' ? 'Tahadhari ya Dharura (Emergency Notice)' : 'Urgent Clinical Action Recommended'}</span>
            </div>
            <p className="text-xs text-risk-urgent-ink leading-relaxed">
              {lang === 'sw'
                ? 'Kama unahisi maumivu ya kifua, kizunguzungu kikali, kupoteza uwezo wa kuongea au nguvu upande mmoja, fika kituo cha dharura mara moja.'
                : 'If you experience crushing chest pain, shortness of breath, sudden facial weakness, or acute dizziness, seek immediate emergency care.'}
            </p>
            <div className="pt-1 flex items-center justify-between text-xs font-bold text-risk-urgent-ink">
              <a href="tel:999" className="flex items-center gap-1 underline">
                <PhoneCall className="h-3 w-3" />
                <span>Kenya: 999 / 112</span>
              </a>
              <a href="tel:1199" className="flex items-center gap-1 underline">
                <span>Red Cross: 1199</span>
              </a>
            </div>
          </div>
        )}

        {/* 2. Condition-Specific Cards (FINDRISC, CVD, Blood Pressure) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
              {lang === 'sw' ? 'Tathmini ya Kila Ugonjwa' : 'Condition Breakdown'}
            </h3>
            <span className="text-xs text-muted">WHO / FINDRISC</span>
          </div>

          <div className="bg-surface/80 rounded-2xl p-4 border border-line shadow-md">
            <RiskLenses findrisc={findrisc} cvd={cvd} htn={htn} />
          </div>
        </div>

        {/* 3. Personalized Next Steps Section */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
              {lang === 'sw' ? 'Hatua Zinazopendekezwa Kwako' : 'Your Personalized Next Steps'}
            </h3>
            <span className="text-xs text-primary-ink font-semibold">Priority</span>
          </div>

          {/* CTA 1: AI Doctor Guidance (if raised or worse) */}
          {isRaisedOrWorse && (
            <button
              type="button"
              onClick={() => navigate('/doctor')}
              className="w-full p-4 rounded-2xl bg-gradient-to-r from-primary-soft via-surface to-primary-soft border border-primary-ink/30 text-left flex items-center justify-between gap-3 active:scale-98 transition group shadow-lg"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-primary-soft text-primary-ink flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-ink">
                    {lang === 'sw' ? `Ongea na ${BRAND.coachName.sw}` : `Ask the ${BRAND.coachName.en}`}
                  </h4>
                  <p className="text-xs text-ink mt-0.5">
                    {lang === 'sw'
                      ? 'Pata mwongozo maalum kuhusu matokeo haya ya hatari.'
                      : 'Get clinical next steps & local clinic preparation in EN/SW.'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-primary-ink group-hover:translate-x-0.5 transition shrink-0" />
            </button>
          )}

          {/* CTA 2: Save Results / Create Account (if not logged in or first screen) */}
          {(!publicUser || isFirstScreen) && (
            <button
              type="button"
              onClick={() => navigate('/screen/account')}
              className="w-full p-4 rounded-2xl bg-gradient-to-r from-primary-soft via-surface to-surface border border-primary-ink/30 text-left flex items-center justify-between gap-3 active:scale-98 transition group shadow-lg"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-primary-soft text-primary-ink flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-ink">
                    {lang === 'sw' ? 'Hifadhi Matokeo Yako — Fungua Akaunti' : 'Save Your Results — Create Free Account'}
                  </h4>
                  <p className="text-xs text-ink mt-0.5">
                    {lang === 'sw'
                      ? 'Weka kumbukumbu ya vipimo na ufuatiliaji wa muda mrefu.'
                      : 'Never lose your health history & receive scheduled checkup SMS.'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-primary-ink group-hover:translate-x-0.5 transition shrink-0" />
            </button>
          )}

          {/* CTA 3: Glycemic Impact of Kenyan Meals (if diabetes or raised FINDRISC) */}
          {(rec.has_diabetes || findrisc.score >= 12) && (
            <button
              type="button"
              onClick={() => navigate('/food')}
              className="w-full p-3.5 rounded-2xl bg-surface/90 border border-accent/50 text-left flex items-center justify-between gap-3 active:scale-98 transition group"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-accent-soft text-warn-ink flex items-center justify-center shrink-0">
                  <Utensils className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-ink">
                    {lang === 'sw' ? 'Pima Athari ya Vyakula Vyako (Ugali, Chapati, Githeri)' : 'Analyze Your Meal’s Glycemic Impact'}
                  </h4>
                  <p className="text-xs text-muted">
                    {lang === 'sw' ? 'Jifunze kubadili wanga ili kudhibiti sukari.' : 'Unrefined traditional grain swaps for blood glucose control.'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-warn-ink shrink-0" />
            </button>
          )}

          {/* CTA 4: 30-Day Protocol (if BP meds or hypertension) */}
          {(rec.on_antihypertensives || (rec.sbp && rec.sbp >= 140)) && (
            <button
              type="button"
              onClick={() => navigate('/plan')}
              className="w-full p-3.5 rounded-2xl bg-surface/90 border border-primary-ink/30 text-left flex items-center justify-between gap-3 active:scale-98 transition group"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-primary-soft text-primary-ink flex items-center justify-center shrink-0">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-ink">
                    {lang === 'sw' ? 'Mpango wa Siku 30 wa Kudhibiti Shinikizo' : '30-Day Blood Pressure Reduction Protocol'}
                  </h4>
                  <p className="text-xs text-muted">
                    {lang === 'sw' ? 'Mlo usio na chumvi nyingi na mwongozo wa mazoezi.' : 'Evidence-based sodium reduction and daily activity tracker.'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-primary-ink shrink-0" />
            </button>
          )}
        </div>

        {/* 4. Actionable Clinical Guidance Checklist */}
        <section className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted px-1">
            {lang === 'sw' ? 'Miongozo ya Afya ya Papo Hapo' : 'Clinical Health Guidance'}
          </h3>
          <ul className="space-y-2">
            {guidance.map((g) => (
              <li key={g.id} className="p-3.5 rounded-2xl bg-surface/80 border border-line flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />
                <div>
                  <p className="text-xs font-bold text-ink">{t(g.titleKey)}</p>
                  <p className="text-xs text-ink mt-0.5 leading-relaxed">{t(g.messageKey)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 5. In-Depth Expandable Health Tips (Tap to view actionable mechanisms without leaving page) */}
        <ExpandableTips
          tips={tailoredHealthBytes}
          title={lang === 'sw' ? 'Dondoo za Afya Zilizoboreshwa Kwako' : 'Tailored Health Tips (Tap to Expand)'}
          subtitle={lang === 'sw' ? 'Gusa kuona sayansi, vitendo vya leo na mlo wa kienyeji' : 'Tap to reveal biological mechanisms & daily action items'}
          defaultExpandedId={tailoredHealthBytes[0]?.id}
          maxItems={4}
          theme="dark"
          id="self-result-expandable-tips"
        />

        {/* 6. Health Education Topics */}
        <section className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted px-1">
            {t('self_learn_title')}
          </h3>
          <div className="flex flex-wrap gap-2">
            {relevantTopics(rec.diabetes_band, rec.bp_band, rec.cvd_band).map((topicId) => {
              const topic = getTopic(topicId)
              if (!topic) return null
              return (
                <Link
                  key={topicId}
                  to={`/library/${topicId}`}
                  className="rounded-xl border border-primary-ink/30 bg-primary-soft px-3 py-2 text-xs font-semibold text-primary-ink hover:bg-primary-soft flex items-center gap-1.5 active:scale-95 transition"
                >
                  <Ico e={topic.icon} />
                  <span>{topic.title[lang]}</span>
                </Link>
              )
            })}
          </div>
        </section>

        {/* 6. Scheduled Follow-up Recheck */}
        <section className="p-4 rounded-2xl bg-surface/90 border border-line space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-ink">
              {t('self_recheck_title')}
            </h4>
            <span className="text-xs font-bold text-primary-ink">
              {dueDate}
            </span>
          </div>
          <p className="text-xs text-ink">
            {overdue ? t('self_recheck_overdue') : t('self_recheck_on', { date: dueDate })}
          </p>
          {reminderOn ? (
            <p className="text-xs font-bold text-primary-ink flex items-center gap-1 pt-1">
              <Check className="h-3.5 w-3.5" />
              <span>{t('self_reminder_on')}</span>
            </p>
          ) : (
            <button
              type="button"
              onClick={() => void enableReminder()}
              className="mt-2 w-full py-2.5 px-3 rounded-xl bg-raised hover:bg-line text-ink text-xs font-bold border border-line active:scale-95 transition"
            >
              <Ico e="🔔" /> {t('self_reminder_enable')}
            </button>
          )}
        </section>

        {/* Footer CTAs */}
        <div className="pt-2 space-y-2">
          <button
            type="button"
            onClick={() => navigate('/screen/new')}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-primary to-primary-hover hover:from-primary hover:to-primary-hover text-white font-black text-sm flex items-center justify-center gap-2 active:scale-98 transition shadow-lg shadow-black/10"
          >
            <Activity className="h-4 w-4" />
            <span>{t('self_screen_again')}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full py-3 px-4 rounded-2xl bg-surface hover:bg-raised text-ink font-bold text-xs border border-line flex items-center justify-center gap-1 active:scale-98 transition"
          >
            <span>{lang === 'sw' ? 'Rudi kwenye Dashibodi' : 'Return to Dashboard'}</span>
          </button>
        </div>

      </div>
    </AndroidShell>
  )
}
