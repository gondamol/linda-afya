import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import type { StringKey } from '../i18n/strings'
import { LangToggle } from './LangToggle'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'
import { BRAND, DISCLAIMER, GITHUB_URL, MISSION } from '../site/content'
import { Ico } from './Ico'

const NAV: { to: string; key: StringKey; end?: boolean }[] = [
  { to: '/about', key: 'site_nav_home', end: true },
  { to: '/approach', key: 'site_nav_approach' },
  { to: '/science', key: 'site_nav_science' },
  { to: '/team', key: 'site_nav_team' },
  { to: '/insights', key: 'site_nav_insights' },
  { to: '/docs', key: 'site_nav_docs' },
]

/** Public programme site chrome: a calm, light sticky top nav (collapses to
 *  a menu on phones), language and theme toggles, and a footer with the
 *  standing safe-claim disclaimer. Uses design tokens, so it works in dark
 *  mode. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  const { t, lang } = useI18n()
  const { pathname } = useLocation()
  // The phone menu is open for one page only: navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-tap items-center rounded-full px-3 text-sm font-semibold transition-colors ${
      isActive ? 'bg-primary-soft text-primary-ink' : 'text-muted hover:text-ink'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
      >
        {t('site_skip')}
      </a>
      <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2">
          <Link to="/about" className="mr-auto flex min-h-tap items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
              <Logo className="h-6 w-6" />
            </span>
            <span translate="no" className="text-lg font-extrabold tracking-tight">{BRAND.name}</span>
          </Link>

          <nav aria-label={t('site_nav_main')} className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={navLink}>
                {t(n.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <LangToggle variant="plain" />
            </span>
            <ThemeToggle />
            <Link
              to="/welcome"
              className="hidden min-h-tap items-center rounded-full bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary-hover sm:inline-flex"
            >
              {t('site_nav_open_app')}
            </Link>
            <button
              type="button"
              className="inline-flex min-h-tap min-w-tap items-center justify-center rounded-full border border-line lg:hidden"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpenOn(open ? null : pathname)}
            >
              <span className="sr-only">{t('site_nav_menu')}</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        {open ? (
          <nav id="site-menu" aria-label={t('site_nav_menu')} className="border-t border-line bg-surface px-4 pb-4 pt-2 lg:hidden">
            <ul className="grid gap-1">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end} className={({ isActive }) => `${navLink({ isActive })} w-full`}>
                    {t(n.key)}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <LangToggle variant="plain" />
              <Link to="/welcome" className="inline-flex min-h-tap items-center rounded-full bg-primary px-4 text-sm font-bold text-white">
                {t('site_nav_open_app')}
              </Link>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-tap items-center text-sm font-semibold text-primary-ink underline">
                {t('site_nav_github')} ↗
              </a>
            </div>
          </nav>
        ) : null}
      </header>

      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
        {children}
      </main>

      <footer className="mt-12 border-t border-line bg-surface">
        <div className="mx-auto max-w-5xl space-y-4 px-4 py-8 text-sm text-muted">
          <p className="rounded-2xl bg-accent-soft p-4 text-warn-ink">
            <span aria-hidden="true"><Ico e="⚠" /> </span>
            {DISCLAIMER[lang]}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-bold text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
                <Logo className="h-5 w-5" />
              </span>
              <span translate="no">{BRAND.name}</span>
            </span>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-tap items-center font-semibold text-primary-ink underline">
              {t('site_footer_opensource')} ↗
            </a>
          </div>
          <p className="text-xs">{MISSION[lang]}</p>
        </div>
      </footer>
    </div>
  )
}
