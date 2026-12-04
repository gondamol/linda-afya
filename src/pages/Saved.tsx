import { Link } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { useI18n } from '../i18n/I18nContext'

/** Simple confirmation screen shown after an assessment is saved locally. */
export function Saved() {
  const { t } = useI18n()
  return (
    <Layout title={t('app_name')}>
      <div className="mt-10 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-risk-low text-4xl text-risk-on-low">
          ✓
        </div>
        <p className="text-xl font-bold">{t('saved_ok')}</p>
      </div>
      <Link to="/find" className="btn-primary mt-10 w-full">
        {t('new_assessment')}
      </Link>
      <Link to="/app" className="btn-secondary mt-3 w-full">
        {t('dashboard')}
      </Link>
    </Layout>
  )
}
