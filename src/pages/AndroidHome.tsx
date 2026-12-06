import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  ChevronRight,
  Siren,
  TrendingUp,
  User,
  Users,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import { AndroidShell } from '../components/AndroidShell'
import { DailyHealthByte } from '../components/DailyHealthByte'
import { LessonRow } from '../learn/LessonList'
import { useI18n } from '../i18n/I18nContext'
import { du } from '../i18n/dangerUi'
import { useAuth } from '../auth/AuthContext'
import { usePublicSession } from '../auth/usePublicSession'
import { listSelfScreens } from '../db/selfScreen'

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
  const profilePath = chpUser ? '/app' : '/me'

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
            to={profilePath}
            className="inline-flex min-h-tap shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-sm font-semibold"
          >
            <User className="h-4 w-4 text-primary-ink" aria-hidden="true" />
            {chpUser ? L('Account', 'Akaunti') : L('My profile', 'Wasifu wangu')}
          </Link>
        </div>

        {/* Start a check */}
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
            {latestScreen ? L('Start a new check', 'Anza kipimo kipya') : L('Start the check', 'Anza kupima')}
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </button>
        </section>

        {/* My profile: results live there, not on home */}
        {!chpUser ? (
          <button
            type="button"
            onClick={() => navigate('/me')}
            className={`${card} flex w-full items-center gap-3 p-4 text-left transition hover:bg-canvas`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-ink">
              <User className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold">{L('My profile', 'Wasifu wangu')}</span>
              <span className="block text-sm text-muted">
                {latestScreen
                  ? L(`Your results and earlier checks (${history.length})`, `Matokeo yako na vipimo vya awali (${history.length})`)
                  : L('Your results will be saved here', 'Matokeo yako yatahifadhiwa hapa')}
              </span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
          </button>
        ) : null}

        {/* Danger-sign self-check: always one tap from home. */}
        <button
          type="button"
          onClick={() => navigate('/screen/danger')}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-risk-urgent/50 bg-risk-urgent/10 px-4 py-3 text-base font-bold text-risk-urgent-ink transition active:scale-[0.98]"
        >
          <Siren className="h-5 w-5" aria-hidden="true" />
          {du('self_cta', lang)}
        </button>

        {/* Short animated lessons */}
        <LessonRow basePath="/library" />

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
