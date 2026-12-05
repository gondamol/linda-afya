import { useNavigate, useParams } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { getTopic } from '../learn/content'
import { useI18n } from '../i18n/I18nContext'
import { Ico } from '../components/Ico'

/** Public topic reader — mirrors the CHP LearnTopic view but routed under
 *  /library so it needs no login. */
export function PublicTopic() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const { topicId = '' } = useParams()
  const topic = getTopic(topicId)

  if (!topic) {
    return (
      <Layout title={t('library_title')} onBack={() => navigate('/library')}>
        —
      </Layout>
    )
  }

  return (
    <Layout title={topic.title[lang]} onBack={() => navigate('/library')}>
      <div className={`-mx-4 -mt-4 mb-4 flex items-center gap-3 px-4 py-6 text-white ${topic.accent}`}>
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-ink"><Ico e={topic.icon} className="h-7 w-7" /></span>
        <div>
          <h2 className="text-xl font-extrabold">{topic.title[lang]}</h2>
          <p className="text-sm text-white/80">{topic.summary[lang]}</p>
        </div>
      </div>

      <div className="space-y-4">
        {topic.sections.map((s, i) => (
          <div key={i} className="card animate-in" style={{ animationDelay: `${i * 50}ms` }}>
            {s.h ? <h3 className="mb-1 font-bold text-primary-ink">{s.h[lang]}</h3> : null}
            {s.p ? <p className="text-ink">{s.p[lang]}</p> : null}
            {s.bullets ? (
              <ul className="mt-1 space-y-1">
                {s.bullets.map((b, j) => (
                  <li key={j} className="flex gap-2 text-ink">
                    <span className="text-primary-ink">•</span>
                    <span>{b[lang]}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>

      {topic.source ? <p className="mt-4 text-xs text-muted"><Ico e="📚" /> {topic.source}</p> : null}
    </Layout>
  )
}
