import type { ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useI18n } from '../i18n/I18nContext'
import { LangToggle } from './LangToggle'
import { SyncStatus } from './SyncStatus'
import { TabBar } from './TabBar'
import { ThemeToggle } from './ThemeToggle'

interface Props {
  children: ReactNode
  title?: string
  onBack?: () => void
  /** Show the bottom navigation (for top-level tabbed screens). */
  tabs?: boolean
  /** Optional subtitle shown under the title in the header. */
  subtitle?: string
}

/** App chrome: brand header (back, sync, language) + optional bottom nav. */
export function Layout({ children, title, onBack, tabs, subtitle }: Props) {
  const { t } = useI18n()
  const { user } = useAuth()

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-canvas">
      <header className="sticky top-0 z-10 bg-gradient-to-r from-primary to-primary-hover px-3 py-2 text-white shadow">
        <div className="flex items-center gap-2">
          {onBack ? (
            <button onClick={onBack} className="min-h-tap min-w-tap text-xl" aria-label={t('back')}>
              ←
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold leading-tight">{title ?? t('app_name')}</h1>
            {subtitle ? <p className="truncate text-xs text-white/70">{subtitle}</p> : null}
          </div>
          <SyncStatus />
          <ThemeToggle className="!border-white/40 !bg-transparent !text-white hover:!bg-white/10" />
          <LangToggle />
        </div>
      </header>

      <main className="flex-1 p-4">{children}</main>

      {tabs && user ? <TabBar /> : null}
    </div>
  )
}
