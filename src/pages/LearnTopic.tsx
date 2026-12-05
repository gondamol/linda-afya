import { useNavigate, useParams } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getTopic } from '../learn/content'
import { LessonPlayer } from '../learn/LessonPlayer'
import { useI18n } from '../i18n/I18nContext'

/** CHP Learn hub lesson (same content and player as the public library). */
export function LearnTopic() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const { topicId = '' } = useParams()
  const topic = getTopic(topicId)

  return (
    <Layout title={topic ? topic.title[lang] : t('learn_explore')} onBack={() => navigate('/learn')}>
      {topic ? <LessonPlayer key={topic.id} topic={topic} basePath="/learn" /> : '—'}
    </Layout>
  )
}
