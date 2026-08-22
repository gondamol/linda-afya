import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Layout } from '../components/Layout'
import { RiskLenses } from '../components/RiskLenses'
import { guidanceEngine } from '../ai/guidance'
import { ageFromDob } from '../db/ids'
import { followupStatus } from '../db/longitudinal'
import { getSelfScreen } from '../db/selfScreen'
import { getTopic } from '../learn/content'
import { RISK_BAND_RANK } from '../scoring/perCondition'
import { notificationPermission, requestNotifications, showNotification } from '../lib/notify'
import { pushAvailable, subscribeToPush } from '../lib/push'
import { getPublicUser } from '../auth/publicAuth'
import { scoreCvd } from '../scoring/cvd'
import { bmiFromMeasurements, scoreFindrisc } from '../scoring/findrisc'
import { triageBp } from '../scoring/htn'
import { combineRisk } from '../scoring/combined'
import type { RiskBand } from '../scoring/perCondition'
import { useI18n } from '../i18n/I18nContext'
import type { StringKey } from '../i18n/strings'

/** Pick the most relevant education topics for this person's risk profile.
 *  Everyone gets prevent/reverse + know-your-numbers; condition-specific topics
 *  are added when that condition is raised or worse. */
function relevantTopics(
  diabetes: RiskBand,
  bp: RiskBand | null,
  cvd: RiskBand,
): string[] {
  const ids = ['prevent', 'numbers']
  const raised = (b: RiskBand | null) => b != null && RISK_BAND_RANK[b] >= RISK_BAND_RANK.raised
  if (raised(diabetes)) ids.unshift('findrisc')
  if (raised(cvd) || raised(bp)) ids.unshift('cvd-chart')
  return [...new Set(ids)].slice(0, 4)
}

const HEADLINE: Record<RiskBand, { key: StringKey; cls: string }> = {
  low: { key: 'self_head_low', cls: 'bg-risk-green text-white' },
  borderline: { key: 'self_head_borderline', cls: 'bg-risk-yellow text-gray-900' },
  raised: { key: 'self_head_raised', cls: 'bg-risk-orange text-white' },
  high: { key: 'self_head_high', cls: 'bg-risk-red text-white' },
  very_high: { key: 'self_head_very_high', cls: 'bg-risk-deepred text-white' },
}

export function SelfResult() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const [reminderOn, setReminderOn] = useState(notificationPermission() === 'granted')

  const rec = useLiveQuery(() => getSelfScreen(id), [id])

  if (rec === undefined) return <Layout title={t('loading')}>{t('loading')}</Layout>
  if (rec === null || !rec) {
    return (
      <Layout title={t('self_result_title')} onBack={() => navigate('/')}>
        —
      </Layout>
    )
  }

  const age = ageFromDob(rec.dob)
  const bmi = bmiFromMeasurements(rec.weight, rec.height)
  const findrisc = scoreFindrisc({
    ageYears: age,
    bmi,
    waistCm: rec.waist ?? 0,
    sex: rec.sex,
    onAntihypertensives: rec.on_antihypertensives,
    historyHighGlucose: rec.history_high_glucose,
  })
  const cvd = scoreCvd({
    hasDiabetes: rec.has_diabetes,
    sex: rec.sex,
    isSmoker: rec.is_smoker,
    ageYears: age,
    sbp: rec.sbp ?? 120,
  })
  const htn = rec.sbp != null && rec.dbp != null ? triageBp(rec.sbp, rec.dbp) : undefined
  const combined = combineRisk(findrisc, cvd, htn)

  const guidance = guidanceEngine
    .advise({
      sex: rec.sex,
      ageYears: age,
      bmi,
      waistCm: rec.waist ?? 0,
      isSmoker: rec.is_smoker,
      hasDiabetes: rec.has_diabetes,
      onAntihypertensives: rec.on_antihypertensives,
      findriscRefer: findrisc.referForGlucoseTest,
      cvdColour: cvd.colour,
      htnCategory: htn?.category,
      isCrisis: htn?.isCrisis ?? false,
      combinedLevel: combined.level,
      riskFactors: {},
    })
    .slice(0, 5)

  const head = HEADLINE[rec.worst_band]
  const dueDate = rec.next_screen_at.slice(0, 10)
  const overdue = followupStatus(rec.next_screen_at) === 'overdue'

  async function enableReminder() {
    const perm = await requestNotifications()
    if (perm === 'granted') {
      setReminderOn(true)
      showNotification(t('self_reminder_set_title'), t('self_reminder_set_body', { date: dueDate }))
      // If signed in and push is available, also subscribe this device so the
      // reminder fires even when the app is closed.
      if (pushAvailable()) {
        const u = await getPublicUser()
        if (u) void subscribeToPush(u.id)
      }
    }
  }

  return (
    <Layout title={t('self_result_title')} onBack={() => navigate('/screen')}>
      <div className={`rounded-2xl p-5 text-center shadow ${head.cls}`}>
        <div className="text-xl font-extrabold">{t(head.key)}</div>
        <div className="mt-1 text-sm opacity-90">
          {t('self_result_for', { age: String(age) })}
        </div>
      </div>

      <RiskLenses findrisc={findrisc} cvd={cvd} htn={htn} />

      <section className="mt-5">
        <h3 className="font-bold">✅ {t('self_actions_title')}</h3>
        <p className="mb-2 text-sm text-gray-500">{t('self_actions_subtitle')}</p>
        <ul className="space-y-2">
          {guidance.map((g) => (
            <li key={g.id} className="flex gap-2.5 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
              <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-brand" aria-hidden="true" />
              <div>
                <p className="font-semibold">{t(g.titleKey)}</p>
                <p className="text-sm text-gray-700">{t(g.messageKey)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-5">
        <h3 className="font-bold">📚 {t('self_learn_title')}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {relevantTopics(rec.diabetes_band, rec.bp_band, rec.cvd_band).map((id) => {
            const topic = getTopic(id)
            if (!topic) return null
            return (
              <Link
                key={id}
                to={`/library/${id}`}
                className="rounded-full border border-brand/30 bg-brand/5 px-3 py-1.5 text-sm font-semibold text-brand active:bg-brand/10"
              >
                {topic.icon} {topic.title[lang]}
              </Link>
            )
          })}
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <button className="btn-primary w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-700 to-brand" onClick={() => navigate('/doctor')}>
            🤖 {lang === 'sw' ? 'Zungumza na Dr. PimaVital AI' : 'Consult Dr. PimaVital AI on this Result'}
          </button>
          <button className="btn-secondary w-full flex items-center justify-center gap-2" onClick={() => navigate('/food')}>
            🍲 {lang === 'sw' ? 'Changanua Vyakula Vyako vya Kila Siku' : 'Analyze Your Meals & Diet'}
          </button>
          <button className="btn-secondary w-full flex items-center justify-center gap-2" onClick={() => navigate('/plan')}>
            📋 {lang === 'sw' ? 'Mpango wa Siku 30 wa Kurudisha Nyuma Hatari' : 'Start 30-Day Reversal Plan'}
          </button>
        </div>
      </section>

      <section className="card mt-5">
        <h3 className="font-bold">🔔 {t('self_recheck_title')}</h3>
        <p className="mt-1 text-sm text-gray-700">
          {overdue ? t('self_recheck_overdue') : t('self_recheck_on', { date: dueDate })}
        </p>
        {reminderOn ? (
          <p className="mt-2 text-sm font-semibold text-brand">✓ {t('self_reminder_on')}</p>
        ) : (
          <button className="btn-secondary mt-3 w-full" onClick={() => void enableReminder()}>
            {t('self_reminder_enable')}
          </button>
        )}
      </section>

      <p className="mt-4 text-center text-xs text-gray-500">{t('self_disclaimer')}</p>

      <button className="btn-primary mt-4 w-full" onClick={() => navigate('/screen/new')}>
        {t('self_screen_again')}
      </button>
      <button className="btn-secondary mt-3 w-full" onClick={() => navigate('/screen')}>
        {t('self_view_history')}
      </button>
    </Layout>
  )
}
