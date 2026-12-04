import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useAuth } from '../auth/AuthContext'
import { LangToggle } from '../components/LangToggle'
import { db } from '../db/db'
import type { Role } from '../db/types'
import { useI18n } from '../i18n/I18nContext'

export function Register() {
  const { t } = useI18n()
  const { register } = useAuth()
  const navigate = useNavigate()
  const wards = useLiveQuery(() => db.wards.toArray(), [], [])

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [role, setRole] = useState<Role>('chp')
  const [wardId, setWardId] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    const res = await register({
      name,
      phone,
      pin,
      role,
      ward_id: wardId || null,
    })
    setBusy(false)
    if (res.ok) navigate('/app')
    else setError(res.error === 'phone_taken' ? t('phone_taken') : t('login_failed'))
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-brand px-6 py-10 text-white">
      <div className="flex justify-end">
        <LangToggle />
      </div>
      <form onSubmit={onSubmit} className="card mt-6 text-gray-900">
        <h2 className="mb-4 text-xl font-bold">{t('register_title')}</h2>

        <label className="label" htmlFor="name">{t('full_name')}</label>
        <input id="name" className="field mb-4" value={name} onChange={(e) => setName(e.target.value)} required />

        <label className="label" htmlFor="rphone">{t('phone')}</label>
        <input id="rphone" type="tel" inputMode="tel" className="field mb-4" value={phone} onChange={(e) => setPhone(e.target.value)} required />

        <label className="label" htmlFor="rpin">{t('pin')}</label>
        <input
          id="rpin"
          type="password"
          inputMode="numeric"
          pattern="[0-9]{4,6}"
          className="field"
          placeholder={t('pin_hint')}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          required
        />
        <p className="mb-4 mt-1 text-xs text-gray-500">{t('pin_hint')}</p>

        <label className="label" htmlFor="role">{t('role')}</label>
        <select id="role" className="field mb-4" value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option value="chp">{t('role_chp')}</option>
          <option value="supervisor">{t('role_supervisor')}</option>
        </select>

        <label className="label" htmlFor="ward">{t('ward')}</label>
        <select id="ward" className="field" value={wardId} onChange={(e) => setWardId(e.target.value)}>
          <option value="">—</option>
          {wards?.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name} ({w.sub_county})
            </option>
          ))}
        </select>

        {error ? <p className="mt-3 text-sm font-semibold text-risk-urgent-ink">{error}</p> : null}

        <button type="submit" className="btn-primary mt-6 w-full" disabled={busy}>
          {busy ? t('loading') : t('create_account_btn')}
        </button>

        <Link to="/login" className="mt-4 block text-center font-semibold text-brand">
          {t('have_account')}
        </Link>
      </form>
    </div>
  )
}
