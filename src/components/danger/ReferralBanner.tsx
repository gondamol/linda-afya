// Large result banner for a danger-sign check. Urgent is impossible to miss:
// full-width red, the action in plain words, and tap-to-call 999 / 112.

import type { Lang } from '../../i18n/strings'
import { LEVEL_LABELS, REASON_LABELS } from '../../i18n/dangerStrings'
import { du } from '../../i18n/dangerUi'
import type { DangerReason, ReferralLevel } from '../../scoring/dangerSignTypes'
import { Ico } from '../Ico'

const TONE: Record<ReferralLevel, string> = {
  URGENT_REFERRAL: 'bg-risk-urgent text-risk-on-urgent',
  REFER_24H: 'bg-risk-high/10 text-ink border-2 border-risk-high',
  HOME_FOLLOW_UP: 'bg-risk-low/10 text-ink border-2 border-risk-low',
}

export function ReferralBanner({
  lang,
  level,
  reasons,
}: {
  lang: Lang
  level: ReferralLevel
  reasons: DangerReason[]
}) {
  const l = LEVEL_LABELS[level]
  const urgent = level === 'URGENT_REFERRAL'
  return (
    <section
      role={urgent ? 'alert' : 'status'}
      aria-live={urgent ? 'assertive' : 'polite'}
      data-level={level}
      className={`rounded-2xl p-5 ${TONE[level]}`}
    >
      <p className={`font-extrabold ${urgent ? 'text-2xl' : 'text-xl'}`}>
        {urgent ? <Ico e="🚨" /> : null}{urgent ? ' ' : ''}
        {l.title[lang]}
      </p>
      <p className="mt-2 text-base">{l.action[lang]}</p>
      {reasons.length ? (
        <div className="mt-3">
          <p className="text-sm font-bold">{du('why', lang)}</p>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {reasons.map((r) => (
              <li key={r}>{REASON_LABELS[r][lang]}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {level !== 'HOME_FOLLOW_UP' ? (
        <div className="no-print mt-4 grid grid-cols-2 gap-3">
          {['999', '112'].map((n) => (
            <a
              key={n}
              href={`tel:${n}`}
              className={`btn ${urgent ? 'bg-white text-risk-urgent' : 'bg-risk-high text-risk-on-high'} text-lg`}
            >
              <Ico e="📞" /> {du('call', lang)} {n}
            </a>
          ))}
        </div>
      ) : null}
    </section>
  )
}
