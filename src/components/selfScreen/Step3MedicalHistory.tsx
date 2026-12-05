import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Activity, ArrowLeft, ArrowRight, HeartPulse, Pill } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import { Ico } from '../Ico'

interface Step3Props {
  hasDiabetes: boolean | null
  setHasDiabetes: (val: boolean) => void
  onDiabetesMeds: boolean | null
  setOnDiabetesMeds: (val: boolean) => void
  historyHighGlucose: boolean | null
  setHistoryHighGlucose: (val: boolean) => void
  onBpMeds: boolean | null
  setOnBpMeds: (val: boolean) => void
  onNext: () => void
  onBack: () => void
}

export function Step3MedicalHistory({
  hasDiabetes,
  setHasDiabetes,
  onDiabetesMeds,
  setOnDiabetesMeds,
  historyHighGlucose,
  setHistoryHighGlucose,
  onBpMeds,
  setOnBpMeds,
  onNext,
  onBack,
}: Step3Props) {
  const { lang } = useI18n()

  // Gateway question state: Has doctor ever diagnosed high sugar / diabetes?
  const [everDiagnosedGlucose, setEverDiagnosedGlucose] = useState<boolean | null>(() => {
    if (hasDiabetes === true || historyHighGlucose === true) return true
    if (hasDiabetes === false && historyHighGlucose === false) return false
    return null
  })

  const handleGatewayChange = (diagnosed: boolean) => {
    setEverDiagnosedGlucose(diagnosed)
    if (diagnosed) {
      setHasDiabetes(true)
      setHistoryHighGlucose(true)
    } else {
      // Clinical Skip Logic: Automatically set both to false
      setHasDiabetes(false)
      setOnDiabetesMeds(false)
      setHistoryHighGlucose(false)
    }
  }

  const isValid = everDiagnosedGlucose !== null && onBpMeds !== null

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black text-ink">
          {lang === 'sw' ? 'Historia ya Matibabu' : 'Medical & Medication History'}
        </h2>
        <p className="text-xs text-muted mt-0.5">
          {lang === 'sw'
            ? 'Maswali haya ya kimatibabu yanalenga kujua historia ya kisukari na dawa za shinikizo.'
            : 'Clinical screening questions tailored to identify diagnosed conditions and current prescriptions.'}
        </p>
      </div>

      {/* Gateway Question: Diabetes / High Glucose History */}
      <div className="p-4 rounded-2xl bg-surface/90 border-2 border-line space-y-3">
        <div className="flex items-start gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-accent-soft border border-accent/50 flex items-center justify-center text-warn-ink shrink-0 mt-0.5">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <label className="block text-xs font-bold text-ink leading-snug">
              {lang === 'sw'
                ? 'Je, umewahi kuambiwa na daktari au muuguzi kuwa una kisukari au sukari nyingi kwenye damu?'
                : 'Have you ever been told by a doctor or nurse that you have diabetes or high blood sugar?'}
            </label>
            <p className="text-xs text-muted mt-0.5">
              {lang === 'sw'
                ? 'Hata kama ilikuwa wakati wa ujauzito au uchunguzi wa kawaida.'
                : 'Including during pregnancy (gestational) or routine clinic checkups.'}
            </p>
          </div>
        </div>

        {/* Large Yes / No Cards */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => handleGatewayChange(true)}
            className={`min-h-[50px] p-3 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              everDiagnosedGlucose === true
                ? 'bg-accent-soft border-accent/50 text-warn-ink shadow-md shadow-black/10'
                : 'bg-canvas border-line text-ink hover:border-line'
            }`}
          >
            <span>{lang === 'sw' ? 'Ndiyo (Yes)' : 'Yes'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleGatewayChange(false)}
            className={`min-h-[50px] p-3 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              everDiagnosedGlucose === false
                ? 'bg-primary-soft border-primary-ink text-primary-ink shadow-md shadow-black/10'
                : 'bg-canvas border-line text-ink hover:border-line'
            }`}
          >
            <span>{lang === 'sw' ? 'Hapana (No)' : 'No'}</span>
          </button>
        </div>
      </div>

      {/* Conditional Follow-up Questions (Only if Gateway was YES) */}
      <AnimatePresence>
        {everDiagnosedGlucose === true && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 p-4 rounded-2xl bg-accent-soft border border-accent/50"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-warn-ink">
              <Pill className="h-4 w-4" />
              <span>{lang === 'sw' ? 'Maelezo ya Ziada ya Kisukari:' : 'Diabetes Details:'}</span>
            </div>

            {/* Question: Currently on diabetes meds? */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-ink">
                {lang === 'sw'
                  ? 'Je, unatumia dawa au sindano za insulini kwa ajili ya kisukari kwa sasa?'
                  : 'Are you currently taking medication or insulin for diabetes?'}
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setOnDiabetesMeds(true)
                    setHasDiabetes(true)
                  }}
                  className={`min-h-[46px] p-2.5 rounded-xl border-2 text-xs font-bold active:scale-95 transition ${
                    onDiabetesMeds === true
                      ? 'bg-accent-soft border-accent/50 text-warn-ink'
                      : 'bg-surface border-line text-ink'
                  }`}
                >
                  {lang === 'sw' ? 'Ndiyo, natumia dawa' : 'Yes, taking meds'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOnDiabetesMeds(false)
                    setHasDiabetes(true)
                  }}
                  className={`min-h-[46px] p-2.5 rounded-xl border-2 text-xs font-bold active:scale-95 transition ${
                    onDiabetesMeds === false
                      ? 'bg-raised border-control text-ink'
                      : 'bg-surface border-line text-muted'
                  }`}
                >
                  {lang === 'sw' ? 'Hapana, situmii dawa' : 'No medication'}
                </button>
              </div>
            </div>

            {/* Question: High glucose history confirmed */}
            <div className="space-y-2 pt-1 border-t border-accent/50">
              <label className="block text-xs font-bold text-ink">
                {lang === 'sw'
                  ? 'Historia ya kupatikana na sukari ya juu hapo awali:'
                  : 'Past history of elevated glucose / prediabetes:'}
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setHistoryHighGlucose(true)}
                  className={`min-h-[46px] p-2.5 rounded-xl border-2 text-xs font-bold active:scale-95 transition ${
                    historyHighGlucose === true
                      ? 'bg-accent-soft border-accent/50 text-warn-ink'
                      : 'bg-surface border-line text-ink'
                  }`}
                >
                  {lang === 'sw' ? 'Ndiyo, imewahi tokea' : 'Yes, documented'}
                </button>

                <button
                  type="button"
                  onClick={() => setHistoryHighGlucose(false)}
                  className={`min-h-[46px] p-2.5 rounded-xl border-2 text-xs font-bold active:scale-95 transition ${
                    historyHighGlucose === false
                      ? 'bg-raised border-control text-ink'
                      : 'bg-surface border-line text-muted'
                  }`}
                >
                  {lang === 'sw' ? 'Hapana' : 'No'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blood Pressure Medication Question */}
      <div className="p-4 rounded-2xl bg-surface/90 border-2 border-line space-y-3">
        <div className="flex items-start gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-primary-soft border border-primary-ink/30 flex items-center justify-center text-primary-ink shrink-0 mt-0.5">
            <HeartPulse className="h-4 w-4" />
          </div>
          <div>
            <label className="block text-xs font-bold text-ink leading-snug">
              {lang === 'sw'
                ? 'Je, unatumia dawa za shinikizo la damu (Blood Pressure)?'
                : 'Are you currently taking medication for high blood pressure?'}
            </label>
            <p className="text-xs text-muted mt-0.5">
              {lang === 'sw'
                ? 'Kwa mfano, dawa ya kila siku uliyopewa na mhudumu wa afya kwa ajili ya shinikizo la damu.'
                : 'For example, a daily medicine a health worker gave you for blood pressure.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setOnBpMeds(true)}
            className={`min-h-[48px] p-2 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition ${
              onBpMeds === true
                ? 'bg-primary-soft border-primary-ink text-primary-ink shadow-md shadow-black/10'
                : 'bg-canvas border-line text-ink hover:border-line'
            }`}
          >
            <span><Ico e="💊" /> {lang === 'sw' ? 'Ndiyo' : 'Yes'}</span>
          </button>

          <button
            type="button"
            onClick={() => setOnBpMeds(false)}
            className={`min-h-[48px] p-2 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition ${
              onBpMeds === false
                ? 'bg-primary-soft border-primary-ink text-primary-ink shadow-md shadow-black/10'
                : 'bg-canvas border-line text-ink hover:border-line'
            }`}
          >
            <span><Ico e="🌿" /> {lang === 'sw' ? 'Hapana' : 'No'}</span>
          </button>

          <button
            type="button"
            onClick={() => setOnBpMeds(false)}
            className="min-h-[48px] p-2 rounded-xl border-2 border-line bg-canvas text-muted hover:text-ink text-xs font-semibold flex items-center justify-center active:scale-95 transition"
          >
            <span>{lang === 'sw' ? 'Sijui' : "Don't know"}</span>
          </button>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="pt-2 flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[50px] px-4 rounded-2xl bg-surface hover:bg-raised text-ink font-bold text-sm border border-line flex items-center justify-center gap-1.5 active:scale-95 transition flex-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{lang === 'sw' ? 'Rudi' : 'Back'}</span>
        </button>

        <button
          type="button"
          disabled={!isValid}
          onClick={onNext}
          className="min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-primary to-primary-hover hover:from-primary hover:to-primary-hover text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-black/10 active:scale-[0.98] transition flex-[2] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>{lang === 'sw' ? 'Endelea kwa BP' : 'Next: Blood Pressure'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
