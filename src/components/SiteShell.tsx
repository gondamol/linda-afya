import { Link, NavLink } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { LangToggle } from './LangToggle'
import { Logo } from './Logo'
import { BRAND, DISCLAIMER, GITHUB_URL, MISSION } from '../site/content'

/** Public marketing/science site chrome for Linda Afya. Sticky header nav (incl.
 *  a GitHub link), a wide content container, and a footer with the standing
 *  safe-claim disclaimer. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  const { t, lang } = useI18n()

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `min-h-tap rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
      isActive ? 'bg-white/15 text-white' : 'text-white/75 hover:text-white'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <header className="sticky top-0 z-20 bg-gradient-to-r from-brand to-brand-dark text-white shadow-sm">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
          <Link to="/" className="mr-auto flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white">
              <Logo className="h-6 w-6" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">{BRAND.name}</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/" className={navLink} end>
              {t('site_nav_home')}
            </NavLink>
            <NavLink to="/enterprise" className={navLink}>
              Enterprise & ROI
            </NavLink>
            <NavLink to="/doctor" className={navLink}>
              AI Doctor
            </NavLink>
            <NavLink to="/food" className={navLink}>
              Meal Analyzer
            </NavLink>
            <NavLink to="/twin" className={navLink}>
              Twin Simulator
            </NavLink>
            <NavLink to="/screen" className={navLink}>
              {t('site_cta_screen')}
            </NavLink>
            <NavLink to="/app" className={navLink}>
              CHP Portal
            </NavLink>
            <span className="ml-1">
              <LangToggle />
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>

      <footer className="mt-8 border-t bg-white">
        <div className="mx-auto max-w-5xl space-y-3 px-4 py-6 text-sm text-gray-600">
          <p className="rounded-xl bg-amber-50 p-3 text-amber-900">⚠ {DISCLAIMER[lang]}</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-bold text-brand">
              <Logo className="h-6 w-6" />
              {BRAND.name}
            </span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand underline"
            >
              {t('site_footer_opensource')} ↗
            </a>
          </div>
          <p className="text-xs text-gray-500">{MISSION[lang]}</p>
        </div>
      </footer>
    </div>
  )
}
