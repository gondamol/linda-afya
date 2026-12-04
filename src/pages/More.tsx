import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { CloudSyncCard } from '../components/CloudSyncCard'
import { Layout } from '../components/Layout'
import { useI18n } from '../i18n/I18nContext'
import type { Role } from '../db/types'
import { BRAND } from '../brand'

const ROLE_KEY: Record<Role, 'role_chp' | 'role_supervisor' | 'role_chp'> = {
  chp: 'role_chp',
  supervisor: 'role_supervisor',
  admin: 'role_chp',
}

export function More() {
  const { t, lang, setLang } = useI18n()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <Layout title={t('nav_more')} tabs>
      {/* Profile card */}
      <div className="card flex items-center gap-3 animate-in">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-2xl">
          👤
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{user?.name}</p>
          <p className="text-sm text-gray-500">
            {user ? t(ROLE_KEY[user.role]) : ''} · {user?.phone}
          </p>
        </div>
      </div>

      {/* Language */}
      <div className="card mt-4">
        <p className="label">🌐 {t('lang_swahili')} / {t('lang_english')}</p>
        <div className="mt-2 flex gap-3">
          <button
            className={`btn flex-1 border-2 ${lang === 'sw' ? 'border-brand bg-brand text-white' : 'border-gray-300 bg-white'}`}
            onClick={() => setLang('sw')}
          >
            {t('lang_swahili')}
          </button>
          <button
            className={`btn flex-1 border-2 ${lang === 'en' ? 'border-brand bg-brand text-white' : 'border-gray-300 bg-white'}`}
            onClick={() => setLang('en')}
          >
            {t('lang_english')}
          </button>
        </div>
      </div>

      <CloudSyncCard />

      {user && user.role !== 'chp' ? (
        <Link to="/supervisor" className="card mt-4 flex items-center gap-3 active:bg-gray-50">
          <span className="text-2xl">📊</span>
          <span className="flex-1 font-semibold">{t('supervisor_view')}</span>
          <span className="text-gray-400">→</span>
        </Link>
      ) : null}

      {/* About + privacy */}
      <div className="card mt-4">
        <h3 className="font-bold">ℹ️ {t('about')}</h3>
        <p className="mt-1 text-sm text-gray-600">{t('about_text')}</p>
      </div>
      <div className="card mt-3">
        <h3 className="font-bold">🔒 {t('data_privacy')}</h3>
        <p className="mt-1 text-sm text-gray-600">{t('privacy_text')}</p>
      </div>

      <button
        className="btn-secondary mt-6 w-full border-risk-red text-risk-urgent-ink"
        onClick={() => {
          logout()
          navigate('/login')
        }}
      >
        {t('logout')}
      </button>

      <p className="mt-4 text-center text-xs text-gray-400">{BRAND.name} · v1.0</p>
    </Layout>
  )
}
