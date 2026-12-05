import { Layout } from '../components/Layout'
import { LessonList } from '../learn/LessonList'
import { useI18n } from '../i18n/I18nContext'

export function Learn() {
  const { t } = useI18n()
  return (
    <Layout title={t('learn_explore')} tabs>
      <p className="mb-4 text-sm text-muted">{t('app_tagline')}</p>
      <LessonList basePath="/learn" />
    </Layout>
  )
}
