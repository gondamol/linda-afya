import { useMemo } from 'react'
import { ArrowRight, Calendar, Scale, Ruler, Sparkles } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import { bmiFromMeasurements } from '../../scoring/findrisc'
import type { Sex } from '../../scoring/types'

interface Step1Props {
  dob: string
  setDob: (val: string) => void
  sex: Sex | ''
  setSex: (val: Sex) => void
  weight: string
  setWeight: (val: string) => void
  height: string
  setHeight: (val: string) => void
  onNext: () => void
}

export function Step1Demographics({
  dob,
  setDob,
  sex,
  setSex,
  weight,
  setWeight,
  height,
  setHeight,
  onNext,
}: Step1Props) {
  const { lang } = useI18n()

  const weightNum = parseFloat(weight)
  const heightNum = parseFloat(height)
  const bmi = useMemo(
    () => bmiFromMeasurements(weightNum, heightNum),
    [weightNum, heightNum],
  )

  const isValid = Boolean(
    dob &&
    sex &&
    weightNum >= 25 &&
    weightNum <= 300 &&
    heightNum >= 80 &&
    heightNum <= 250
  )

  // BMI Band color helper
  const bmiInfo = useMemo(() => {
    if (!Number.isFinite(bmi) || bmi <= 0) return null
    if (bmi < 18.5) {
      return { labelEn: 'Underweight', labelSw: 'Uzito Mdogo', color: 'text-sky-400 bg-sky-950/80 border-sky-800' }
    }
    if (bmi < 25) {
      return { labelEn: 'Healthy Weight', labelSw: 'Uzito wa Kawaida', color: 'text-emerald-400 bg-emerald-950/80 border-emerald-800' }
    }
    if (bmi < 30) {
      return { labelEn: 'Overweight', labelSw: 'Uzito Uliozidi', color: 'text-yellow-400 bg-yellow-950/80 border-yellow-800' }
    }
    return { labelEn: 'Obese (High Risk)', labelSw: 'Unene Uliopitiliza', color: 'text-rose-400 bg-rose-950/80 border-rose-800' }
  }, [bmi])

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black text-white">
          {lang === 'sw' ? 'Taarifa za Msingi' : 'Basic Demographics'}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          {lang === 'sw'
            ? 'Umri na uwiano wa uzito (BMI) huamua msingi wa hatari ya kisukari na moyo.'
            : 'Age and BMI establish your baseline metabolic and cardiovascular risk profile.'}
        </p>
      </div>

      {/* Date of Birth */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
            {lang === 'sw' ? 'Tarehe ya Kuzaliwa' : 'Date of Birth'}
          </span>
        </label>
        <input
          type="date"
          value={dob}
          max={new Date().toISOString().slice(0, 10)}
          onChange={(e) => setDob(e.target.value)}
          className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 border-2 border-slate-700/80 focus:border-emerald-500 text-white text-sm focus:outline-none transition"
          required
        />
      </div>

      {/* Biological Sex Selector - Large Cards */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-slate-300">
          {lang === 'sw' ? 'Jinsia ya Kibiolojia' : 'Biological Sex'}
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSex('male')}
            className={`min-h-[52px] p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              sex === 'male'
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <span>👨 {lang === 'sw' ? 'Mwanaume (Male)' : 'Male'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSex('female')}
            className={`min-h-[52px] p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              sex === 'female'
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <span>👩 {lang === 'sw' ? 'Mwanamke (Female)' : 'Female'}</span>
          </button>
        </div>
      </div>

      {/* Weight and Height Inputs */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-300">
            <span className="flex items-center gap-1.5">
              <Scale className="h-3.5 w-3.5 text-emerald-400" />
              {lang === 'sw' ? 'Uzito (kg)' : 'Weight (kg)'}
            </span>
          </label>
          <input
            type="number"
            inputMode="decimal"
            placeholder="e.g. 68"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 border-2 border-slate-700/80 focus:border-emerald-500 text-white text-base font-semibold focus:outline-none transition"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-300">
            <span className="flex items-center gap-1.5">
              <Ruler className="h-3.5 w-3.5 text-teal-400" />
              {lang === 'sw' ? 'Kimo (cm)' : 'Height (cm)'}
            </span>
          </label>
          <input
            type="number"
            inputMode="decimal"
            placeholder="e.g. 170"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 border-2 border-slate-700/80 focus:border-emerald-500 text-white text-base font-semibold focus:outline-none transition"
          />
        </div>
      </div>

      {/* Dynamic Calculated BMI Badge */}
      {bmiInfo && Number.isFinite(bmi) && (
        <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2 ${bmiInfo.color}`}>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0" />
            <div>
              <div className="text-xs font-bold">
                BMI: {bmi.toFixed(1)} kg/m²
              </div>
              <div className="text-[11px] opacity-90 font-medium">
                {lang === 'sw' ? bmiInfo.labelSw : bmiInfo.labelEn}
              </div>
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/30 font-semibold">
            {lang === 'sw' ? 'Hesabu ya Moja kwa Moja' : 'Auto-Calculated'}
          </span>
        </div>
      )}

      {/* Next Step Button */}
      <div className="pt-2">
        <button
          type="button"
          disabled={!isValid}
          onClick={onNext}
          className="w-full min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 active:scale-[0.98] transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>{lang === 'sw' ? 'Endelea kwa Hatua ya 2' : 'Continue to Step 2'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
