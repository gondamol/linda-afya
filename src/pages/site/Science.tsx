import { Link } from 'react-router-dom'
import { SiteShell } from '../../components/SiteShell'
import { SiteIcon } from '../../components/SiteIcons'
import { useI18n } from '../../i18n/I18nContext'
import { EVIDENCE, GITHUB_URL } from '../../site/content'
import { STEPS_FINDINGS_PUBLISHED, FINDINGS, FINDINGS_TEASER } from '../../site/findings'

const DOI_BASE = 'https://doi.org/'
const CONTACT_EMAIL = 'info@gpakgirls.org'

/** Public evidence page (/science). Each claim links to its verified
 *  peer-reviewed source. Careful framing: screening not diagnosis; remission a
 *  goal under study. */
export function Science() {
  const { t, lang } = useI18n()
  return (
    <SiteShell>
      {/* Header */}
      <header className="rounded-3xl border border-line bg-surface p-7 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-ink">
          <SiteIcon name="evidence" className="h-3.5 w-3.5" />
          {t('site_evidence_title')}
        </span>
        <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {t('science_title')}
        </h1>
        <p className="mt-3 max-w-2xl text-pretty text-muted">{t('science_intro')}</p>
      </header>

      {/* Evidence cards */}
      <ol className="mt-8 grid gap-4 sm:grid-cols-2">
        {EVIDENCE.map((e, i) => {
          const href = /^10\./.test(e.id) ? `${DOI_BASE}${e.id}` : e.id
          return (
            <li
              key={i}
              className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                  {i + 1}
                </span>
                <p className="text-pretty font-semibold leading-snug text-ink">{e.claim[lang]}</p>
              </div>
              <p className="mt-3 text-xs leading-snug text-muted">
                <span className="font-semibold uppercase tracking-wide text-primary-ink">{t('science_source')}</span>
                <br />
                {e.source}
              </p>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                title={e.id}
                className="min-h-tap mt-3 inline-flex items-center gap-1.5 self-start rounded-full border border-line px-3.5 py-1.5 text-xs font-semibold text-primary-ink transition-colors hover:bg-primary-soft"
              >
                {t('science_view_study')}
                <span aria-hidden="true">↗</span>
                <span className="sr-only">{t('science_opens_new_tab')}</span>
              </a>
            </li>
          )
        })}
      </ol>

      {/* Evidence we are generating — our own analyses. Gated: until a preprint
          exists (STEPS_FINDINGS_PUBLISHED) this shows only a result-free teaser
          so no unpublished finding is exposed on the public site or repo. */}
      <section className="mt-10">
        <h2 className="text-balance text-2xl font-extrabold tracking-tight text-ink">
          {lang === 'sw' ? 'Ushahidi tunaozalisha' : 'Evidence we are generating'}
        </h2>
        {STEPS_FINDINGS_PUBLISHED && FINDINGS.length > 0 ? (
          <ol className="mt-4 grid gap-4 sm:grid-cols-2">
            {FINDINGS.map((f, i) => {
              const href = f.href
                ? /^10\./.test(f.href)
                  ? `${DOI_BASE}${f.href}`
                  : f.href
                : null
              return (
              <li
                key={i}
                className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-warn-ink">
                  {f.status[lang]}
                </span>
                <p className="mt-1 text-pretty font-bold leading-snug text-ink">{f.title[lang]}</p>
                <p className="mt-2 text-sm leading-snug text-muted">{f.question[lang]}</p>
                {f.figure && (
                  <img
                    src={f.figure}
                    alt=""
                    className="mt-3 w-full rounded-xl border border-line"
                  />
                )}
                {f.keyStats.length > 0 && (
                  <dl className="mt-4 grid grid-cols-2 gap-3">
                    {f.keyStats.map((s, j) => (
                      <div key={j}>
                        <dt className="text-2xl font-extrabold text-primary-ink">{s.value}</dt>
                        <dd className="mt-0.5 text-xs leading-snug text-muted">{s.label[lang]}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {href && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-tap mt-4 inline-flex items-center gap-1.5 self-start rounded-full border border-line px-3.5 py-1.5 text-xs font-semibold text-primary-ink transition-colors hover:bg-primary-soft"
                  >
                    {t('science_view_study')}
                    <span aria-hidden="true">↗</span>
                    <span className="sr-only">{t('science_opens_new_tab')}</span>
                  </a>
                )}
              </li>
              )
            })}
          </ol>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-primary-soft p-5">
            <p className="text-pretty text-sm leading-relaxed text-ink">{FINDINGS_TEASER[lang]}</p>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary-soft p-5">
        <p className="font-semibold text-ink">{t('site_cta_involved')}</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="min-h-tap inline-flex items-center rounded-xl bg-accent px-4 py-2 font-bold text-accent-on transition hover:bg-accent-hover"
          >
            {t('site_contact')}
          </a>
          <Link
            to="/insights"
            className="min-h-tap inline-flex items-center rounded-xl border border-primary-ink px-4 py-2 font-bold text-primary-ink transition hover:bg-primary-soft"
          >
            {t('site_nav_insights')}
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-tap inline-flex items-center rounded-xl border border-line px-4 py-2 font-bold text-ink transition hover:bg-canvas"
          >
            {t('science_more_docs')} ↗
          </a>
        </div>
      </section>
    </SiteShell>
  )
}
