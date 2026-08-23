import { motion, AnimatePresence } from 'motion/react'
import { ArrowLeft, ArrowRight, Heart, Info } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import { triageBp } from '../../scoring/htn'

interface Step4Props {
  knowsBp: boolean | null
  setKnowsBp: (val: boolean) => void
  sbp: string
  setSbp: (val: string) => void
  dbp: string
  setDbp: (val: string) => void
  onNext: () => void
  onBack: () => void
}

export function Step4BloodPressure({
  knowsBp,
  setKnowsBp,
  sbp,
  setSbp,
  dbp,
  setDbp,
  onNext,
  onBack,
}: Step4Props) {
  const { lang } = useI18n()

  const sbpNum = parseFloat(sbp)
  const dbpNum = parseFloat(dbp)

  const isBpEntered = Number.isFinite(sbpNum) && Number.isFinite(dbpNum)
  const isBpValidRange = isBpEntered && sbpNum >= 70 && sbpNum <= 260 && dbpNum >= 40 && dbpNum <= 160

  const isValid = knowsBp === false || (knowsBp === true && isBpValidRange)

  // Live BP category triage indicator
  const bpTriage = isBpValidRange ? triageBp(sbpNum, dbpNum) : null

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black text-white">
          {lang === 'sw' ? 'Kipimo cha Shinikizo la Damu' : 'Blood Pressure Reading'}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          {lang === 'sw'
            ? 'Shinikizo la damu (Systolic / Diastolic) huonyesha afya ya mishipa na moyo.'
            : 'Blood pressure values (Systolic & Diastolic mmHg) provide precision clinical triage.'}
        </p>
      </div>

      {/* Gateway: Do you know your BP reading? */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border-2 border-slate-800 space-y-3">
        <div className="flex items-start gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0 mt-0.5">
            <Heart className="h-4 w-4" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-200 leading-snug">
              {lang === 'sw'
                ? 'Je, unajua kipimo chako cha hivi karibuni cha Blood Pressure (BP)?'
                : 'Do you know your recent blood pressure numbers?'}
            </label>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {lang === 'sw'
                ? 'Kwenye kadi ya kliniki au mashine ya kidijitali ya kupima BP.'
                : 'From a recent clinic card or digital home cuff.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => setKnowsBp(true)}
            className={`min-h-[50px] p-3 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              knowsBp === true
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <span>{lang === 'sw' ? 'Ndiyo, ninayo (Yes)' : 'Yes, I know it'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setKnowsBp(false)
              setSbp('')
              setDbp('')
            }}
            className={`min-h-[50px] p-3 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              knowsBp === false
                ? 'bg-slate-800 border-slate-600 text-slate-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <span>{lang === 'sw' ? 'Sijui / Sina (No)' : "No / Don't know"}</span>
          </button>
        </div>
      </div>

      {/* Conditional BP Numerical Inputs */}
      <AnimatePresence>
        {knowsBp === true && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 p-4 rounded-2xl bg-emerald-950/20 border border-emerald-900/50"
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300">
                  {lang === 'sw' ? 'SBP (Ya Juu)' : 'Systolic (Top number)'}
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 120"
                  value={sbp}
                  onChange={(e) => setSbp(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 border-2 border-slate-700 focus:border-emerald-500 text-white text-base font-semibold focus:outline-none transition"
                />
                <span className="text-[10px] text-slate-500">mmHg (70 - 250)</span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300">
                  {lang === 'sw' ? 'DBP (Ya Chini)' : 'Diastolic (Bottom number)'}
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 80"
                  value={dbp}
                  onChange={(e) => setDbp(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 border-2 border-slate-700 focus:border-emerald-500 text-white text-base font-semibold focus:outline-none transition"
                />
                <span className="text-[10px] text-slate-500">mmHg (40 - 150)</span>
              </div>
            </div>

            {/* Live Triage Badge if valid */}
            {bpTriage && (
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                <div className="text-xs font-bold text-slate-200">
                  {lang === 'sw' ? 'Aina ya Shinikizo:' : 'Blood Pressure Category:'}
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-950 text-emerald-300 border border-emerald-700/60 uppercase">
                  {bpTriage.category.replace('_', ' ')}
                </span>
              </div>
            )}
          </motion.div>
        )}

        {knowsBp === false && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-2.5 text-xs text-slate-300"
          >
            <Info className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-emerald-300">
                {lang === 'sw' ? 'Hakuna tatizo!' : 'No problem!'}
              </span>{' '}
              {lang === 'sw'
                ? 'Tutahesabu hatari yako ya awali bila BP kwa kutumia muundo wa WHO. Unaweza kupima BP bure kwenye zahanati au duka la dawa lililo karibu nawe.'
                : 'We will compute your baseline non-lab CVD risk using validated WHO tables. You can ask your nearest local pharmacy or dispensary for a free BP check.'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
          <span>{lang === 'sw' ? 'Kagua Taarifa (Review)' : 'Next: Review & Score'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
