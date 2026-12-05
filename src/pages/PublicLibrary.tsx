import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { LessonList } from '../learn/LessonList'
import { useI18n } from '../i18n/I18nContext'

/** Public education library — same evidence-based bilingual content as the CHP
 *  Learn hub, available without login. */
export function PublicLibrary() {
  const { t } = useI18n()
  const navigate = useNavigate()
  return (
    <Layout title={t('library_title')} onBack={() => navigate('/screen')}>
      <p className="mb-4 text-sm text-muted">{t('library_subtitle')}</p>
      <LessonList basePath="/library" />
    </Layout>
  )
}
