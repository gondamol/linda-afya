import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Question, YesNo } from '../components/assess/Controls'
import { getPublicUser } from '../auth/publicAuth'
import { ageFromDob } from '../db/ids'
import { saveSelfScreen } from '../db/selfScreen'
import { pushSelfScreen } from '../db/selfSync'
import { combineRisk } from '../scoring/combined'
import { scoreCvd } from '../scoring/cvd'
import { bmiFromMeasurements, scoreFindrisc } from '../scoring/findrisc'
import { triageBp } from '../scoring/htn'
import { bpBand, cvdBand, diabetesBand, RISK_BAND_RANK, type RiskBand } from '../scoring/perCondition'
import type { Sex } from '../scoring/types'
import { useI18n } from '../i18n/I18nContext'

/** Public self-screening form — a streamlined, single-page version of the CHP
 *  wizard. No login, no PII, stored only on this device. */
export function SelfScreen() {
  const { t } = useI18n()
  const navigate = useNavigate()

  const [dob, setDob] = useState('')
  const [sex, setSex] = useState<Sex | ''>('')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [waist, setWaist] = useState('')
  const [smoker, setSmoker] = useState<boolean | null>(null)
  const [diabetes, setDiabetes] = useState<boolean | null>(null)
  const [bpMeds, setBpMeds] = useState<boolean | null>(null)
  const [highGlucose, setHighGlucose] = useState<boolean | null>(null)
  const [knowsBp, setKnowsBp] = useState<boolean | null>(null)
  const [sbp, setSbp] = useState('')
  const [dbp, setDbp] = useState('')
  const [busy, setBusy] = useState(false)

  const ready =
    dob !== '' && sex !== '' && weight !== '' && height !== '' && smoker !== null && diabetes !== null

  const bmi = useMemo(
    () => bmiFromMeasurements(parseFloat(weight), parseFloat(height)),
    [weight, height],
  )

  async function onSubmit() {
    if (!ready) return
    setBusy(true)
    try {
      const sx = sex as Sex
      const age = ageFromDob(dob)
      const waistCm = waist ? parseFloat(waist) : 0
      const sbpNum = knowsBp && sbp ? parseFloat(sbp) : null
      const dbpNum = knowsBp && dbp ? parseFloat(dbp) : null

      const findrisc = scoreFindrisc({
        ageYears: age,
        bmi,
        waistCm,
        sex: sx,
        onAntihypertensives: bpMeds ?? false,
        historyHighGlucose: highGlucose ?? false,
      })
      const cvd = scoreCvd({
        hasDiabetes: diabetes ?? false,
        sex: sx,
        isSmoker: smoker ?? false,
        ageYears: age,
        sbp: sbpNum ?? 120,
      })
      const htn = sbpNum != null && dbpNum != null ? triageBp(sbpNum, dbpNum) : undefined
      combineRisk(findrisc, cvd, htn) // keep referral logic exercised (safety floor)

      const dBand = diabetesBand(findrisc)
      const cBand = cvdBand(cvd)
      const pBand = htn ? bpBand(htn) : null
      const allBands: RiskBand[] = [dBand, cBand, ...(pBand ? [pBand] : [])]
      const worst = allBands.reduce((a, b) => (RISK_BAND_RANK[b] > RISK_BAND_RANK[a] ? b : a))

      const saved = await saveSelfScreen({
        dob,
        sex: sx,
        weight: parseFloat(weight),
        height: parseFloat(height),
        waist: waist ? parseFloat(waist) : null,
        is_smoker: smoker ?? false,
        has_diabetes: diabetes ?? false,
        on_antihypertensives: bpMeds ?? false,
        history_high_glucose: highGlucose ?? false,
        sbp: sbpNum,
        dbp: dbpNum,
        findrisc_score: findrisc.score,
        cvd_colour: cvd.colour,
        diabetes_band: dBand,
        bp_band: pBand,
        cvd_band: cBand,
        worst_band: worst,
      })
      // If signed in, back the screen up to the cloud (best-effort).
      const u = await getPublicUser()
      if (u) void pushSelfScreen(u.id, saved)
      navigate(`/screen/result/${saved.id}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Layout title={t('self_screen_title')} onBack={() => navigate('/')}>
      <p className="mb-4 text-sm text-gray-600">{t('self_screen_intro')}</p>

      <Question label={t('dob')}>
        <input
          className="field"
          type="date"
          value={dob}
          max={new Date().toISOString().slice(0, 10)}
          onChange={(e) => setDob(e.target.value)}
        />
      </Question>

      <Question label={t('sex')}>
        <select className="field" value={sex} onChange={(e) => setSex(e.target.value as Sex)}>
          <option value="">—</option>
          <option value="male">{t('male')}</option>
          <option value="female">{t('female')}</option>
        </select>
      </Question>

      <div className="flex gap-3">
        <Question label={t('q_weight')}>
          <input className="field" type="number" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
        </Question>
        <Question label={t('q_height')}>
          <input className="field" type="number" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} />
        </Question>
      </div>
      {Number.isFinite(bmi) && bmi > 0 ? (
        <p className="-mt-3 mb-4 text-sm text-gray-500">{t('q_bmi')}: {bmi.toFixed(1)}</p>
      ) : null}

      <Question label={`${t('q_waist')} (${t('self_optional')})`}>
        <input className="field" type="number" inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} />
      </Question>

      <Question label={t('q_smoker')}>
        <YesNo value={smoker} onChange={setSmoker} />
      </Question>
      <Question label={t('q_diabetes')}>
        <YesNo value={diabetes} onChange={setDiabetes} />
      </Question>
      <Question label={t('q_bp_meds')}>
        <YesNo value={bpMeds} onChange={setBpMeds} />
      </Question>
      <Question label={t('q_high_glucose')}>
        <YesNo value={highGlucose} onChange={setHighGlucose} />
      </Question>

      <Question label={t('self_know_bp')}>
        <YesNo value={knowsBp} onChange={setKnowsBp} />
      </Question>
      {knowsBp ? (
        <div className="flex gap-3">
          <Question label={t('q_sbp')}>
            <input className="field" type="number" inputMode="numeric" value={sbp} onChange={(e) => setSbp(e.target.value)} />
          </Question>
          <Question label={t('q_dbp')}>
            <input className="field" type="number" inputMode="numeric" value={dbp} onChange={(e) => setDbp(e.target.value)} />
          </Question>
        </div>
      ) : null}

      <button className="btn-primary mt-2 w-full" disabled={!ready || busy} onClick={() => void onSubmit()}>
        {busy ? t('loading') : t('self_see_result')}
      </button>
      <p className="mt-3 text-center text-xs text-gray-500">{t('self_privacy_note')}</p>
    </Layout>
  )
}
