import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import {
  publicAuthAvailable,
  signInPublic,
  signOutPublic,
  signUpPublic,
} from '../auth/publicAuth'
import { usePublicSession } from '../auth/usePublicSession'
import { accountsRequired, forgetAccount, rememberAccount } from '../auth/accountGate'
import { syncSelfScreens } from '../db/selfSync'
import { getSmsConsent, saveSmsConsent } from '../db/smsConsent'
import { normaliseKePhone } from '../db/smsRecall'
import { useI18n } from '../i18n/I18nContext'
import { Ico } from '../components/Ico'

/** Public account screen: create an account or sign in. When this build has
 *  accounts, the public app requires one (see RequireAccount); afterwards the
 *  person returns to where they were going. Sign-up asks for consent to store
 *  their checks in the account. */
export function SelfAccount() {
  const { t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const returnTo = (location.state as { from?: string } | null)?.from ?? '/'
  const { user, ready } = usePublicSession()
  const [consent, setConsent] = useState(false)
  const [mode, setMode] = useState<'signin' | 'signup'>(
    (location.state as { mode?: string } | null)?.mode === 'signup' ? 'signup' : 'signin',
  )
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const available = publicAuthAvailable()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (mode === 'signup' && !consent) {
      setErr(t('self_acct_consent_needed'))
      return
    }
    setBusy(true)
    setErr(null)
    setMsg(null)
    const res = mode === 'signup' ? await signUpPublic(email, password) : await signInPublic(email, password)
    setBusy(false)
    if (!res.ok) {
      setErr(res.error === 'unconfigured' ? t('self_acct_unavailable') : t('self_acct_failed'))
      return
    }
    if (res.needsConfirm) {
      setMsg(t('self_acct_confirm'))
      return
    }
    // Signed in — reconcile their history, then return home.
    const { getPublicUser } = await import('../auth/publicAuth')
    const u = await getPublicUser()
    if (u) {
      rememberAccount(u.id)
      await syncSelfScreens(u.id)
    }
    navigate(returnTo, { replace: true })
  }

  async function onSignOut() {
    setBusy(true)
    await signOutPublic()
    forgetAccount()
    setBusy(false)
    navigate('/', { replace: true })
  }

  return (
    <Layout title={t('self_acct_title')} onBack={() => navigate('/')}>
      {!available ? (
        <p className="text-sm text-muted">{t('self_acct_unavailable')}</p>
      ) : !ready ? (
        <p className="text-sm text-muted">{t('loading')}</p>
      ) : user ? (
        <div>
          <div className="card">
            <p className="text-sm text-muted">{t('self_acct_signed_in')}</p>
            <p className="font-semibold">{user.email}</p>
            <p className="mt-2 text-sm text-muted">{t('self_acct_synced')}</p>
          </div>

          <SmsOptIn />

          <button
            className="btn-secondary mt-4 w-full"
            disabled={busy}
            onClick={() => void onSignOut()}
          >
            {t('logout')}
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit}>
          <p className="mb-4 text-sm text-muted">{t(accountsRequired() ? 'self_acct_intro_required' : 'self_acct_intro')}</p>

          <label className="label" htmlFor="email">{t('self_acct_email')}</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className="field mb-4"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="label" htmlFor="pw">{t('self_acct_password')}</label>
          <input
            id="pw"
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            className="field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {mode === 'signup' ? (
            <label className="mt-4 flex items-start gap-3 text-sm leading-relaxed" htmlFor="consent">
              <input
                id="consent"
                type="checkbox"
                className="mt-1 h-5 w-5 shrink-0 accent-[rgb(var(--c-primary))]"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>{t('self_acct_consent')}</span>
            </label>
          ) : null}

          {err ? <p className="mt-3 text-sm font-semibold text-risk-urgent-ink">{err}</p> : null}
          {msg ? <p className="mt-3 text-sm font-semibold text-primary-ink">{msg}</p> : null}

          <button type="submit" className="btn-primary mt-6 w-full" disabled={busy}>
            {busy ? t('loading') : mode === 'signup' ? t('self_acct_create') : t('self_acct_signin')}
          </button>

          <button
            type="button"
            className="mt-4 block w-full text-center font-semibold text-primary-ink"
            onClick={() => {
              setMode(mode === 'signup' ? 'signin' : 'signup')
              setErr(null)
              setMsg(null)
            }}
          >
            {mode === 'signup' ? t('self_acct_have') : t('self_acct_new')}
          </button>
        </form>
      )}
    </Layout>
  )
}

/** Consumer SMS re-screen reminders: enter a phone, opt in/out. The phone lives
 *  in the user's own RLS-scoped Supabase row; a daily cron texts those due. */
function SmsOptIn() {
  const { t, lang } = useI18n()
  const [phone, setPhone] = useState('')
  const [optedIn, setOptedIn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    void getSmsConsent().then((c) => {
      if (alive && c) {
        setPhone(c.phone)
        setOptedIn(c.opted_in)
      }
    })
    return () => {
      alive = false
    }
  }, [])

  async function set(optIn: boolean) {
    setErr(null)
    setSaved(false)
    const e164 = normaliseKePhone(phone)
    if (optIn && !e164) {
      setErr(t('sms_consumer_invalid'))
      return
    }
    setBusy(true)
    const ok = await saveSmsConsent(e164 ?? phone, lang, optIn)
    setBusy(false)
    if (!ok) {
      setErr(t('sms_consumer_unavailable'))
      return
    }
    setOptedIn(optIn)
    setSaved(true)
  }

  return (
    <div className="card mt-4">
      <h3 className="font-bold"><Ico e="📲" /> {t('sms_consumer_title')}</h3>
      <p className="mt-1 text-sm text-muted">{t('sms_consumer_hint')}</p>
      <label className="label mt-3" htmlFor="sms-phone">
        {t('sms_consumer_phone')}
      </label>
      <input
        id="sms-phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="+2547…"
        className="field"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      {err ? <p className="mt-2 text-sm font-semibold text-risk-urgent-ink">{err}</p> : null}
      {optedIn ? (
        <div className="mt-3">
          <p className="text-sm font-semibold text-risk-low-ink">✓ {t('sms_consumer_on')}</p>
          <button
            type="button"
            className="btn-secondary mt-2 w-full"
            disabled={busy}
            onClick={() => void set(false)}
          >
            {t('sms_consumer_off')}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn-primary mt-3 w-full"
          disabled={busy}
          onClick={() => void set(true)}
        >
          {busy ? t('loading') : t('sms_consumer_save')}
        </button>
      )}
      {saved && !optedIn ? (
        <p className="mt-2 text-sm font-semibold text-primary-ink">{t('sms_consumer_saved')}</p>
      ) : null}
    </div>
  )
}
