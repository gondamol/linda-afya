import { useNavigate, useParams } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getTopic } from '../learn/content'
import { LessonPlayer } from '../learn/LessonPlayer'
import { useI18n } from '../i18n/I18nContext'

/** Public lesson — the same content as the CHP Learn hub, under /library so it
 *  needs no login. */
export function PublicTopic() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const { topicId = '' } = useParams()
  const topic = getTopic(topicId)

  return (
    <Layout title={topic ? topic.title[lang] : t('library_title')} onBack={() => navigate('/library')}>
      {topic ? <LessonPlayer key={topic.id} topic={topic} basePath="/library" /> : '—'}
    </Layout>
  )
}
