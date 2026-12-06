import { BRAND } from '../brand'
import { useNavigate } from 'react-router-dom'
import { Activity, ArrowRight, Bot, Heart, ShieldCheck, Siren, TrendingUp, Users, type LucideIcon } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { du } from '../i18n/dangerUi'
import { accountsRequired } from '../auth/accountGate'

// First screen of the installed app: one clear page, no carousel.

interface Feature {
  icon: LucideIcon
  title: { en: string; sw: string }
  desc: { en: string; sw: string }
}

const FEATURES: Feature[] = [
  {
    icon: Activity,
    title: { en: 'Check your risk', sw: 'Pima hatari yako' },
    desc: {
      en: 'Diabetes, blood pressure and heart risk, using FINDRISC and the WHO/ISH charts. No blood test.',
      sw: 'Kisukari, shinikizo la damu na moyo, kwa FINDRISC na chati za WHO/ISH. Hakuna kipimo cha damu.',
    },
  },
  {
    icon: Bot,
    title: { en: 'Get clear next steps', sw: 'Pata hatua zinazofuata' },
    desc: {
      en: 'Health information, not a diagnosis, and when to see a health worker.',
      sw: 'Taarifa za afya, si utambuzi, na wakati wa kumwona mhudumu wa afya.',
    },
  },
  {
    icon: TrendingUp,
    title: { en: 'Track over time', sw: 'Fuatilia kwa muda' },
    desc: {
      en: 'Keep your readings and get a reminder for your next check.',
      sw: 'Hifadhi vipimo vyako na upate ukumbusho wa kipimo kijacho.',
    },
  },
]

export function Welcome() {
  const { lang, setLang } = useI18n()
  const navigate = useNavigate()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)

  return (
    <div className="flex min-h-screen justify-center bg-canvas text-ink">
      <div className="flex min-h-screen w-full max-w-md flex-col px-5 pb-6 pt-5">
        {/* Brand and language */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-white">
              <Heart className="h-5 w-5 fill-white" aria-hidden="true" />
            </span>
            <span translate="no" className="text-lg font-extrabold tracking-tight">{BRAND.name}</span>
          </div>
          <button
            type="button"
            onClick={() => setLang(lang === 'sw' ? 'en' : 'sw')}
            lang={lang === 'sw' ? 'en' : 'sw'}
            className="min-h-tap shrink-0 whitespace-nowrap rounded-xl border border-line bg-surface px-3.5 text-sm font-semibold text-primary-ink"
          >
            {lang === 'sw' ? 'English' : 'Kiswahili'}
          </button>
        </header>

        {/* Message */}
        <main className="mt-10 flex-1">
          <h1 className="text-balance text-3xl font-extrabold leading-tight tracking-tight">
            {L('Know your diabetes and heart risk', 'Jua hatari yako ya kisukari na moyo')}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            {L(
              'A free check that takes about 3 minutes and works without internet once the app has loaded.',
              'Kipimo cha bure cha takriban dakika 3, kinachofanya kazi bila intaneti baada ya programu kufunguka.',
            )}
          </p>

          <ul className="mt-8 space-y-5">
            {FEATURES.map((f) => (
              <li key={f.title.en} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-ink">
                  <f.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-base font-bold">{L(f.title.en, f.title.sw)}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-muted">{L(f.desc.en, f.desc.sw)}</span>
                </span>
              </li>
            ))}
          </ul>
        </main>

        {/* Actions */}
        <div className="mt-10 space-y-3">
          {accountsRequired() ? (
            <>
              <button
                type="button"
                onClick={() => navigate('/screen/account', { state: { mode: 'signup' } })}
                className="btn-primary min-h-[52px] w-full rounded-2xl text-base"
              >
                {L('Create a free account', 'Fungua akaunti ya bure')}
                <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/screen/account', { state: { mode: 'signin' } })}
                className="btn-secondary min-h-[52px] w-full rounded-2xl text-base"
              >
                {L('I have an account: sign in', 'Nina akaunti: ingia')}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/screen/new')}
              className="btn-primary min-h-[52px] w-full rounded-2xl text-base"
            >
              {L('Start the free check', 'Anza kipimo cha bure')}
              <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
            </button>
          )}
          {/* Danger signs never need an account. */}
          <button
            type="button"
            onClick={() => navigate('/screen/danger')}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-risk-urgent/50 bg-risk-urgent/10 px-4 text-base font-bold text-risk-urgent-ink"
          >
            <Siren className="h-5 w-5" aria-hidden="true" />
            {du('self_cta', lang)}
          </button>
          <p className="flex items-center justify-center gap-1.5 pt-1 text-sm text-muted">
            <ShieldCheck className="h-4 w-4 text-primary-ink" aria-hidden="true" />
            {accountsRequired()
              ? L('Your results are private to your account', 'Matokeo yako ni siri ya akaunti yako')
              : L('Your results stay on this phone', 'Matokeo yako hubaki kwenye simu hii')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 pt-1 text-sm">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex min-h-tap items-center gap-1.5 font-semibold text-primary-ink underline underline-offset-2"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              {L('CHP login', 'Kuingia kwa CHP')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="inline-flex min-h-tap items-center font-semibold text-muted underline underline-offset-2"
            >
              {L('About the programme', 'Kuhusu mpango')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
