import { ArrowLeft, ArrowRight, Cigarette, HelpCircle, Ruler } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import { Ico } from '../Ico'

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
        <h2 className="text-lg font-black text-ink">
          {lang === 'sw' ? 'Mzunguko wa Kiuno na Uvutaji Sigara' : 'Waist & Smoking Status'}
        </h2>
        <p className="text-xs text-muted mt-0.5">
          {lang === 'sw'
            ? 'Mafuta ya kiuno (visceral fat) na tumbaku ni viashiria vikubwa vya magonjwa ya moyo na kiharusi.'
            : 'Abdominal visceral fat and smoking strongly influence cardiovascular & diabetes risk.'}
        </p>
      </div>

      {/* Waist Circumference - Optional with Skip */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="step2waist-f1" className="text-xs font-bold text-ink flex items-center gap-1.5">
            <Ruler className="h-3.5 w-3.5 text-primary-ink" />
            <span>{lang === 'sw' ? 'Mzunguko wa Kiuno (cm)' : 'Waist Circumference (cm)'}</span>
          </label>
          <span className="text-xs px-2 py-0.5 rounded-full bg-raised text-muted font-medium">
            {lang === 'sw' ? 'Sio lazima (Optional)' : 'Optional'}
          </span>
        </div>

        <div className="flex gap-2">
          <input id="step2waist-f1"
            type="number"
            inputMode="decimal"
            placeholder={lang === 'sw' ? 'mfano: 85 cm' : 'e.g. 85 cm'}
            value={waist}
            onChange={(e) => setWaist(e.target.value)}
            className="min-w-0 flex-1 min-h-[48px] px-4 rounded-xl bg-surface border-2 border-control focus:border-primary-ink text-ink text-base font-semibold focus:outline-none transition"
          />
          <button
            type="button"
            onClick={() => setWaist('')}
            className={`min-h-[48px] shrink-0 whitespace-nowrap px-3.5 rounded-xl border text-sm font-semibold active:scale-95 transition ${
              waist === ''
                ? 'bg-raised border-primary-ink/30 text-primary-ink'
                : 'bg-surface border-line text-muted hover:text-ink'
            }`}
          >
            {lang === 'sw' ? 'Sijui' : "Don't know"}
          </button>
        </div>

        <p className="text-xs text-muted flex items-center gap-1">
          <HelpCircle className="h-3 w-3 text-muted shrink-0" />
          <span>
            {lang === 'sw'
              ? 'Pima usawa wa kitovu ukiwa umesimama wima na kutoa pumzi.'
              : 'Measure around your belly button while standing relaxed and exhaling.'}
          </span>
        </p>
      </div>

      {/* Smoking Status - Large Cards */}
      <div className="space-y-2 pt-1">
        <label className="block text-xs font-bold text-ink">
          <span className="flex items-center gap-1.5">
            <Cigarette className="h-3.5 w-3.5 text-risk-urgent-ink" />
            {lang === 'sw' ? 'Je, unavuta sigara au kutumia tumbaku kwa sasa?' : 'Do you currently smoke cigarettes or use tobacco?'}
          </span>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSmoker(true)}
            className={`min-h-[52px] p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              smoker === true
                ? 'bg-risk-urgent/10 border-risk-urgent/50 text-risk-urgent-ink shadow-md shadow-black/10'
                : 'bg-surface/80 border-line text-ink hover:border-line'
            }`}
          >
            <span><Ico e="🚬" /> {lang === 'sw' ? 'Ndiyo (Yes)' : 'Yes'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSmoker(false)}
            className={`min-h-[52px] p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              smoker === false
                ? 'bg-primary-soft border-primary-ink text-primary-ink shadow-md shadow-black/10'
                : 'bg-surface/80 border-line text-ink hover:border-line'
            }`}
          >
            <span><Ico e="🌿" /> {lang === 'sw' ? 'Hapana (No)' : 'No'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="pt-4 flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[50px] px-4 rounded-2xl bg-surface hover:bg-raised text-ink font-bold text-sm border border-line flex items-center justify-center gap-1.5 active:scale-95 transition flex-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{lang === 'sw' ? 'Rudi Nyuma' : 'Back'}</span>
        </button>

        <button
          type="button"
          disabled={!isValid}
          onClick={onNext}
          className="min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-primary to-primary-hover hover:from-primary hover:to-primary-hover text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-black/10 active:scale-[0.98] transition flex-[2] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>{lang === 'sw' ? 'Endelea kwa Historia ya Afya' : 'Next: Medical History'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
