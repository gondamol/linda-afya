import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  ChevronRight,
  Clock,
  RotateCcw,
  Siren,
  TrendingUp,
  User,
  Users,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { DailyHealthByte } from '../components/DailyHealthByte'
import { useI18n } from '../i18n/I18nContext'
import { du } from '../i18n/dangerUi'
import { useAuth } from '../auth/AuthContext'
import { usePublicSession } from '../auth/usePublicSession'
import { listSelfScreens } from '../db/selfScreen'
import { followupStatus } from '../db/longitudinal'
import type { RiskBand } from '../scoring/perCondition'

const BAND_META: Record<
  RiskBand,
  { dot: string; border: string; labelEn: string; labelSw: string; descEn: string; descSw: string }
> = {
  low: {
    border: 'border-l-risk-low',
    dot: 'bg-risk-low',
    labelEn: 'Low Risk',
    labelSw: 'Hatari Ndogo',
    descEn: 'Metabolic markers are within healthy targets.',
    descSw: 'Vipimo vyako viko kwenye viwango vizuri vya afya.',
  },
  borderline: {
    border: 'border-l-risk-moderate',
    dot: 'bg-risk-moderate',
    labelEn: 'Borderline Risk',
    labelSw: 'Hatari ya Wastani',
    descEn: 'Early changes to daily habits can help keep risk down.',
    descSw: 'Mabadiliko ya mapema ya tabia za kila siku yanaweza kusaidia kupunguza hatari.',
  },
  raised: {
    border: 'border-l-risk-high',
    dot: 'bg-risk-high',
    labelEn: 'Raised Risk',
    labelSw: 'Hatari Imeongezeka',
    descEn: 'Consult a health worker or CHP for follow-up check.',
    descSw: 'Muone mhudumu wa afya kwa uchunguzi zaidi.',
  },
  high: {
    border: 'border-l-risk-urgent',
    dot: 'bg-risk-urgent',
    labelEn: 'High Risk',
    labelSw: 'Hatari Kubwa',
    descEn: 'Clinical appointment recommended this week.',
    descSw: 'Tembelea kituo cha afya wiki hii kwa matibabu.',
  },
  very_high: {
    border: 'border-l-risk-urgent',
    dot: 'bg-risk-urgent',
    labelEn: 'Very High Risk',
    labelSw: 'Hatari Kubwa Sana',
    descEn: 'Immediate clinical evaluation recommended.',
    descSw: 'Tathmini ya dharura ya daktari inahitajika.',
  },
}

function getDaysUntilDue(dueDateStr: string): number {
  const target = new Date(dueDateStr).getTime()
  const now = new Date().getTime()
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24))
}

interface Tool {
  to: string
  icon: LucideIcon
  tone: string
  title: { en: string; sw: string }
  desc: { en: string; sw: string }
}

const TOOLS: Tool[] = [
  { to: '/food', icon: Utensils, tone: 'bg-accent-soft text-warn-ink', title: { en: 'Meal guide', sw: 'Mwongozo wa vyakula' }, desc: { en: 'How Kenyan meals like ugali and githeri affect blood sugar', sw: 'Jinsi vyakula kama ugali na githeri vinavyoathiri sukari' } },
  { to: '/doctor', icon: Bot, tone: 'bg-primary-soft text-primary-ink', title: { en: 'Health coach', sw: 'Kocha wa afya' }, desc: { en: 'Health information, not a diagnosis', sw: 'Taarifa za afya, si utambuzi' } },
  { to: '/plan', icon: Calendar, tone: 'bg-primary-soft text-primary-ink', title: { en: '30-day plan', sw: 'Mpango wa siku 30' }, desc: { en: 'Small daily habits for blood sugar and blood pressure', sw: 'Tabia ndogo za kila siku kwa sukari na shinikizo la damu' } },
  { to: '/twin', icon: TrendingUp, tone: 'bg-secondary/10 text-secondary-ink', title: { en: 'Habits and risk', sw: 'Tabia na hatari' }, desc: { en: 'An illustrative picture of how habits shape risk', sw: 'Picha ya mfano ya jinsi tabia zinavyoathiri hatari' } },
  { to: '/library', icon: BookOpen, tone: 'bg-secondary/10 text-secondary-ink', title: { en: 'Health library', sw: 'Maktaba ya afya' }, desc: { en: 'Short guides based on WHO and Kenya MoH guidance', sw: 'Miongozo mifupi kutoka WHO na Wizara ya Afya' } },
]

const card = 'rounded-2xl border border-line bg-surface shadow-sm'

export function AndroidHome() {
  const { lang } = useI18n()
  const { user: chpUser } = useAuth()
  const { user: publicUser } = usePublicSession()
  const navigate = useNavigate()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)

  const history = useLiveQuery(() => listSelfScreens(), [], [])
  const latestScreen = history?.[0]
  const due = latestScreen ? followupStatus(latestScreen.next_screen_at) : 'none'
  const daysDue = latestScreen ? getDaysUntilDue(latestScreen.next_screen_at) : 0
  const latestBand = latestScreen?.worst_band ? BAND_META[latestScreen.worst_band] : null

  const greeting = publicUser?.email
    ? `${L('Welcome', 'Karibu')}, ${publicUser.email.split('@')[0]}`
    : chpUser
      ? `${L('CHP', 'CHP')}: ${chpUser.name}`
      : L('My health', 'Afya yangu')

  return (
    <AndroidShell>
      <div className="mx-auto max-w-md space-y-5 px-4 pb-24 pt-4 text-ink">
        <h1 className="sr-only">{L('My health', 'Afya yangu')}</h1>

        {/* Greeting */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
              <User className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-bold">{greeting}</p>
              <p className="truncate text-sm text-muted">
                {latestScreen
                  ? `${L('Last check', 'Kipimo cha mwisho')}: ${latestScreen.created_at.slice(0, 10)}`
                  : L('No check yet', 'Bado hujapima')}
              </p>
            </div>
          </div>
          <Link
            to={chpUser ? '/app' : '/screen/account'}
            className="inline-flex min-h-tap shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-sm font-semibold"
          >
            <User className="h-4 w-4 text-primary-ink" aria-hidden="true" />
            {L('Account', 'Akaunti')}
          </Link>
        </div>

        {/* Status, or the first check */}
        {latestScreen && latestBand ? (
          <section className={`${card} border-l-4 ${latestBand.border} p-5`} aria-labelledby="status-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold">
                <span className={`h-3 w-3 rounded-full ${latestBand.dot}`} aria-hidden="true" />
                {L(latestBand.labelEn, latestBand.labelSw)}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${due === 'overdue' ? 'text-risk-urgent-ink' : 'text-muted'}`}>
                <Clock className="h-4 w-4" aria-hidden="true" />
                {due === 'overdue'
                  ? L('Next check overdue', 'Kipimo kimechelewa')
                  : daysDue > 0
                    ? L(`Next check in ${daysDue} days`, `Kipimo kijacho baada ya siku ${daysDue}`)
                    : L('Next check due today', 'Kipimo kijacho ni leo')}
              </span>
            </div>
            <h2 id="status-title" className="mt-3 text-xl font-extrabold leading-snug tracking-tight">
              {L(latestBand.descEn, latestBand.descSw)}
            </h2>
            <dl className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-canvas p-3">
                <dt className="text-xs text-muted">{L('Diabetes', 'Kisukari')}</dt>
                <dd className="mt-0.5 text-base font-bold">FINDRISC {latestScreen.findrisc_score}</dd>
              </div>
              <div className="rounded-xl bg-canvas p-3">
                <dt className="text-xs text-muted">{L('Heart risk', 'Hatari ya moyo')}</dt>
                <dd className="mt-0.5 text-base font-bold capitalize">{latestScreen.cvd_colour}</dd>
              </div>
              <div className="rounded-xl bg-canvas p-3">
                <dt className="text-xs text-muted">{L('Blood pressure', 'Shinikizo')}</dt>
                <dd className="mt-0.5 text-base font-bold">{latestScreen.sbp && latestScreen.dbp ? `${latestScreen.sbp}/${latestScreen.dbp}` : '—'}</dd>
              </div>
            </dl>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => navigate(`/screen/result/${latestScreen.id}`)} className="btn-secondary min-h-tap rounded-xl text-sm">
                {L('Full result', 'Matokeo kamili')}
                <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => navigate('/screen/new')} className="btn-primary min-h-tap rounded-xl text-sm">
                <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {L('Check again', 'Pima tena')}
              </button>
            </div>
          </section>
        ) : (
          <section className={`${card} p-5`} aria-labelledby="first-title">
            <p className="text-sm font-semibold text-primary-ink">{L('Free · about 3 minutes · works offline', 'Bure · dakika 3 hivi · bila intaneti')}</p>
            <h2 id="first-title" className="mt-2 text-xl font-extrabold leading-snug tracking-tight">
              {L('Check your diabetes and heart risk', 'Pima hatari yako ya kisukari na moyo')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {L(
                'A few questions and, if you have them, your blood pressure readings. No blood test needed.',
                'Maswali machache na, kama unavyo, vipimo vya shinikizo la damu. Hakuna kipimo cha damu.',
              )}
            </p>
            <button type="button" onClick={() => navigate('/screen/new')} className="btn-primary mt-4 min-h-[48px] w-full rounded-xl text-base">
              <Activity className="mr-2 h-5 w-5" aria-hidden="true" />
              {L('Start the check', 'Anza kupima')}
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </button>
          </section>
        )}

        {/* Danger-sign self-check: always one tap from home. */}
        <button
          type="button"
          onClick={() => navigate('/screen/danger')}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-risk-urgent/50 bg-risk-urgent/10 px-4 py-3 text-base font-bold text-risk-urgent-ink transition active:scale-[0.98]"
        >
          <Siren className="h-5 w-5" aria-hidden="true" />
          {du('self_cta', lang)}
        </button>

        {/* Tools */}
        <section aria-labelledby="tools-title">
          <h2 id="tools-title" className="mb-2 text-base font-bold">{L('Tools', 'Huduma')}</h2>
          <ul className={`${card} divide-y divide-line overflow-hidden`}>
            {TOOLS.map((tool) => (
              <li key={tool.to}>
                <button
                  type="button"
                  onClick={() => navigate(tool.to)}
                  className="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-canvas"
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tool.tone}`}>
                    <tool.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold">{L(tool.title.en, tool.title.sw)}</span>
                    <span className="block text-sm text-muted">{L(tool.desc.en, tool.desc.sw)}</span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Earlier checks */}
        {history && history.length > 0 && (
          <section aria-labelledby="history-title">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 id="history-title" className="text-base font-bold">{L('Earlier checks', 'Vipimo vya awali')}</h2>
              <span className="text-sm text-muted">{history.length}</span>
            </div>
            <ul className={`${card} divide-y divide-line overflow-hidden`}>
              {history.slice(0, 3).map((item) => {
                const b = BAND_META[item.worst_band] || BAND_META.low
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/screen/result/${item.id}`)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-canvas"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className={`h-3 w-3 shrink-0 rounded-full ${b.dot}`} aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">
                            {L(b.labelEn, b.labelSw)} · FINDRISC {item.findrisc_score}
                          </span>
                          <span className="block truncate text-sm text-muted">
                            {item.created_at.slice(0, 10)}
                            {item.sbp && item.dbp ? ` · BP ${item.sbp}/${item.dbp}` : ''}
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {/* Daily tip */}
        <DailyHealthByte />

        {/* For CHPs */}
        <button
          type="button"
          onClick={() => navigate(chpUser ? '/app' : '/login')}
          className={`${card} flex w-full items-center gap-3 p-4 text-left transition hover:bg-canvas`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary-ink">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold">
              {chpUser ? L('Open the CHP app', 'Fungua programu ya CHP') : L('Are you a Community Health Promoter?', 'Je, wewe ni Mhudumu wa Afya ya Jamii?')}
            </span>
            <span className="block text-sm text-muted">
              {L('Household screening, referrals and follow-up', 'Uchunguzi wa kaya, rufaa na ufuatiliaji')}
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
        </button>
      </div>
    </AndroidShell>
  )
}
