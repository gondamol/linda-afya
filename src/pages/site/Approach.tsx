import { Link } from 'react-router-dom'
import { SiteShell } from '../../components/SiteShell'
import { SiteIcon } from '../../components/SiteIcons'
import { TheoryOfChange } from '../../components/TheoryOfChange'
import { useI18n } from '../../i18n/I18nContext'
import { PATHWAYS } from '../../site/toc'

const CONTACT_EMAIL = 'info@gpakgirls.org'

/** Pathway accent — sequential, not identical cards. */
const PATHWAY_TONE = [
  'bg-primary text-white',
  'bg-primary-hover text-white',
  'bg-secondary text-white',
  'bg-risk-low text-risk-on-low',
] as const

/** /approach — Theory of Change + evidence ladder.
 *  Funder-facing case for WHY change is needed, HOW it happens, HOW we prove it. */
export function Approach() {
  const { t, lang } = useI18n()
  return (
    <SiteShell>
      {/* Header */}
      <header className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-ink">
          <SiteIcon name="approach" className="h-3.5 w-3.5" />
          {t('approach_kicker')}
        </span>
        <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {t('approach_title')}
        </h1>
        <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-muted">
          {t('approach_intro')}
        </p>
      </header>

      {/* Theory of Change (includes why-needed + dream + spine) */}
      <section className="mt-8">
        <TheoryOfChange />
      </section>

      {/* Causal pathways */}
      <section className="mt-12">
        <h2 className="text-balance text-xl font-extrabold tracking-tight text-ink">
          {t('approach_pathways_title')}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          {t('approach_pathways_intro')}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {PATHWAYS.map((p, i) => (
            <div
              key={i}
              className="flex gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm"
            >
              <span
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${PATHWAY_TONE[i % PATHWAY_TONE.length] ?? PATHWAY_TONE[0]}`}
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-bold tracking-tight text-ink">{p.h[lang]}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.p[lang]}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-12 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary-soft p-5 ring-1 ring-inset ring-primary/10">
        <p className="font-semibold text-ink">{t('approach_cta_line')}</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Proposal & budget request — Linda Afya')}`}
            className="min-h-tap inline-flex items-center rounded-xl bg-accent px-4 py-2 font-bold text-accent-on transition hover:bg-accent-hover"
          >
            {t('site_cta_proposal')} →
          </a>
          <Link
            to="/team"
            className="min-h-tap inline-flex items-center rounded-xl border border-primary-ink px-4 py-2 font-bold text-primary-ink transition hover:bg-primary-soft"
          >
            {t('site_nav_team')} →
          </Link>
        </div>
      </section>
    </SiteShell>
  )
}
