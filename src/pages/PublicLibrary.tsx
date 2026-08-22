import { Link, useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { LEARN_TOPICS } from '../learn/content'
import { useI18n } from '../i18n/I18nContext'

/** Public education library — same evidence-based bilingual content as the CHP
 *  Learn hub, available without login. */
export function PublicLibrary() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  return (
    <Layout title={t('library_title')} onBack={() => navigate('/screen')}>
      <p className="mb-4 text-sm text-gray-500">{t('library_subtitle')}</p>
      <ul className="space-y-3">
        {LEARN_TOPICS.map((topic, i) => (
          <li key={topic.id} className="animate-in" style={{ animationDelay: `${i * 40}ms` }}>
            <Link
              to={`/library/${topic.id}`}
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
