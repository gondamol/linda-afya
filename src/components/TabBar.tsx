import { NavLink, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import type { StringKey } from '../i18n/strings'
import { Ico } from './Ico'

interface Tab {
  to: string
  icon: string
  label: StringKey
  end?: boolean
}

const TABS: Tab[] = [
  { to: '/app', icon: '🏠', label: 'nav_home', end: true },
  { to: '/members', icon: '👥', label: 'nav_members' },
  { to: '/learn', icon: '📚', label: 'nav_learn' },
  { to: '/more', icon: '⋯', label: 'nav_more' },
]

/** Fixed mobile bottom navigation with a raised center "Screen" action. */
export function TabBar() {
  const { t } = useI18n()
  const navigate = useNavigate()

  return (
    <nav className="sticky bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur">
      <div className="relative grid grid-cols-5 items-end">
        <TabLink tab={TABS[0]} />
        <TabLink tab={TABS[1]} />

        {/* Center screening action */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/find')}
            aria-label={t('nav_screen')}
            className="mb-1 flex h-14 w-14 -translate-y-3 flex-col items-center justify-center rounded-full bg-primary text-white shadow-lg active:scale-95"
          >
            <span className="text-2xl leading-none">＋</span>
            <span className="text-xs font-semibold">{t('nav_screen')}</span>
          </button>
        </div>

        <TabLink tab={TABS[2]} />
        <TabLink tab={TABS[3]} />
      </div>
    </nav>
  )
}

function TabLink({ tab }: { tab: Tab }) {
  const { t } = useI18n()
  return (
    <NavLink
      to={tab.to}
      end={tab.end}
      className={({ isActive }) =>
        `flex min-h-tap flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium ${
          isActive ? 'text-primary-ink' : 'text-muted'
        }`
      }
    >
      <Ico e={tab.icon} className="h-6 w-6" />
      <span>{t(tab.label)}</span>
    </NavLink>
  )
}
