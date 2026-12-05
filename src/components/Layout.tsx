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
      <header className="sticky top-0 z-10 border-b border-line bg-surface/95 px-3 py-2 text-ink backdrop-blur-md">
        <div className="flex items-center gap-2">
          {onBack ? (
            <button
              onClick={onBack}
              className="flex min-h-tap min-w-tap items-center justify-center rounded-full bg-raised text-lg font-bold hover:bg-line"
              aria-label={t('back')}
            >
              ←
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold leading-tight">{title ?? t('app_name')}</h1>
            {subtitle ? <p className="truncate text-xs text-muted">{subtitle}</p> : null}
          </div>
          <SyncStatus />
          <ThemeToggle />
          <LangToggle variant="plain" />
        </div>
      </header>

      <main className="flex-1 p-4">{children}</main>

      {tabs && user ? <TabBar /> : null}
    </div>
  )
}
