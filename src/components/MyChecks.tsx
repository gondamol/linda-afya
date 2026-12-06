import { useNavigate } from 'react-router-dom'
import { ChevronRight, Clock, RotateCcw } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { followupStatus } from '../db/longitudinal'
import type { SelfScreen } from '../db/selfScreen'
import type { RiskBand } from '../scoring/perCondition'

// The person's own results: the latest check and earlier ones. Shown on the
// "My profile" page, not on the home page, so the app opens on home instead
// of on the last result.

const BAND_META: Record<
  RiskBand,
  { dot: string; border: string; labelEn: string; labelSw: string; descEn: string; descSw: string }
> = {
  low: {
    border: 'border-l-risk-low',
    dot: 'bg-risk-low',
    labelEn: 'Low risk',
    labelSw: 'Hatari ndogo',
    descEn: 'Your risk is low. Keep up your healthy habits.',
    descSw: 'Hatari yako ni ndogo. Endelea na tabia zako njema.',
  },
  borderline: {
    border: 'border-l-risk-moderate',
    dot: 'bg-risk-moderate',
    labelEn: 'Borderline risk',
    labelSw: 'Hatari ya wastani',
    descEn: 'Your risk is borderline. Small changes now can help keep it down.',
    descSw: 'Hatari yako ni ya wastani. Mabadiliko madogo sasa yanaweza kusaidia kuipunguza.',
  },
  raised: {
    border: 'border-l-risk-high',
    dot: 'bg-risk-high',
    labelEn: 'Raised risk',
    labelSw: 'Hatari imeongezeka',
    descEn: 'Your risk is raised. See a health worker within the next month.',
    descSw: 'Hatari yako imeongezeka. Mwone mhudumu wa afya ndani ya mwezi ujao.',
  },
  high: {
    border: 'border-l-risk-urgent',
    dot: 'bg-risk-urgent',
    labelEn: 'High risk',
    labelSw: 'Hatari kubwa',
    descEn: 'Please visit a health facility this week.',
    descSw: 'Tafadhali tembelea kituo cha afya wiki hii.',
  },
  very_high: {
    border: 'border-l-risk-urgent',
    dot: 'bg-risk-urgent',
    labelEn: 'Very high risk',
    labelSw: 'Hatari kubwa sana',
    descEn: 'Please see a health worker as soon as possible.',
    descSw: 'Tafadhali mwone mhudumu wa afya haraka iwezekanavyo.',
  },
}

function getDaysUntilDue(dueDateStr: string): number {
  const target = new Date(dueDateStr).getTime()
  const now = new Date().getTime()
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24))
}

/** WHO/ISH chart colour, in words (green is under 10% ten-year risk). */
const CVD_WORD: Record<string, { en: string; sw: string; dot: string }> = {
  green: { en: 'Low', sw: 'Ndogo', dot: 'bg-risk-low' },
  yellow: { en: 'Moderate', sw: 'Wastani', dot: 'bg-risk-moderate' },
  orange: { en: 'Raised', sw: 'Juu', dot: 'bg-risk-high' },
  red: { en: 'High', sw: 'Kubwa', dot: 'bg-risk-urgent' },
  deepred: { en: 'Very high', sw: 'Kubwa sana', dot: 'bg-risk-urgent' },
}


const card = 'rounded-2xl border border-line bg-surface shadow-sm'

export function LatestCheckCard({ latestScreen }: { latestScreen: SelfScreen }) {
  const { lang } = useI18n()
  const navigate = useNavigate()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  const due = followupStatus(latestScreen.next_screen_at)
  const daysDue = getDaysUntilDue(latestScreen.next_screen_at)
  const latestBand = BAND_META[latestScreen.worst_band] ?? BAND_META.low
  const nextDate = new Date(latestScreen.next_screen_at).toLocaleDateString(lang === 'sw' ? 'sw-KE' : 'en-KE', { day: 'numeric', month: 'short', year: 'numeric' })
  const heart = CVD_WORD[latestScreen.cvd_colour] ?? CVD_WORD.green
  return (
          <section className={`${card} border-l-4 ${latestBand.border} p-5`} aria-labelledby="status-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold">
                <span className={`h-3 w-3 rounded-full ${latestBand.dot}`} aria-hidden="true" />
                {L(latestBand.labelEn, latestBand.labelSw)}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${due === 'overdue' ? 'text-risk-urgent-ink' : 'text-muted'}`}>
                <Clock className="h-4 w-4" aria-hidden="true" />
                {due === 'overdue'
                  ? L('Next check overdue', 'Kipimo kimechelewa')
                  : daysDue > 60
                    ? L(`Next check ${nextDate}`, `Kipimo kijacho ${nextDate}`)
                    : daysDue > 0
                    ? L(`Next check in ${daysDue} days`, `Kipimo kijacho baada ya siku ${daysDue}`)
                    : L('Next check due today', 'Kipimo kijacho ni leo')}
              </span>
            </div>
            <h2 id="status-title" className="mt-3 text-xl font-extrabold leading-snug tracking-tight">
              {L(latestBand.descEn, latestBand.descSw)}
            </h2>
            <dl className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-canvas p-3">
                <dt className="text-xs text-muted">{L('Diabetes score', 'Alama ya kisukari')}</dt>
                <dd className="mt-0.5 text-base font-bold">
                  {latestScreen.findrisc_score}
                  <span className="ml-1 text-xs font-normal text-muted">FINDRISC</span>
                </dd>
              </div>
              <div className="rounded-xl bg-canvas p-3">
                <dt className="text-xs text-muted">{L('Heart risk', 'Hatari ya moyo')}</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 text-base font-bold">
                  <span className={`h-2.5 w-2.5 rounded-full ${heart?.dot}`} aria-hidden="true" />
                  {heart ? L(heart.en, heart.sw) : '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-canvas p-3">
                <dt className="text-xs text-muted">{L('Blood pressure', 'Shinikizo')}</dt>
                <dd className="mt-0.5 text-base font-bold">{latestScreen.sbp && latestScreen.dbp ? `${latestScreen.sbp}/${latestScreen.dbp}` : <span className="text-sm font-semibold text-muted">{L('Not checked', 'Haijapimwa')}</span>}</dd>
              </div>
            </dl>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => navigate(`/screen/result/${latestScreen.id}`)} className="btn-secondary min-h-tap rounded-xl text-sm">
                {L('Full result', 'Matokeo kamili')}
                <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => navigate('/screen/new')} className="btn-primary min-h-tap rounded-xl text-sm">
                <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {L('Check again', 'Pima tena')}
              </button>
            </div>
          </section>
  )
}

export function CheckHistory({ history }: { history: SelfScreen[] }) {
  const { lang } = useI18n()
  const navigate = useNavigate()
  const L = (en: string, sw: string) => (lang === 'sw' ? sw : en)
  return (
    <>
        {/* Earlier checks */}
        {history && history.length > 0 && (
          <section aria-labelledby="history-title">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 id="history-title" className="text-base font-bold">{L('Earlier checks', 'Vipimo vya awali')}</h2>
              <span className="text-sm text-muted">{history.length}</span>
            </div>
            <ul className={`${card} divide-y divide-line overflow-hidden`}>
              {history.slice(0, 20).map((item) => {
                const b = BAND_META[item.worst_band] || BAND_META.low
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/screen/result/${item.id}`)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-canvas"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className={`h-3 w-3 shrink-0 rounded-full ${b.dot}`} aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">
                            {L(b.labelEn, b.labelSw)} · FINDRISC {item.findrisc_score}
                          </span>
                          <span className="block truncate text-sm text-muted">
                            {item.created_at.slice(0, 10)}
                            {item.sbp && item.dbp ? ` · BP ${item.sbp}/${item.dbp}` : ''}
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
    </>
  )
}
