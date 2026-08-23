import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Activity, ArrowLeft, ArrowRight, HeartPulse, Pill } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'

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
        <h2 className="text-lg font-black text-white">
          {lang === 'sw' ? 'Historia ya Matibabu' : 'Medical & Medication History'}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          {lang === 'sw'
            ? 'Maswali haya ya kimatibabu yanalenga kujua historia ya kisukari na dawa za shinikizo.'
            : 'Clinical screening questions tailored to identify diagnosed conditions and current prescriptions.'}
        </p>
      </div>

      {/* Gateway Question: Diabetes / High Glucose History */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border-2 border-slate-800 space-y-3">
        <div className="flex items-start gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-200 leading-snug">
              {lang === 'sw'
                ? 'Je, umewahi kuambiwa na daktari au muuguzi kuwa una kisukari au sukari nyingi kwenye damu?'
                : 'Have you ever been told by a doctor or nurse that you have diabetes or high blood sugar?'}
            </label>
            <p className="text-[11px] text-slate-400 mt-0.5">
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
                ? 'bg-amber-950/80 border-amber-500 text-amber-300 shadow-md shadow-amber-950'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <span>{lang === 'sw' ? 'Ndiyo (Yes)' : 'Yes'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleGatewayChange(false)}
            className={`min-h-[50px] p-3 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              everDiagnosedGlucose === false
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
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
            className="space-y-4 p-4 rounded-2xl bg-amber-950/20 border border-amber-900/50"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Pill className="h-4 w-4" />
              <span>{lang === 'sw' ? 'Maelezo ya Ziada ya Kisukari:' : 'Diabetes Details:'}</span>
            </div>

            {/* Question: Currently on diabetes meds? */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-200">
                {lang === 'sw'
                  ? 'Je, unatumia dawa za kisukari kwa sasa (k.m. Metformin, Insulin, Glibenclamide)?'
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
                      ? 'bg-amber-900/60 border-amber-400 text-amber-200'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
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
                      ? 'bg-slate-800 border-slate-600 text-slate-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {lang === 'sw' ? 'Hapana, situmii dawa' : 'No medication'}
                </button>
              </div>
            </div>

            {/* Question: High glucose history confirmed */}
            <div className="space-y-2 pt-1 border-t border-amber-900/40">
              <label className="block text-xs font-bold text-slate-200">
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
                      ? 'bg-amber-900/60 border-amber-400 text-amber-200'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
                >
                  {lang === 'sw' ? 'Ndiyo, imewahi tokea' : 'Yes, documented'}
                </button>

                <button
                  type="button"
                  onClick={() => setHistoryHighGlucose(false)}
                  className={`min-h-[46px] p-2.5 rounded-xl border-2 text-xs font-bold active:scale-95 transition ${
                    historyHighGlucose === false
                      ? 'bg-slate-800 border-slate-600 text-slate-200'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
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
      <div className="p-4 rounded-2xl bg-slate-900/90 border-2 border-slate-800 space-y-3">
        <div className="flex items-start gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 mt-0.5">
            <HeartPulse className="h-4 w-4" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-200 leading-snug">
              {lang === 'sw'
                ? 'Je, unatumia dawa za shinikizo la damu (Blood Pressure)?'
                : 'Are you currently taking medication for high blood pressure?'}
            </label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {lang === 'sw'
                ? 'Mfano: Amlodipine, Losartan, Enalapril, au Hydrochlorothiazide.'
                : 'Examples: Amlodipine, Losartan, Nifedipine, Enalapril, or HCTZ.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setOnBpMeds(true)}
            className={`min-h-[48px] p-2 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition ${
              onBpMeds === true
                ? 'bg-teal-950/80 border-teal-500 text-teal-300 shadow-md shadow-teal-950'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <span>💊 {lang === 'sw' ? 'Ndiyo' : 'Yes'}</span>
          </button>

          <button
            type="button"
            onClick={() => setOnBpMeds(false)}
            className={`min-h-[48px] p-2 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition ${
              onBpMeds === false
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <span>🌿 {lang === 'sw' ? 'Hapana' : 'No'}</span>
          </button>

          <button
            type="button"
            onClick={() => setOnBpMeds(false)}
            className="min-h-[48px] p-2 rounded-xl border-2 border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200 text-xs font-semibold flex items-center justify-center active:scale-95 transition"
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
          className="min-h-[50px] px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-sm border border-slate-700 flex items-center justify-center gap-1.5 active:scale-95 transition flex-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{lang === 'sw' ? 'Rudi' : 'Back'}</span>
        </button>

        <button
          type="button"
          disabled={!isValid}
          onClick={onNext}
          className="min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 active:scale-[0.98] transition flex-[2] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>{lang === 'sw' ? 'Endelea kwa BP' : 'Next: Blood Pressure'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
