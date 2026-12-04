import { Link, useParams } from 'react-router-dom'
import { SiteShell } from '../../components/SiteShell'
import { SiteIcon } from '../../components/SiteIcons'
import { useI18n } from '../../i18n/I18nContext'
import { DOC_TOPICS } from '../../site/docs'
import { GITHUB_URL } from '../../site/content'

/** Documentation hub index (/docs) — a card per topic. */
export function DocsHub() {
  const { t, lang } = useI18n()
  return (
    <SiteShell>
      <header className="rounded-3xl border border-line bg-surface p-7 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-ink">
          <SiteIcon name="overview" className="h-3.5 w-3.5" />
          {t('site_nav_docs')}
        </span>
        <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {t('docs_title')}
        </h1>
        <p className="mt-3 max-w-2xl text-pretty text-muted">{t('docs_intro')}</p>
      </header>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DOC_TOPICS.map((d) => (
          <li key={d.id}>
            <Link
              to={`/docs/${d.id}`}
              className="group flex h-full items-start gap-3 rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:border-line hover:shadow-md"
            >
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-ink transition-colors group-hover:bg-primary/20">
                <SiteIcon name={d.id} className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-bold text-ink">{d.title[lang]}</span>
                <span className="mt-0.5 block text-sm leading-snug text-muted">{d.summary[lang]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex items-center rounded-xl border border-line px-4 py-2 font-bold text-ink transition hover:bg-canvas"
      >
        {t('docs_github')} ↗
      </a>
    </SiteShell>
  )
}

/** A single documentation topic (/docs/:id). */
export function DocsTopic() {
  const { t, lang } = useI18n()
  const { topicId } = useParams()
  const topic = DOC_TOPICS.find((d) => d.id === topicId)

  if (!topic) {
    return (
      <SiteShell>
        <p className="text-muted">{t('docs_not_found')}</p>
        <Link to="/docs" className="mt-3 inline-block font-semibold text-primary-ink">
          ← {t('docs_title')}
        </Link>
      </SiteShell>
    )
  }

  return (
    <SiteShell>
      <Link to="/docs" className="text-sm font-semibold text-primary-ink">
        ← {t('docs_title')}
      </Link>

      <header className="mt-3 rounded-3xl border border-line bg-surface p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-ink">
            <SiteIcon name={topic.id} className="h-6 w-6" />
          </span>
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {topic.title[lang]}
          </h1>
        </div>
        <p className="mt-3 text-muted">{topic.summary[lang]}</p>
      </header>

      <article className="mt-6 space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        {topic.sections.map((s, i) => (
          <section key={i}>
            {s.h ? <h2 className="mb-1.5 text-lg font-bold text-ink">{s.h[lang]}</h2> : null}
            {s.p ? <p className="leading-relaxed text-muted">{s.p[lang]}</p> : null}
            {s.bullets ? (
              <ul className="mt-2 space-y-1.5">
                {s.bullets.map((b, j) => (
                  <li key={j} className="flex gap-2 text-sm text-ink">
                    <span className="mt-0.5 text-primary-ink">•</span>
                    <span>{b[lang]}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </article>
    </SiteShell>
  )
}
