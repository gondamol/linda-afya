import {
  actionMode,
  perConditionRisks,
  type ActionMode,
  type ConditionKey,
  type RiskBand,
} from '../scoring/perCondition'
import type { CvdResult, FindriscResult } from '../scoring/types'
import type { HtnResult } from '../scoring/htn'
import { useI18n } from '../i18n/I18nContext'
import type { StringKey } from '../i18n/strings'
import { Ico } from './Ico'

const COND_LABEL: Record<ConditionKey, StringKey> = {
  diabetes: 'cond_diabetes',
  bp: 'cond_bp',
  cvd: 'cond_cvd',
}
const BAND_LABEL: Record<RiskBand, StringKey> = {
  low: 'band_low',
  borderline: 'band_borderline',
  raised: 'band_raised',
  high: 'band_high',
  very_high: 'band_very_high',
}
// Shared 5-band colour scale: green → yellow → orange → red → deep-red.
const BAND_PILL: Record<RiskBand, string> = {
  low: 'bg-risk-low text-risk-on-low',
  borderline: 'bg-risk-moderate text-risk-on-moderate',
  raised: 'bg-risk-high text-risk-on-high',
  high: 'bg-risk-urgent text-risk-on-urgent',
  very_high: 'bg-risk-urgent text-risk-on-urgent',
}
const BAND_BAR: Record<RiskBand, string> = {
  low: 'bg-risk-low',
  borderline: 'bg-risk-moderate',
  raised: 'bg-risk-high',
  high: 'bg-risk-urgent',
  very_high: 'bg-risk-urgent',
}
const MODE_LABEL: Record<ActionMode, StringKey> = {
  maintain: 'mode_maintain',
  improve: 'mode_improve',
  seek_care: 'mode_seek_care',
}

const BAND_FILL: Record<RiskBand, number> = {
  low: 1,
  borderline: 2,
  raised: 3,
  high: 4,
  very_high: 5,
}

/**
 * Per-condition risk cards on the shared 5-band scale. Each condition shows its
 * own colour-coded band, a plain-language explanation, and the single most
 * relevant action (maintain / improve / seek care). Reused by the CHP result
 * screen and the public self-screening results.
 */
export function RiskLenses({
  findrisc,
  cvd,
  htn,
}: {
  findrisc: FindriscResult
  cvd: CvdResult
  htn?: HtnResult
}) {
  const { t } = useI18n()
  const risks = perConditionRisks(findrisc, cvd, htn)

  return (
    <section className="mt-5">
      <h3 className="font-bold"><Ico e="🎯" /> {t('risk_lenses_title')}</h3>
      <p className="mb-3 text-sm text-muted">{t('risk_lenses_subtitle')}</p>
      <ul className="space-y-3">
        {risks.map(({ condition, band }) => {
          const mode = actionMode(band)
          const explainKey = `rl_${condition}_${band}_explain` as StringKey
          const doKey = `rl_${condition}_${band}_do` as StringKey
          return (
            <li key={condition} className="card">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{t(COND_LABEL[condition])}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${BAND_PILL[band]}`}>
                  {t(BAND_LABEL[band])}
                </span>
              </div>

              {/* 5-segment scale showing where this condition sits. */}
              <div className="mt-2 flex gap-1" aria-hidden>
                {(['low', 'borderline', 'raised', 'high', 'very_high'] as RiskBand[]).map((b) => (
                  <span
                    key={b}
                    className={`h-1.5 flex-1 rounded-full ${
                      BAND_FILL[b] <= BAND_FILL[band] ? BAND_BAR[band] : 'bg-raised'
                    }`}
                  />
                ))}
              </div>

              <p className="mt-2 text-sm text-ink">{t(explainKey)}</p>
              <div className="mt-2 flex items-start gap-2">
                <span
                  className={`mt-0.5 rounded px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide ${BAND_PILL[band]}`}
                >
                  {t(MODE_LABEL[mode])}
                </span>
                <p className="flex-1 text-sm font-medium text-ink">{t(doKey)}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
