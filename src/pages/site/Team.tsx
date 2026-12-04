import { Link } from 'react-router-dom'
import { SiteShell } from '../../components/SiteShell'
import { SiteIcon } from '../../components/SiteIcons'
import { useI18n } from '../../i18n/I18nContext'
import { LEADS, PARTNERS, PUBLICATIONS, WIDER_TEAM, type TeamMember } from '../../site/team'

const DOI_BASE = 'https://doi.org/'
const CONTACT_EMAIL = 'info@gpakgirls.org'

/** Monogram avatar — initials on a brand tint. No photo dependency; consistent
 *  with the site's illustrated/SVG visual language. */
function Avatar({ initials, size = 'lg' }: { initials: string; size?: 'lg' | 'sm' }) {
  const dim = size === 'lg' ? 'h-14 w-14 text-lg' : 'h-11 w-11 text-sm'
  return (
    <span
      className={`flex flex-shrink-0 items-center justify-center rounded-2xl bg-brand/10 font-extrabold tracking-tight text-brand ${dim}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  )
}

function LeadCard({ m, lang }: { m: TeamMember; lang: 'en' | 'sw' }) {
  return (
    <article className="flex flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <Avatar initials={m.initials} />
        <div>
          <h3 className="text-base font-extrabold tracking-tight text-gray-900">{m.name}</h3>
          <p className="text-sm font-semibold text-brand">{m.role[lang]}</p>
        </div>
      </div>
      <p className="mt-3 text-xs font-medium leading-snug text-gray-500">{m.affiliation[lang]}</p>
      <p className="mt-3 text-sm leading-relaxed text-gray-600">{m.bio[lang]}</p>
    </article>
  )
}

/** /team — the people and institutions behind the programme, and its published
 *  track record. Funders fund people: this is the credibility page. */
export function Team() {
  const { t, lang } = useI18n()
  return (
    <SiteShell>
      {/* Header */}
      <header className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand">
          <SiteIcon name="team" className="h-3.5 w-3.5" />
          {t('site_nav_team')}
        </span>
        <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
          {t('team_title')}
        </h1>
        <p className="mt-3 max-w-2xl text-pretty text-gray-600">{t('team_intro')}</p>
      </header>

      {/* Leadership */}
      <section className="mt-8">
        <h2 className="text-balance text-xl font-extrabold tracking-tight text-gray-900">{t('team_leads_title')}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LEADS.map((m) => (
            <LeadCard key={m.name} m={m} lang={lang} />
          ))}
        </div>
      </section>

      {/* Wider team */}
      <section className="mt-10">
        <h2 className="text-balance text-xl font-extrabold tracking-tight text-gray-900">{t('team_wider_title')}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {WIDER_TEAM.map((m) => (
            <div key={m.name} className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <Avatar initials={m.initials} size="sm" />
              <div>
                <p className="font-bold text-gray-900">{m.name}</p>
                <p className="text-sm text-gray-500">{m.role[lang]}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Partners */}
      <section className="mt-10">
        <h2 className="text-balance text-xl font-extrabold tracking-tight text-gray-900">{t('team_partners_title')}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">{t('team_partners_intro')}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PARTNERS.map((p) => (
            <li key={p.name} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <p className="font-bold text-gray-900">{p.name}</p>
              <p className="mt-1 text-sm leading-snug text-gray-600">{p.role[lang]}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Published track record */}
      <section className="mt-10 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2.5 text-balance text-xl font-extrabold tracking-tight text-gray-900">
          <SiteIcon name="evidence" className="h-6 w-6 flex-shrink-0 text-brand" />
          {t('team_pubs_title')}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-600">{t('team_pubs_intro')}</p>
        <ul className="mt-5 divide-y divide-gray-100">
          {PUBLICATIONS.map((pub, i) => {
            const href = /^10\./.test(pub.id) ? `${DOI_BASE}${pub.id}` : pub.id
            return (
              <li key={i} className="py-4 first:pt-0 last:pb-0">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3"
                >
                  <span className="mt-0.5 flex-shrink-0 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-500">
                    {pub.year}
                  </span>
                  <span>
                    <span className="text-pretty text-sm font-semibold leading-snug text-gray-900 group-hover:text-brand">
                      {pub.title[lang]}
                    </span>
                    <span className="mt-0.5 block text-xs italic text-gray-500">
                      {pub.venue} <span className="not-italic text-brand" aria-hidden="true">↗</span>
                    </span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </section>

      {/* CTA */}
      <section className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand/5 p-5">
        <p className="font-semibold text-gray-800">{t('team_cta_line')}</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Partnership — Linda Afya')}`}
            className="min-h-tap inline-flex items-center rounded-xl bg-accent px-4 py-2 font-bold text-white transition hover:bg-accent-dark"
          >
            {t('site_cta_partner')} →
          </a>
          <Link
            to="/approach"
            className="min-h-tap inline-flex items-center rounded-xl border border-brand px-4 py-2 font-bold text-brand transition hover:bg-brand/5"
          >
            {t('approach_title')} →
          </Link>
        </div>
      </section>
    </SiteShell>
  )
}
