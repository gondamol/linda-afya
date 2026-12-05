import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { LangToggle } from '../components/LangToggle'
import { DEMO_CHP, DEMO_SUPERVISOR } from '../db/seed'
import { useI18n } from '../i18n/I18nContext'
import { Ico } from '../components/Ico'

export function Login() {
  const { t } = useI18n()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(false)
    const ok = await login(phone, pin)
    setBusy(false)
    if (ok) navigate('/app')
    else setError(true)
  }

  async function demoLogin(creds: { phone: string; pin: string }) {
    setBusy(true)
    setError(false)
    const ok = await login(creds.phone, creds.pin)
    setBusy(false)
    if (ok) navigate('/app')
    else setError(true)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-gradient-to-b from-primary to-primary-hover px-6 py-10 text-white">
      <div className="flex justify-end">
        <LangToggle />
      </div>
      <div className="mb-8 mt-8 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 text-4xl shadow-lg">
          <Ico e="❤️‍🩹" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">{t('app_name')}</h1>
        <p className="mx-auto mt-2 max-w-xs text-white/80">{t('app_tagline')}</p>
      </div>

      <form onSubmit={onSubmit} className="card text-ink">
        <h2 className="mb-4 text-xl font-bold">{t('login_title')}</h2>

        <label className="label" htmlFor="phone">
          {t('phone')}
        </label>
        <input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="username"
          className="field mb-4"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <label className="label" htmlFor="pin">
          {t('pin')}
        </label>
        <input
          id="pin"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          className="field"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          required
        />

        {error ? <p className="mt-3 text-sm font-semibold text-risk-urgent-ink">{t('login_failed')}</p> : null}

        <button type="submit" className="btn-primary mt-6 w-full" disabled={busy}>
          {busy ? t('loading') : t('login_btn')}
        </button>

        <Link to="/register" className="mt-4 block text-center font-semibold text-primary-ink">
          {t('register_link')}
        </Link>
      </form>

      {/* Public self-screening — no account needed. */}
      <Link
        to="/screen"
        className="card mt-4 flex items-center gap-3 text-ink active:bg-canvas"
      >
        <span className="text-2xl"><Ico e="🧍" /></span>
        <span className="flex-1">
          <span className="block font-bold">{t('self_cta_title')}</span>
          <span className="block text-sm text-muted">{t('self_cta_sub')}</span>
        </span>
        <span className="text-muted">→</span>
      </Link>

      {/* One-tap demo access */}
      <div className="card mt-4 text-ink">
        <h3 className="font-bold"><Ico e="🚀" /> {t('demo_try')}</h3>
        <p className="mb-3 mt-1 text-sm text-muted">{t('demo_hint')}</p>
        <div className="flex gap-3">
          <button
            type="button"
            className="btn-secondary flex-1 text-sm"
            onClick={() => void demoLogin(DEMO_CHP)}
            disabled={busy}
          >
            <Ico e="👩🏾‍⚕️" /> {t('demo_as_chp')}
          </button>
          <button
            type="button"
            className="btn-secondary flex-1 text-sm"
            onClick={() => void demoLogin(DEMO_SUPERVISOR)}
            disabled={busy}
          >
            <Ico e="📊" /> {t('demo_as_supervisor')}
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-muted">
          {DEMO_CHP.phone} · PIN {DEMO_CHP.pin}
        </p>
      </div>
    </div>
  )
}
