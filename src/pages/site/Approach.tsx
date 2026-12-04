import { Link } from 'react-router-dom'
import { SiteShell } from '../../components/SiteShell'
import { SiteIcon } from '../../components/SiteIcons'
import { TheoryOfChange } from '../../components/TheoryOfChange'
import { useI18n } from '../../i18n/I18nContext'
import { LADDER, LADDER_INTRO, PATHWAYS } from '../../site/toc'

const CONTACT_EMAIL = 'info@gpakgirls.org'

/** Pathway accent — sequential, not identical cards. */
const PATHWAY_TONE = [
  'bg-brand text-white',
  'bg-brand/80 text-white',
  'bg-brand/60 text-white',
  'bg-risk-green text-white',
] as const

/** /approach — Theory of Change + evidence ladder.
 *  Funder-facing case for WHY change is needed, HOW it happens, HOW we prove it. */
export function Approach() {
  const { t, lang } = useI18n()
  return (
    <SiteShell>
      {/* Header */}
      <header className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
          <SiteIcon name="approach" className="h-3.5 w-3.5" />
          {t('approach_kicker')}
        </span>
        <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
          {t('approach_title')}
        </h1>
        <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-gray-600">
          {t('approach_intro')}
        </p>
      </header>

      {/* Theory of Change (includes why-needed + dream + spine) */}
      <section className="mt-8">
        <TheoryOfChange />
      </section>

      {/* Causal pathways */}
      <section className="mt-12">
        <h2 className="text-balance text-xl font-extrabold tracking-tight text-gray-900">
          {t('approach_pathways_title')}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-600">
          {t('approach_pathways_intro')}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {PATHWAYS.map((p, i) => (
            <div
              key={i}
              className="flex gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <span
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${PATHWAY_TONE[i % PATHWAY_TONE.length] ?? PATHWAY_TONE[0]}`}
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-bold tracking-tight text-gray-900">{p.h[lang]}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{p.p[lang]}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Evidence ladder → trials */}
      <section className="mt-12 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gray-50/80 px-6 py-5 sm:px-8">
          <h2 className="flex items-center gap-2.5 text-balance text-xl font-extrabold tracking-tight text-gray-900">
            <SiteIcon name="trial" className="h-6 w-6 flex-shrink-0 text-brand" />
            {t('approach_ladder_title')}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-600">{LADDER_INTRO[lang]}</p>
        </div>
        <ol className="divide-y divide-gray-100">
          {LADDER.map((rung, i) => {
            const isTrial = rung.phase.startsWith('C')
            return (
              <li key={i} className="flex gap-4 px-6 py-5 sm:px-8">
                <div className="flex flex-col items-center">
                  <span
                    className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white ${
                      isTrial ? 'bg-risk-green' : 'bg-brand'
                    }`}
                  >
                    {rung.phase}
                  </span>
                  {i < LADDER.length - 1 ? (
                    <span className="my-1 w-px flex-1 bg-gray-200" aria-hidden="true" />
                  ) : null}
                </div>
                <div className="flex-1 pb-0.5 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold tracking-tight text-gray-900">{rung.h[lang]}</h3>
                    {isTrial ? (
                      <span className="rounded-full bg-risk-green/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-risk-green">
                        {t('approach_trial_tag')}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-gray-600">{rung.p[lang]}</p>
                </div>
              </li>
            )
          })}
        </ol>
        <p className="mx-6 mb-6 mt-1 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 sm:mx-8">
          {t('approach_ladder_note')}
        </p>
      </section>

      {/* CTA */}
      <section className="mt-12 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand/5 p-5 ring-1 ring-inset ring-brand/10">
        <p className="font-semibold text-gray-800">{t('approach_cta_line')}</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Proposal & budget request — Linda Afya')}`}
            className="min-h-tap inline-flex items-center rounded-xl bg-accent px-4 py-2 font-bold text-white transition hover:bg-accent-dark"
          >
            {t('site_cta_proposal')} →
          </a>
          <Link
            to="/team"
            className="min-h-tap inline-flex items-center rounded-xl border border-brand px-4 py-2 font-bold text-brand transition hover:bg-brand/5"
          >
            {t('site_nav_team')} →
          </Link>
        </div>
      </section>
    </SiteShell>
  )
}
