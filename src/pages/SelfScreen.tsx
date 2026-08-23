import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { AndroidShell } from '../components/AndroidShell'
import { StepProgress } from '../components/selfScreen/StepProgress'
import { Step1Demographics } from '../components/selfScreen/Step1Demographics'
import { Step2WaistSmoking } from '../components/selfScreen/Step2WaistSmoking'
import { Step3MedicalHistory } from '../components/selfScreen/Step3MedicalHistory'
import { Step4BloodPressure } from '../components/selfScreen/Step4BloodPressure'
import { Step5Review } from '../components/selfScreen/Step5Review'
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

const STEP_LABELS = [
  { en: 'Demographics', sw: 'Taarifa za Msingi' },
  { en: 'Waist & Smoking', sw: 'Kiuno na Sigara' },
  { en: 'Medical History', sw: 'Historia ya Afya' },
  { en: 'Blood Pressure', sw: 'Shinikizo la Damu' },
  { en: 'Review & Submit', sw: 'Kagua na Pima' },
]

/** Multi-step Self-Screening Wizard with clinical skip logic and animated transitions */
export function SelfScreen() {
  const { lang } = useI18n()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [dob, setDob] = useState('')
  const [sex, setSex] = useState<Sex | ''>('')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [waist, setWaist] = useState('')
  const [smoker, setSmoker] = useState<boolean | null>(null)
  
  // Step 3 Medical history with skip logic
  const [hasDiabetes, setHasDiabetes] = useState<boolean | null>(null)
  const [onDiabetesMeds, setOnDiabetesMeds] = useState<boolean | null>(null)
  const [historyHighGlucose, setHistoryHighGlucose] = useState<boolean | null>(null)
  const [bpMeds, setBpMeds] = useState<boolean | null>(null)

  // Step 4 Blood pressure
  const [knowsBp, setKnowsBp] = useState<boolean | null>(null)
  const [sbp, setSbp] = useState('')
  const [dbp, setDbp] = useState('')
  
  const [busy, setBusy] = useState(false)

  const bmi = useMemo(
    () => bmiFromMeasurements(parseFloat(weight), parseFloat(height)),
    [weight, height],
  )

  const handleNextStep = () => {
    setStep((prev) => Math.min(5, prev + 1))
  }

  const handlePrevStep = () => {
    setStep((prev) => Math.max(1, prev - 1))
  }

  const handleJumpToStep = (targetStep: number) => {
    setStep(targetStep)
  }

  async function onSubmit() {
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
        historyHighGlucose: historyHighGlucose ?? false,
      })
      const cvd = scoreCvd({
        hasDiabetes: hasDiabetes ?? false,
        sex: sx,
        isSmoker: smoker ?? false,
        ageYears: age,
        sbp: sbpNum ?? 120,
      })
      const htn = sbpNum != null && dbpNum != null ? triageBp(sbpNum, dbpNum) : undefined
      combineRisk(findrisc, cvd, htn)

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
        has_diabetes: hasDiabetes ?? false,
        on_antihypertensives: bpMeds ?? false,
        history_high_glucose: historyHighGlucose ?? false,
        sbp: sbpNum,
        dbp: dbpNum,
        findrisc_score: findrisc.score,
        cvd_colour: cvd.colour,
        diabetes_band: dBand,
        bp_band: pBand,
        cvd_band: cBand,
        worst_band: worst,
      })

      // If signed in, back up the screen to the cloud
      const u = await getPublicUser()
      if (u) void pushSelfScreen(u.id, saved)

      navigate(`/screen/result/${saved.id}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AndroidShell
      title={lang === 'sw' ? 'Kipimo cha Afya cha Haraka' : 'Cardiometabolic Risk Check'}
      subtitle={lang === 'sw' ? 'Dakika 3 • 100% Bila Bando' : '3 Minutes • 100% Offline'}
      onBack={() => (step > 1 ? handlePrevStep() : navigate('/'))}
      showBottomNav={false}
    >
      <div className="p-4 space-y-4 max-w-md mx-auto">
        {/* Step Progress Track and Indicator */}
        <StepProgress
          currentStep={step}
          totalSteps={5}
          stepLabels={STEP_LABELS}
          onStepClick={handleJumpToStep}
        />

        {/* Wizard Step Content with Smooth Animation */}
        <div className="bg-slate-900/40 rounded-3xl p-4 border border-slate-800/80 shadow-xl backdrop-blur-sm min-h-[420px] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {step === 1 && (
                <Step1Demographics
                  dob={dob}
                  setDob={setDob}
                  sex={sex}
                  setSex={setSex}
                  weight={weight}
                  setWeight={setWeight}
                  height={height}
                  setHeight={setHeight}
                  onNext={handleNextStep}
                />
              )}

              {step === 2 && (
                <Step2WaistSmoking
                  waist={waist}
                  setWaist={setWaist}
                  smoker={smoker}
                  setSmoker={setSmoker}
                  onNext={handleNextStep}
                  onBack={handlePrevStep}
                />
              )}

              {step === 3 && (
                <Step3MedicalHistory
                  hasDiabetes={hasDiabetes}
                  setHasDiabetes={setHasDiabetes}
                  onDiabetesMeds={onDiabetesMeds}
                  setOnDiabetesMeds={setOnDiabetesMeds}
                  historyHighGlucose={historyHighGlucose}
                  setHistoryHighGlucose={setHistoryHighGlucose}
                  onBpMeds={bpMeds}
                  setOnBpMeds={setBpMeds}
                  onNext={handleNextStep}
                  onBack={handlePrevStep}
                />
              )}

              {step === 4 && (
                <Step4BloodPressure
                  knowsBp={knowsBp}
                  setKnowsBp={setKnowsBp}
                  sbp={sbp}
                  setSbp={setSbp}
                  dbp={dbp}
                  setDbp={setDbp}
                  onNext={handleNextStep}
                  onBack={handlePrevStep}
                />
              )}

              {step === 5 && (
                <Step5Review
                  dob={dob}
                  sex={sex}
                  weight={weight}
                  height={height}
                  bmi={bmi}
                  waist={waist}
                  smoker={smoker}
                  hasDiabetes={hasDiabetes}
                  onDiabetesMeds={onDiabetesMeds}
                  historyHighGlucose={historyHighGlucose}
                  onBpMeds={bpMeds}
                  knowsBp={knowsBp}
                  sbp={sbp}
                  dbp={dbp}
                  busy={busy}
                  onJumpToStep={handleJumpToStep}
                  onSubmit={onSubmit}
                  onBack={handlePrevStep}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </AndroidShell>
  )
}
