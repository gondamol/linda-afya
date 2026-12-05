import { useMemo } from 'react'
import { ArrowRight, Calendar, Scale, Ruler, Sparkles } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import { bmiFromMeasurements } from '../../scoring/findrisc'
import type { Sex } from '../../scoring/types'
import { Ico } from '../Ico'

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
      return { labelEn: 'Underweight', labelSw: 'Uzito Mdogo', color: 'text-secondary-ink bg-secondary/10 border-secondary-ink/30' }
    }
    if (bmi < 25) {
      return { labelEn: 'Healthy Weight', labelSw: 'Uzito wa Kawaida', color: 'text-primary-ink bg-primary-soft border-primary-ink/30' }
    }
    if (bmi < 30) {
      return { labelEn: 'Overweight', labelSw: 'Uzito Uliozidi', color: 'text-warn-ink bg-accent-soft border-accent/50' }
    }
    return { labelEn: 'Obese (High Risk)', labelSw: 'Unene Uliopitiliza', color: 'text-risk-urgent-ink bg-risk-urgent/10 border-risk-urgent/50' }
  }, [bmi])

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black text-ink">
          {lang === 'sw' ? 'Taarifa za Msingi' : 'Basic Demographics'}
        </h2>
        <p className="text-xs text-muted mt-0.5">
          {lang === 'sw'
            ? 'Umri na uwiano wa uzito (BMI) huamua msingi wa hatari ya kisukari na moyo.'
            : 'Age and BMI establish your baseline metabolic and cardiovascular risk profile.'}
        </p>
      </div>

      {/* Date of Birth */}
      <div className="space-y-1.5">
        <label htmlFor="step1demog-f1" className="block text-xs font-bold text-ink">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary-ink" />
            {lang === 'sw' ? 'Tarehe ya Kuzaliwa' : 'Date of Birth'}
          </span>
        </label>
        <input id="step1demog-f1"
          type="date"
          value={dob}
          max={new Date().toISOString().slice(0, 10)}
          onChange={(e) => setDob(e.target.value)}
          className="w-full min-h-[48px] px-4 rounded-xl bg-surface border-2 border-control focus:border-primary-ink text-ink text-sm focus:outline-none transition"
          required
        />
      </div>

      {/* Biological Sex Selector - Large Cards */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-ink">
          {lang === 'sw' ? 'Jinsia ya Kibiolojia' : 'Biological Sex'}
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSex('male')}
            className={`min-h-[52px] p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              sex === 'male'
                ? 'bg-primary-soft border-primary-ink text-primary-ink shadow-md shadow-black/10'
                : 'bg-surface/80 border-line text-ink hover:border-line'
            }`}
          >
            <span><Ico e="👨" /> {lang === 'sw' ? 'Mwanaume (Male)' : 'Male'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSex('female')}
            className={`min-h-[52px] p-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition ${
              sex === 'female'
                ? 'bg-primary-soft border-primary-ink text-primary-ink shadow-md shadow-black/10'
                : 'bg-surface/80 border-line text-ink hover:border-line'
            }`}
          >
            <span><Ico e="👩" /> {lang === 'sw' ? 'Mwanamke (Female)' : 'Female'}</span>
          </button>
        </div>
      </div>

      {/* Weight and Height Inputs */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="step1demog-f2" className="block text-xs font-bold text-ink">
            <span className="flex items-center gap-1.5">
              <Scale className="h-3.5 w-3.5 text-primary-ink" />
              {lang === 'sw' ? 'Uzito (kg)' : 'Weight (kg)'}
            </span>
          </label>
          <input id="step1demog-f2"
            type="number"
            inputMode="decimal"
            placeholder="e.g. 68"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-xl bg-surface border-2 border-control focus:border-primary-ink text-ink text-base font-semibold focus:outline-none transition"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="step1demog-f3" className="block text-xs font-bold text-ink">
            <span className="flex items-center gap-1.5">
              <Ruler className="h-3.5 w-3.5 text-primary-ink" />
              {lang === 'sw' ? 'Kimo (cm)' : 'Height (cm)'}
            </span>
          </label>
          <input id="step1demog-f3"
            type="number"
            inputMode="decimal"
            placeholder="e.g. 170"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-xl bg-surface border-2 border-control focus:border-primary-ink text-ink text-base font-semibold focus:outline-none transition"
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
              <div className="text-xs opacity-90 font-medium">
                {lang === 'sw' ? bmiInfo.labelSw : bmiInfo.labelEn}
              </div>
            </div>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-full bg-surface/70 text-ink font-semibold">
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
          className="w-full min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-primary to-primary-hover hover:from-primary hover:to-primary-hover text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-black/10 active:scale-[0.98] transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span>{lang === 'sw' ? 'Endelea kwa Hatua ya 2' : 'Continue to Step 2'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
