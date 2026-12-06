import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { CloudSyncCard } from '../components/CloudSyncCard'
import { Layout } from '../components/Layout'
import { useI18n } from '../i18n/I18nContext'
import type { Role } from '../db/types'
import { BRAND } from '../brand'
import { Ico } from '../components/Ico'
import { AppVersionCard } from '../components/AppVersionCard'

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
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-2xl">
          <Ico e="👤" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{user?.name}</p>
          <p className="text-sm text-muted">
            {user ? t(ROLE_KEY[user.role]) : ''} · {user?.phone}
          </p>
        </div>
      </div>

      {/* Language */}
      <div className="card mt-4">
        <p className="label"><Ico e="🌐" /> {t('lang_swahili')} / {t('lang_english')}</p>
        <div className="mt-2 flex gap-3">
          <button
            className={`btn flex-1 border-2 ${lang === 'sw' ? 'border-primary-ink bg-primary text-white' : 'border-line bg-surface'}`}
            onClick={() => setLang('sw')}
          >
            {t('lang_swahili')}
          </button>
          <button
            className={`btn flex-1 border-2 ${lang === 'en' ? 'border-primary-ink bg-primary text-white' : 'border-line bg-surface'}`}
            onClick={() => setLang('en')}
          >
            {t('lang_english')}
          </button>
        </div>
      </div>

      <CloudSyncCard />

      {user && user.role !== 'chp' ? (
        <Link to="/supervisor" className="card mt-4 flex items-center gap-3 active:bg-canvas">
          <span className="text-2xl"><Ico e="📊" /></span>
          <span className="flex-1 font-semibold">{t('supervisor_view')}</span>
          <span className="text-muted">→</span>
        </Link>
      ) : null}

      {/* About + privacy */}
      <div className="card mt-4">
        <h2 className="font-bold">ℹ️ {t('about')}</h2>
        <p className="mt-1 text-sm text-muted">{t('about_text')}</p>
      </div>
      <div className="card mt-3">
        <h2 className="font-bold"><Ico e="🔒" /> {t('data_privacy')}</h2>
        <p className="mt-1 text-sm text-muted">{t('privacy_text')}</p>
      </div>

      <div className="mt-4">
        <AppVersionCard />
      </div>

      <button
        className="btn-secondary mt-6 w-full border-risk-urgent text-risk-urgent-ink"
        onClick={() => {
          logout()
          navigate('/login')
        }}
      >
        {t('logout')}
      </button>

      <p className="mt-4 text-center text-xs text-muted">{BRAND.name}</p>
    </Layout>
  )
}
