import { Link } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { LEARN_TOPICS } from '../learn/content'
import { useI18n } from '../i18n/I18nContext'

export function Learn() {
  const { t, lang } = useI18n()
  return (
    <Layout title={t('learn_explore')} tabs>
      <p className="mb-4 text-sm text-gray-500">{t('app_tagline')}</p>
      <ul className="space-y-3">
        {LEARN_TOPICS.map((topic, i) => (
          <li key={topic.id} className="animate-in" style={{ animationDelay: `${i * 40}ms` }}>
            <Link
              to={`/learn/${topic.id}`}
              className="flex items-stretch overflow-hidden rounded-2xl bg-white shadow-sm active:scale-[0.99]"
            >
              <div className={`flex w-16 items-center justify-center text-2xl text-white ${topic.accent}`}>
                {topic.icon}
              </div>
              <div className="flex-1 p-3">
                <p className="font-bold">{topic.title[lang]}</p>
                <p className="text-sm text-gray-500">{topic.summary[lang]}</p>
              </div>
              <div className="flex items-center pr-3 text-gray-300">→</div>
            </Link>
          </li>
        ))}
      </ul>
    </Layout>
  )
}
