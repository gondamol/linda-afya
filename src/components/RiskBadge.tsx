import type { CombinedRiskLevel, CvdColour } from '../scoring/types'

const CVD_BG: Record<CvdColour, string> = {
  green: 'bg-risk-green text-white',
  yellow: 'bg-risk-yellow text-gray-900',
  orange: 'bg-risk-orange text-white',
  red: 'bg-risk-red text-white',
  deepred: 'bg-risk-deepred text-white',
}

const LEVEL_BG: Record<CombinedRiskLevel, string> = {
  low: 'bg-risk-green text-white',
  elevated: 'bg-risk-orange text-white',
  high: 'bg-risk-red text-white',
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
