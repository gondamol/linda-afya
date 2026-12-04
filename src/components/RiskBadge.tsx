import type { CombinedRiskLevel, CvdColour } from '../scoring/types'

const CVD_BG: Record<CvdColour, string> = {
  green: 'bg-risk-low text-risk-on-low',
  yellow: 'bg-risk-moderate text-risk-on-moderate',
  orange: 'bg-risk-high text-risk-on-high',
  red: 'bg-risk-urgent text-risk-on-urgent',
  deepred: 'bg-risk-urgent text-risk-on-urgent',
}

const LEVEL_BG: Record<CombinedRiskLevel, string> = {
  low: 'bg-risk-low text-risk-on-low',
  elevated: 'bg-risk-high text-risk-on-high',
  high: 'bg-risk-urgent text-risk-on-urgent',
}

export function CvdBadge({ colour, label }: { colour: CvdColour; label: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-bold ${CVD_BG[colour]}`}>
      {label}
    </span>
  )
}

/** Large combined-risk banner used at the top of the result screen. */
export function CombinedBanner({
  level,
  title,
  action,
}: {
  level: CombinedRiskLevel
  title: string
  action: string
}) {
  return (
    <div className={`rounded-2xl p-5 text-center shadow ${LEVEL_BG[level]}`}>
      <div className="text-2xl font-extrabold tracking-wide">{title}</div>
      <div className="mt-2 text-lg font-semibold">{action}</div>
    </div>
  )
}
