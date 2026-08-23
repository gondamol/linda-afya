import { ArrowLeft, ArrowRight, Cigarette, HelpCircle, Ruler } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'

interface Step2Props {
  waist: string
  setWaist: (val: string) => void
  smoker: boolean | null
  setSmoker: (val: boolean) => void
  onNext: () => void
  onBack: () => void
}

export function Step2WaistSmoking({
  waist,
  setWaist,
  smoker,
  setSmoker,
  onNext,
  onBack,
}: Step2Props) {
  const { lang } = useI18n()

  const isValid = smoker !== null

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black text-white">
          {lang === 'sw' ? 'Mzunguko wa Kiuno na Uvutaji Sigara' : 'Waist & Smoking Status'}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          {lang === 'sw'
            ? 'Mafuta ya kiuno (visceral fat) na tumbaku ni viashiria vikubwa vya magonjwa ya moyo na kiharusi.'
            : 'Abdominal visceral fat and smoking strongly influence cardiovascular & diabetes risk.'}
        </p>
      </div>

      {/* Waist Circumference - Optional with Skip */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Ruler className="h-3.5 w-3.5 text-emerald-400" />
            <span>{lang === 'sw' ? 'Mzunguko wa Kiuno (cm)' : 'Waist Circumference (cm)'}</span>
          </label>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-medium">
            {lang === 'sw' ? 'Sio lazima (Optional)' : 'Optional'}
          </span>
        </div>

        <div className="flex gap-2">
          <input
            type="number"
            inputMode="decimal"
            placeholder={lang === 'sw' ? 'mfano: 85 cm' : 'e.g. 85 cm'}
            value={waist}
            onChange={(e) => setWaist(e.target.value)}
            className="flex-1 min-h-[48px] px-4 rounded-xl bg-slate-900 border-2 border-slate-700/80 focus:border-emerald-500 text-white text-base font-semibold focus:outline-none transition"
          />
          <button
            type="button"
            onClick={() => setWaist('')}
            className={`min-h-[48px] px-3.5 rounded-xl border text-xs font-semibold active:scale-95 transition ${
              waist === ''
                ? 'bg-slate-800 border-emerald-500/50 text-emerald-300'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            {lang === 'sw' ? 'Sijui' : "Don't know"}
          </button>
        </div>

        <p className="text-[11px] text-slate-400 flex items-center gap-1">
          <HelpCircle className="h-3 w-3 text-slate-500 shrink-0" />
          <span>
            {lang === 'sw'
              ? 'Pima usawa wa kitovu ukiwa umesimama wima na kutoa pumzi.'
              : 'Measure around your belly button while standing relaxed and exhaling.'}
          </span>
        </p>
      </div>

      {/* Smoking Status - Large Cards */}
      <div className="space-y-2 pt-1">
        <label className="block text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Cigarette className="h-3.5 w-3.5 text-rose-400" />
            {lang === 'sw' ? 'Je, unavuta sigara au kutumia tumbaku kwa sasa?' : 'Do you currently smoke cigarettes or use tobacco?'}
          </span>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSmoker(true)}
            className={`min-h-[52px] p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              smoker === true
                ? 'bg-rose-950/80 border-rose-500 text-rose-300 shadow-md shadow-rose-950'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <span>🚬 {lang === 'sw' ? 'Ndiyo (Yes)' : 'Yes'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSmoker(false)}
            className={`min-h-[52px] p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              smoker === false
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <span>🌿 {lang === 'sw' ? 'Hapana (No)' : 'No'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="pt-4 flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[50px] px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-sm border border-slate-700 flex items-center justify-center gap-1.5 active:scale-95 transition flex-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{lang === 'sw' ? 'Rudi Nyuma' : 'Back'}</span>
        </button>

        <button
          type="button"
          disabled={!isValid}
          onClick={onNext}
          className="min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 active:scale-[0.98] transition flex-[2] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>{lang === 'sw' ? 'Endelea kwa Historia ya Afya' : 'Next: Medical History'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
