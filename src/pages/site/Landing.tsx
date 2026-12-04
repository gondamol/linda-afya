import { Link } from 'react-router-dom'
import { SiteShell } from '../../components/SiteShell'
import { HeroArt } from '../../components/Logo'
import { SiteIcon } from '../../components/SiteIcons'
import { useI18n } from '../../i18n/I18nContext'
import {
  ALIGNMENT,
  BRAND,
  CATEGORY,
  CROSS_CUTTING,
  EVIDENCE,
  FUNDER_CTA,
  HERO,
  PHENOTYPE_INSIGHT,
  RESEARCH_PROGRAM,
  SECTIONS,
  STATS,
  STATS_SOURCE,
  TRACK_RECORD,
  WORK_PACKAGES,
} from '../../site/content'

import { BRAND as CORE_BRAND } from '../../brand'

const CONTACT_EMAIL = CORE_BRAND.contactEmail
const sourceHref = (id: string) => (id.startsWith('http') ? id : `https://doi.org/${id}`)
const mailto = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`

// Accent colour per stat tile so the headline numbers carry weight.
const STAT_TONE = ['text-risk-urgent-ink', 'text-risk-high-ink', 'text-primary-ink', 'text-secondary-ink']

const WP_ICONS = ['how', 'research', 'trial'] as const
const CROSS_ICONS = ['team', 'insights', 'scale'] as const

/** Public landing page for Linda Afya (site root "/").
 *  Proposal-packaged: funder work packages first-class; CHP app secondary. */
export function Landing() {
  const { t, lang } = useI18n()
  return (
    <SiteShell>
      {/* Hero: calm light background, pill badge, one two-tone gradient
          headline, the amber CTA for the main action only. */}
      <section className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <span className="animate-in inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted shadow-sm">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            {CATEGORY[lang]}
          </span>
          <h1
            className="animate-in mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl"
            style={{ animationDelay: '60ms' }}
          >
            <span className="bg-gradient-to-r from-primary-ink to-secondary-ink bg-clip-text text-transparent">
              {BRAND.tagline[lang]}
            </span>
          </h1>
          <p className="animate-in mt-5 text-lg font-semibold text-ink" style={{ animationDelay: '120ms' }}>
            {BRAND.funderLine[lang]}
          </p>
          <p className="animate-in mt-3 leading-relaxed text-muted" style={{ animationDelay: '180ms' }}>
            {HERO[lang]}
          </p>
          <p className="mt-4 text-sm font-semibold text-warn-ink">{t('site_seeking')}</p>
          <div className="animate-in mt-6 flex flex-wrap gap-3" style={{ animationDelay: '240ms' }}>
            <a href={mailto('Funding — Linda Afya')} className="btn-accent rounded-full px-6">
              {t('site_cta_fund')}
              <span aria-hidden="true" className="ml-2">→</span>
            </a>
            <Link to="/science" className="btn-secondary rounded-full px-6">
              {t('site_cta_science')}
            </Link>
            <Link
              to="/approach"
              className="inline-flex min-h-tap items-center rounded-full px-4 font-semibold text-primary-ink hover:bg-primary-soft"
            >
              {t('site_cta_packages')}
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <Link to="/screen/new" className="inline-flex min-h-tap items-center font-semibold text-primary-ink underline underline-offset-2">
              {t('site_cta_screen')}
            </Link>
            <Link to="/app" className="inline-flex min-h-tap items-center font-semibold text-primary-ink underline underline-offset-2">
              {t('site_for_chps')}
            </Link>
          </div>
        </div>
        {/* Original illustration (src/components/Logo.tsx), no photos. */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-secondary shadow-lg">
          <HeroArt className="absolute inset-0 h-full w-full" />
        </div>
      </section>

      {/* The problem in numbers */}
      <section className="mt-12">
        <h2 className="mb-4 text-balance text-xl font-extrabold tracking-tight text-ink">
          {t('site_stats_title')}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STATS.map((s, i) => (
            <div
              key={i}
              className="animate-in rounded-2xl border border-line bg-surface p-4 shadow-sm transition-shadow hover:shadow-md"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <p className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${STAT_TONE[i % STAT_TONE.length]}`}>
                {s.value}
              </p>
              <p className="mt-1 text-xs leading-snug text-muted">{s.label[lang]}</p>
              <p className="mt-2 text-[11px] leading-snug text-muted">
                <a href={sourceHref(s.sourceId)} target="_blank" rel="noopener noreferrer" className="underline">
                  {s.source}
                </a>
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">{STATS_SOURCE[lang]}</p>
      </section>

      {/* Three fundable work packages — proposal spine */}
      <section className="mt-12 rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2.5 text-balance text-xl font-extrabold tracking-tight text-ink">
          <SiteIcon name="approach" className="h-6 w-6 flex-shrink-0 text-primary-ink" />
          {t('site_packages_title')}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{WORK_PACKAGES.intro[lang]}</p>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {WORK_PACKAGES.items.map((wp, i) => (
            <div
              key={wp.id}
              className="flex flex-col rounded-2xl border border-line bg-canvas/70 p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold tracking-widest text-primary-ink">{wp.num}</span>
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-ink">
                  <SiteIcon name={WP_ICONS[i]} className="h-5 w-5" />
                </span>
              </div>
              <h3 className="mt-3 text-balance text-base font-bold tracking-tight text-ink">{wp.h[lang]}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{wp.p[lang]}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={mailto('Funding — Linda Afya work packages')}
            className="min-h-tap inline-flex items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-hover"
          >
            {t('site_cta_fund')} →
          </a>
          <Link
            to="/approach"
            className="min-h-tap inline-flex items-center rounded-xl border border-primary-ink px-5 py-2.5 text-sm font-bold text-primary-ink transition hover:bg-primary-soft"
          >
            {t('site_toc_link')}
          </Link>
        </div>
      </section>

      {/* STEPS phenotype / unique science band */}
      <section className="mt-12 overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-accent-soft to-surface p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wide text-warn-ink">{PHENOTYPE_INSIGHT.kicker[lang]}</p>
        <h2 className="mt-2 max-w-3xl text-balance text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
          {PHENOTYPE_INSIGHT.h[lang]}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink">{PHENOTYPE_INSIGHT.body[lang]}</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {PHENOTYPE_INSIGHT.points.map((pt, i) => (
            <li
              key={i}
              className="flex gap-3 rounded-2xl border border-line bg-surface/80 p-4 text-sm leading-snug text-ink"
            >
              <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-accent-soft text-xs font-extrabold text-warn-ink">
                {i === 0 ? 'A' : 'B'}
              </span>
              <span>{pt[lang]}</span>
            </li>
          ))}
        </ul>
        <Link to="/science" className="mt-5 inline-block text-sm font-semibold text-primary-ink">
          {t('site_evidence_more')} →
        </Link>
      </section>

      {/* Gender · climate · sustainability */}
      <section className="mt-12">
        <h2 className="text-balance text-xl font-extrabold tracking-tight text-ink">
          {t('site_cross_title')}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{CROSS_CUTTING.intro[lang]}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {CROSS_CUTTING.items.map((it, i) => (
            <div key={it.id} className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary-ink">
                <SiteIcon name={CROSS_ICONS[i]} className="h-5 w-5" />
              </span>
              <p className="mt-3 font-bold text-ink">{it.h[lang]}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{it.p[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Narrative sections */}
      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {SECTIONS.map((s) => (
          <section
            key={s.id}
            className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-ink">
                <SiteIcon name={s.id} className="h-6 w-6" />
              </span>
              <h2 className="text-balance text-lg font-bold tracking-tight text-ink">{s.h[lang]}</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">{s.body[lang]}</p>
            {s.bullets ? (
              <ul className="mt-3 space-y-1.5">
                {s.bullets.map((b, i) => (
                  <li key={i} className="flex gap-2 text-sm text-ink">
                    <span className="mt-0.5 text-primary-ink">✓</span>
                    <span>{b[lang]}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {s.id === 'cascade' ? (
              <Link to="/insights" className="mt-3 inline-block text-sm font-semibold text-primary-ink">
                {t('site_nav_insights')} →
              </Link>
            ) : null}
          </section>
        ))}
      </div>

      {/* Track record */}
      <section className="mt-12 rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2.5 text-balance text-xl font-extrabold tracking-tight text-ink">
          <SiteIcon name="team" className="h-6 w-6 flex-shrink-0 text-primary-ink" />
          {t('site_track_title')}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{TRACK_RECORD.intro[lang]}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {TRACK_RECORD.points.map((p, i) => (
            <li key={i} className="flex gap-2 rounded-2xl bg-canvas/60 p-4 text-sm leading-snug text-ink">
              <span className="mt-0.5 flex-shrink-0 text-primary-ink">✓</span>
              <span>{p[lang]}</span>
            </li>
          ))}
        </ul>
        <Link to="/team" className="mt-4 inline-block text-sm font-semibold text-primary-ink">
          {t('site_track_link')} →
        </Link>
      </section>

      {/* Research program detail */}
      <section className="mt-12 rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <h2 className="flex items-center gap-2.5 text-balance text-xl font-extrabold tracking-tight text-ink">
          <SiteIcon name="research" className="h-6 w-6 flex-shrink-0 text-primary-ink" />
          {t('site_research_title')}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{RESEARCH_PROGRAM.intro[lang]}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RESEARCH_PROGRAM.items.map((it, i) => (
            <div
              key={i}
              className="rounded-2xl border border-line bg-canvas/60 p-4 transition-colors hover:bg-canvas"
            >
              <p className="font-bold text-primary-ink">{it.h[lang]}</p>
              <p className="mt-1 text-sm leading-snug text-muted">{it.p[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Theory of Change teaser */}
      <section className="mt-12 flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl">
          <h2 className="flex items-center gap-2.5 text-balance text-xl font-extrabold tracking-tight text-ink">
            <SiteIcon name="approach" className="h-6 w-6 flex-shrink-0 text-primary-ink" />
            {t('approach_title')}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t('site_toc_teaser')}</p>
        </div>
        <Link
          to="/approach"
          className="min-h-tap inline-flex flex-shrink-0 items-center self-start rounded-xl border border-primary-ink px-5 py-3 font-bold text-primary-ink transition hover:bg-primary-soft sm:self-auto"
        >
          {t('site_toc_link')} →
        </Link>
      </section>

      {/* Evidence teaser */}
      <section className="mt-12">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-balance text-xl font-extrabold tracking-tight text-ink">
            <SiteIcon name="evidence" className="h-6 w-6 flex-shrink-0 text-primary-ink" />
            {t('site_evidence_title')}
          </h2>
          <Link
            to="/science"
            className="flex-shrink-0 text-sm font-semibold text-primary-ink underline-offset-2 hover:underline"
          >
            {t('site_evidence_more')} →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {EVIDENCE.slice(0, 3).map((e, i) => (
            <div
              key={i}
              className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <p className="text-pretty text-sm font-semibold leading-snug text-ink">{e.claim[lang]}</p>
              <p className="mt-auto pt-3 text-xs leading-snug text-muted">
                <span className="font-semibold uppercase tracking-wide text-primary-ink">{t('site_source_label')}</span>
                <br />
                {e.source}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Funder & policy alignment */}
      <section className="mt-12">
        <h2 className="text-balance text-xl font-extrabold tracking-tight text-ink">{t('site_alignment_title')}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{ALIGNMENT.intro[lang]}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALIGNMENT.items.map((it, i) => (
            <div key={i} className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
              <p className="font-bold text-ink">{it.h[lang]}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{it.p[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Get-involved / funder CTA — three doors */}
      <section className="relative mt-12 overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-hover p-8 text-center text-white shadow-lg ring-1 ring-accent/25 sm:p-12">
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-surface/10 blur-2xl" />
        <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-accent/25 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">{t('site_cta_involved')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">{FUNDER_CTA[lang]}</p>
          <div className="mt-7 flex justify-center">
            <a
              href={mailto('Funding — Linda Afya')}
              className="min-h-tap inline-flex items-center gap-2 rounded-xl bg-accent px-7 py-3.5 text-lg font-bold text-accent-on shadow-[0_10px_34px_-6px_rgba(217,119,6,0.6)] transition hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-[0_14px_40px_-6px_rgba(217,119,6,0.7)]"
            >
              {t('site_cta_fund')}
              <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <a
              href={mailto('Partnership — Linda Afya')}
              className="min-h-tap inline-flex items-center rounded-xl bg-surface/95 px-5 py-2.5 font-bold text-primary-ink transition hover:bg-surface"
            >
              {t('site_cta_partner')}
            </a>
            <a
              href={mailto('County MoH collaboration — Linda Afya')}
              className="min-h-tap inline-flex items-center rounded-xl border border-white/50 px-5 py-2.5 font-bold text-white transition hover:bg-white/10"
            >
              {t('site_cta_county')}
            </a>
            <a
              href={mailto('Research consortium — Linda Afya')}
              className="min-h-tap inline-flex items-center rounded-xl border border-white/50 px-5 py-2.5 font-bold text-white transition hover:bg-white/10"
            >
              {t('site_cta_research')}
            </a>
          </div>
          <a
            href={mailto('Proposal & budget request — Linda Afya')}
            className="mt-5 inline-block text-sm font-semibold text-white/85 underline underline-offset-2 hover:text-white"
          >
            {t('site_cta_proposal')} →
          </a>
        </div>
      </section>
    </SiteShell>
  )
}
