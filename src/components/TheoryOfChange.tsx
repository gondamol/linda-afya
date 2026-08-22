import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import {
  ASSUMPTIONS,
  CASCADE,
  CASCADE_NOTE,
  COLUMNS,
  IMPACT,
  LOOP,
  NEED_HEAD,
  NEED_LEAD,
  NEED_SOURCE,
  NEED_STATS,
  PROGRAMME_SUMMARY,
  SPHERES,
  TOC_INTRO,
  TOC_QUESTIONS,
  SECTION_LABELS,
  type Sphere,
} from '../site/toc'

// Sphere → surface treatment. Saturation gradient communicates the
// accountability ceiling (control → influence → interest), VLIR-style.
const SPHERE_PANEL: Record<Sphere, string> = {
  control: 'bg-brand/[0.08] ring-1 ring-inset ring-brand/20',
  influence: 'bg-brand/[0.04] ring-1 ring-inset ring-brand/10',
  interest: 'bg-gray-50 ring-1 ring-inset ring-gray-200/80',
}
const SPHERE_BADGE: Record<Sphere, string> = {
  control: 'bg-brand text-white',
  influence: 'bg-brand/70 text-white',
  interest: 'bg-gray-500 text-white',
}
const SPHERE_DOT: Record<Sphere, string> = {
  control: 'bg-brand',
  influence: 'bg-brand/55',
  interest: 'bg-gray-400',
}
const SPHERE_RAIL: Record<Sphere, string> = {
  control: 'bg-brand',
  influence: 'bg-brand/55',
  interest: 'bg-gray-400',
}

function LoopMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 11a8 8 0 0 0-14.3-4.9M4 5v3.5h3.5" />
      <path d="M4 13a8 8 0 0 0 14.3 4.9M20 19v-3.5h-3.5" />
    </svg>
  )
}

/**
 * Theory of Change diagram — VLIR-aligned narrative + visual:
 *   1. Programme summary
 *   2. Why this is needed (context)
 *   3. The dream (impact statement)
 *   4. Causal spine (inputs → impact) with spheres of control
 *   5. Care cascade (delivery)
 *   6. Data / uptake loop
 *   7. Assumptions
 *
 * Real text (not baked SVG) so Swahili reflows and stays accessible.
 */
export function TheoryOfChange() {
  const { lang } = useI18n()

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Programme in one breath — funder should be able to repeat this */}
      <section className="rounded-2xl border border-brand/15 bg-white p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand">
          {SECTION_LABELS.programmeBreath[lang]}
        </p>
        <p className="mt-2 max-w-3xl text-pretty text-base font-semibold leading-snug text-gray-900 sm:text-lg">
          {PROGRAMME_SUMMARY[lang]}
        </p>
      </section>

      {/* Module 1 — Why this is needed */}
      <section className="overflow-hidden rounded-2xl bg-gray-900 text-white">
        <div className="grid lg:grid-cols-[1.15fr_1fr]">
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-300/90">
              {NEED_HEAD[lang]}
            </p>
            <p className="mt-3 max-w-xl text-pretty text-base leading-relaxed text-white/90 sm:text-lg">
              {NEED_LEAD[lang]}
            </p>
            <p className="mt-4 text-xs leading-relaxed text-white/70">
              {NEED_SOURCE[lang]}{' '}
              <Link to="/science" className="font-semibold text-amber-200 underline-offset-2 hover:underline">
                {SECTION_LABELS.scienceLink[lang]}
              </Link>
            </p>
          </div>
          <div className="grid grid-cols-1 divide-y divide-white/10 border-t border-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:border-l lg:border-t-0">
            {NEED_STATS.map((s, i) => (
              <div key={i} className="flex flex-col justify-center p-5 sm:p-6">
                <p
                  className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${
                    i === 2 ? 'text-amber-300' : 'text-white'
                  }`}
                >
                  {s.value}
                </p>
                <p className="mt-2 text-xs leading-snug text-white/65">{s.label[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact — the VLIR “dream” */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand to-brand-dark p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-white/5 blur-2xl" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/70">
            {SECTION_LABELS.dream[lang]}
          </p>
          <p className="mt-3 max-w-3xl text-balance text-lg font-bold leading-snug sm:text-xl sm:leading-snug">
            {IMPACT[lang]}
          </p>
        </div>
      </section>

      {/* VLIR three key questions — orientation before the spine */}
      <div className="grid gap-3 sm:grid-cols-3">
        {TOC_QUESTIONS.map((item, i) => (
          <div
            key={i}
            className="rounded-2xl border border-gray-100 bg-white px-4 py-3.5 shadow-sm"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-brand">{item.q[lang]}</p>
            <p className="mt-1 text-sm font-semibold leading-snug text-gray-800">{item.a[lang]}</p>
          </div>
        ))}
      </div>

      <p className="max-w-3xl text-sm leading-relaxed text-gray-600">{TOC_INTRO[lang]}</p>

      {/* Spheres legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="text-xs font-semibold text-gray-500">
          {SECTION_LABELS.spheres[lang]}
        </span>
        {SPHERES.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600">
            <span className={`h-2.5 w-2.5 rounded-full ${SPHERE_DOT[s.key]}`} />
            {s.label[lang]}
          </span>
        ))}
      </div>

      {/* Five-level causal spine — connected rail on desktop */}
      <section aria-label={SECTION_LABELS.causalSpine[lang]}>
        {/* Desktop: continuous top rail */}
        <div className="mb-3 hidden items-center lg:flex" aria-hidden="true">
          {COLUMNS.map((col, i) => (
            <div key={i} className="flex flex-1 items-center">
              <div className={`h-1.5 w-full rounded-full ${SPHERE_RAIL[col.sphere]}`} />
              {i < COLUMNS.length - 1 ? (
                <svg className="mx-0.5 h-3 w-3 flex-shrink-0 text-brand/40" viewBox="0 0 12 12" fill="currentColor">
                  <path d="M4 2l5 4-5 4V2z" />
                </svg>
              ) : null}
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {COLUMNS.map((col, i) => (
            <article
              key={i}
              className={`relative flex flex-col rounded-2xl p-4 ${SPHERE_PANEL[col.sphere]}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-flex h-7 min-w-[1.75rem] items-center justify-center rounded-lg px-1.5 text-xs font-extrabold ${SPHERE_BADGE[col.sphere]}`}
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-2 text-sm font-extrabold tracking-tight text-gray-900">
                    {col.stage[lang]}
                  </h3>
                </div>
              </div>
              <span className="mt-1 inline-flex w-fit items-center gap-1.5 text-[11px] font-semibold text-gray-500">
                <span className={`h-1.5 w-1.5 rounded-full ${SPHERE_DOT[col.sphere]}`} />
                {SPHERES.find((s) => s.key === col.sphere)?.label[lang]}
              </span>
              <ul className="mt-3 flex flex-1 flex-col gap-2.5">
                {col.items.map((it, j) => (
                  <li key={j} className="flex gap-2 text-xs leading-snug text-gray-700">
                    <span
                      className={`mt-1.5 h-1 w-1 flex-shrink-0 rounded-full ${SPHERE_DOT[col.sphere]}`}
                      aria-hidden="true"
                    />
                    <span>{it[lang]}</span>
                  </li>
                ))}
              </ul>
              {/* Mobile/tablet flow cue between stacked cards */}
              {i < COLUMNS.length - 1 ? (
                <span
                  className="pointer-events-none absolute -bottom-2.5 left-1/2 z-10 -translate-x-1/2 text-brand/40 sm:hidden"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 16 10" className="h-2.5 w-4" fill="currentColor">
                    <path d="M8 10 0 0h16L8 10z" />
                  </svg>
                </span>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      {/* Care cascade — delivery spine (horizontal on sm+) */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="text-sm font-extrabold tracking-tight text-gray-900">
            {SECTION_LABELS.cascade[lang]}
          </h3>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            {SECTION_LABELS.deliverySpine[lang]}
          </p>
        </div>

        {/* Horizontal cascade on sm+ */}
        <ol className="mt-5 hidden sm:grid sm:grid-cols-6 sm:gap-1.5">
          {CASCADE.map((step, i) => (
            <li key={i} className="relative flex flex-col items-stretch">
              <div
                className={`flex min-h-[3.25rem] flex-1 items-center justify-center rounded-xl px-1.5 py-2 text-center text-[11px] font-bold leading-tight text-white sm:text-xs ${
                  step.goal
                    ? 'bg-risk-green shadow-sm ring-2 ring-risk-green/25 ring-offset-2 ring-offset-white'
                    : 'bg-brand'
                }`}
              >
                {step.label[lang]}
              </div>
              {i < CASCADE.length - 1 ? (
                <span
                  className="pointer-events-none absolute -right-1.5 top-[1.4rem] z-10 text-gray-300"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 10 14" className="h-3 w-2" fill="currentColor">
                    <path d="M0 1l8 6-8 6V1z" />
                  </svg>
                </span>
              ) : null}
              <span
                className={`mt-1.5 text-center text-[10px] font-bold tabular-nums ${
                  step.goal ? 'text-risk-green' : 'text-gray-400'
                }`}
              >
                {i + 1}
                {step.goal ? (
                  <span className="sr-only">
                    {SECTION_LABELS.goal[lang]}
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ol>

        {/* Funnel on mobile only */}
        <div className="mt-4 space-y-1.5 sm:hidden">
          {CASCADE.map((step, i) => {
            const width = 100 - i * 8
            return (
              <div key={i} className="flex items-center gap-2">
                <div
                  className={`flex min-h-[2.25rem] items-center rounded-lg px-3 text-xs font-bold text-white ${
                    step.goal ? 'bg-risk-green' : 'bg-brand'
                  }`}
                  style={{ width: `${width}%` }}
                >
                  {step.label[lang]}
                </div>
              </div>
            )
          })}
        </div>

        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-gray-500">{CASCADE_NOTE[lang]}</p>
      </section>

      {/* Data / uptake loop — VLIR “conditions for uptake” */}
      <section className="relative overflow-hidden rounded-2xl bg-brand/5 p-5 ring-1 ring-inset ring-brand/15 sm:p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-sm">
            <LoopMark className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-extrabold tracking-tight text-gray-900">{LOOP.title[lang]}</h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-gray-600">{LOOP.body[lang]}</p>
          </div>
        </div>
      </section>

      {/* Assumptions — honesty on the arrows */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-extrabold tracking-tight text-gray-900">
            {SECTION_LABELS.assumptions[lang]}
          </h3>
          <p className="text-xs text-gray-500">
            {SECTION_LABELS.assumptionsSub[lang]}
          </p>
        </div>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2">
          {ASSUMPTIONS.map((a) => (
            <li
              key={a.n}
              className="flex gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
            >
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-gray-900 text-xs font-bold text-white">
                {a.n}
              </span>
              <span className="text-xs leading-relaxed text-gray-700">{a.text[lang]}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
