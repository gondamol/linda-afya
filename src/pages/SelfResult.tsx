import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Bell,
  Bot,
  Calendar,
  Check,
  ChevronRight,
  Home,
  PhoneCall,
  RotateCcw,
  Share2,
  ShieldAlert,
  UserPlus,
  Utensils,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { RiskLenses } from '../components/RiskLenses'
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
  edge: string
  dot: string
  labelEn: string
  labelSw: string
  titleEn: string
  titleSw: string
  msgEn: string
  msgSw: string
}

// Follow-up timing per band is unchanged from the earlier wording (next month,
// this week, as soon as possible); only the language is plainer.
const HERO_MAP: Record<RiskBand, HeroStyle> = {
  low: {
    edge: 'border-l-risk-low',
    dot: 'bg-risk-low',
    labelEn: 'Low risk',
    labelSw: 'Hatari ndogo',
    titleEn: 'Good news: your risk is low.',
    titleSw: 'Habari njema: hatari yako ni ndogo.',
    msgEn: 'Keep up healthy eating, regular walking and your other good habits.',
    msgSw: 'Endelea na mlo bora, kutembea mara kwa mara na tabia zako nyingine njema.',
  },
  borderline: {
    edge: 'border-l-risk-moderate',
    dot: 'bg-risk-moderate',
    labelEn: 'Borderline risk',
    labelSw: 'Hatari ya wastani',
    titleEn: 'Your risk is borderline.',
    titleSw: 'Hatari yako ni ya wastani.',
    msgEn: 'Small changes to food and activity now can help keep your risk down.',
    msgSw: 'Mabadiliko madogo ya mlo na mazoezi sasa yanaweza kusaidia kupunguza hatari yako.',
  },
  raised: {
    edge: 'border-l-risk-high',
    dot: 'bg-risk-high',
    labelEn: 'Raised risk',
    labelSw: 'Hatari imeongezeka',
    titleEn: 'Your risk is raised.',
    titleSw: 'Hatari yako imeongezeka.',
    msgEn: 'Please see a health worker or Community Health Promoter within the next month to check these results.',
    msgSw: 'Tafadhali mwone mhudumu wa afya au Mhudumu wa Afya ya Jamii ndani ya mwezi ujao ili kukagua matokeo haya.',
  },
  high: {
    edge: 'border-l-risk-urgent',
    dot: 'bg-risk-urgent',
    labelEn: 'High risk',
    labelSw: 'Hatari kubwa',
    titleEn: 'Please visit a health facility this week.',
    titleSw: 'Tafadhali tembelea kituo cha afya wiki hii.',
    msgEn: 'Your answers show high risk. A health worker can confirm the results and advise you.',
    msgSw: 'Majibu yako yanaonyesha hatari kubwa. Mhudumu wa afya anaweza kuthibitisha matokeo na kukushauri.',
  },
  very_high: {
    edge: 'border-l-risk-urgent',
    dot: 'bg-risk-urgent',
    labelEn: 'Very high risk',
    labelSw: 'Hatari kubwa sana',
    titleEn: 'Please see a health worker as soon as possible.',
    titleSw: 'Tafadhali mwone mhudumu wa afya haraka iwezekanavyo.',
    msgEn: 'Your answers show very high risk. Go to a health facility promptly to confirm the results.',
    msgSw: 'Majibu yako yanaonyesha hatari kubwa sana. Nenda kituo cha afya bila kuchelewa ili kuthibitisha matokeo.',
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
          <p className="text-sm text-muted">{lang === 'sw' ? 'Matokeo haya hayapo kwenye simu hii.' : 'This result is not on this phone.'}</p>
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

  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  const card = 'rounded-2xl border border-line bg-surface shadow-sm'
  const nextLinks = [
    isRaisedOrWorse && { to: '/doctor', icon: Bot, tone: 'bg-primary-soft text-primary-ink', title: L('Ask the health coach', 'Muulize kocha wa afya'), desc: L('Questions about these results, in English or Kiswahili', 'Maswali kuhusu matokeo haya, kwa Kiswahili au Kiingereza') },
    (rec.has_diabetes || findrisc.score >= 12) && { to: '/food', icon: Utensils, tone: 'bg-accent-soft text-warn-ink', title: L('Check your meals', 'Kagua milo yako'), desc: L('How Kenyan meals affect blood sugar, with easy swaps', 'Jinsi vyakula vya Kenya vinavyoathiri sukari, na mbadala rahisi') },
    (rec.on_antihypertensives || (rec.sbp != null && rec.sbp >= 140)) && { to: '/plan', icon: Calendar, tone: 'bg-primary-soft text-primary-ink', title: L('Start the 30-day plan', 'Anza mpango wa siku 30'), desc: L('Small weekly steps: less salt, more activity', 'Hatua ndogo za kila wiki: chumvi kidogo, mazoezi zaidi') },
    (!publicUser || isFirstScreen) && { to: '/screen/account', icon: UserPlus, tone: 'bg-secondary/10 text-secondary-ink', title: L('Save your results', 'Hifadhi matokeo yako'), desc: L('Free account: keep your history and get reminders', 'Akaunti ya bure: hifadhi historia na upate ukumbusho') },
  ].filter(Boolean) as { to: string; icon: typeof Bot; tone: string; title: string; desc: string }[]

  return (
    <AndroidShell
      title={L('Your result', 'Matokeo yako')}
      subtitle={`${rec.created_at.slice(0, 10)} · ${age} ${L('yrs', 'miaka')}`}
      onBack={() => navigate('/')}
    >
      <div className="mx-auto max-w-md space-y-5 px-4 pb-24 pt-4 text-ink">
        {/* Status */}
        <section className={`${card} border-l-4 ${hero.edge} p-5`} aria-labelledby="result-title">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <span className={`h-3 w-3 rounded-full ${hero.dot}`} aria-hidden="true" />
            {L(hero.labelEn, hero.labelSw)}
          </span>
          <h1 id="result-title" className="mt-2 text-xl font-extrabold leading-snug tracking-tight">{L(hero.titleEn, hero.titleSw)}</h1>
          <p className="mt-2 text-base leading-relaxed text-muted">{L(hero.msgEn, hero.msgSw)}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={handleShareWithDoctor} className="btn-secondary min-h-tap rounded-xl text-sm">
              {copied ? <Check className="mr-1.5 h-4 w-4" aria-hidden="true" /> : <Share2 className="mr-1.5 h-4 w-4" aria-hidden="true" />}
              {copied ? L('Copied', 'Imenakiliwa') : L('Share', 'Tuma')}
            </button>
            <button type="button" onClick={() => navigate('/screen/new')} className="btn-secondary min-h-tap rounded-xl text-sm">
              <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {L('Check again', 'Pima tena')}
            </button>
          </div>
        </section>

        {/* When to get help now: high and very high only */}
        {isHighRisk && (
          <section role="note" className="rounded-2xl border-2 border-risk-urgent/50 bg-risk-urgent/10 p-4 text-risk-urgent-ink">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              {L('When to get help now', 'Wakati wa kupata msaada sasa')}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed">
              {L(
                'Chest pain, trouble breathing, sudden weakness or a drooping face, or severe dizziness: go to emergency care now.',
                'Maumivu ya kifua, shida ya kupumua, udhaifu wa ghafla au uso kulegea upande mmoja, au kizunguzungu kikali: nenda huduma ya dharura sasa.',
              )}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
              <a href="tel:999" className="inline-flex min-h-tap items-center gap-1.5 rounded-xl bg-risk-urgent px-3 text-risk-on-urgent">
                <PhoneCall className="h-4 w-4" aria-hidden="true" /> 999 / 112
              </a>
              <a href="tel:1199" className="inline-flex min-h-tap items-center rounded-xl border border-risk-urgent/50 px-3">
                {L('Kenya Red Cross 1199', 'Msalaba Mwekundu 1199')}
              </a>
            </div>
          </section>
        )}

        {/* Risk by condition */}
        <section className={`${card} p-4`} aria-label={L('Risk by condition', 'Hatari kwa kila hali')}>
          <RiskLenses findrisc={findrisc} cvd={cvd} htn={htn} />
        </section>

        {/* What to do next */}
        <section aria-labelledby="next-title">
          <h2 id="next-title" className="mb-2 text-base font-bold">{L('What to do next', 'Nini cha kufanya sasa')}</h2>
          {guidance.length ? (
            <ul className={`${card} divide-y divide-line`}>
              {guidance.map((g) => (
                <li key={g.id} className="flex gap-3 px-4 py-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink" aria-hidden="true" />
                  <span>
                    <span className="block text-base font-semibold">{t(g.titleKey)}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-muted">{t(g.messageKey)}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {nextLinks.length ? (
            <ul className={`${card} mt-3 divide-y divide-line overflow-hidden`}>
              {nextLinks.map((n) => (
                <li key={n.to}>
                  <button type="button" onClick={() => navigate(n.to)} className="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left hover:bg-canvas">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${n.tone}`}>
                      <n.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold">{n.title}</span>
                      <span className="block text-sm text-muted">{n.desc}</span>
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        {/* Learn more */}
        <section aria-labelledby="learn-title">
          <h2 id="learn-title" className="mb-2 text-base font-bold">{t('self_learn_title')}</h2>
          <div className="flex flex-wrap gap-2">
            {relevantTopics(rec.diabetes_band, rec.bp_band, rec.cvd_band).map((topicId) => {
              const topic = getTopic(topicId)
              if (!topic) return null
              return (
                <Link
                  key={topicId}
                  to={`/library/${topicId}`}
                  className="inline-flex min-h-tap items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-sm font-semibold text-primary-ink hover:bg-primary-soft"
                >
                  <Ico e={topic.icon} />
                  {topic.title[lang]}
                </Link>
              )
            })}
          </div>
        </section>

        {/* Next check */}
        <section className={`${card} p-4`} aria-labelledby="recheck-title">
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="recheck-title" className="text-base font-bold">{t('self_recheck_title')}</h2>
            <span className="text-sm font-bold text-primary-ink">{dueDate}</span>
          </div>
          <p className="mt-1 text-sm text-muted">{overdue ? t('self_recheck_overdue') : t('self_recheck_on', { date: dueDate })}</p>
          {reminderOn ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-primary-ink">
              <Check className="h-4 w-4" aria-hidden="true" />
              {t('self_reminder_on')}
            </p>
          ) : (
            <button type="button" onClick={() => void enableReminder()} className="btn-secondary mt-3 min-h-tap w-full rounded-xl text-sm">
              <Bell className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {t('self_reminder_enable')}
            </button>
          )}
        </section>

        <button type="button" onClick={() => navigate('/')} className="btn-primary min-h-[48px] w-full rounded-xl text-base">
          <Home className="mr-2 h-5 w-5" aria-hidden="true" />
          {L('Back to home', 'Rudi nyumbani')}
        </button>
      </div>
    </AndroidShell>
  )
}
