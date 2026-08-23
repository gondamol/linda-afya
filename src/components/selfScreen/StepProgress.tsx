import { Check } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'

interface StepProgressProps {
  currentStep: number
  totalSteps: number
  stepLabels: { en: string; sw: string }[]
  onStepClick?: (step: number) => void
}

export function StepProgress({ currentStep, totalSteps, stepLabels, onStepClick }: StepProgressProps) {
  const { lang } = useI18n()
  const progressPercent = Math.round(((currentStep - 1) / (totalSteps - 1)) * 100)

  return (
    <div className="w-full space-y-2 py-2">
      {/* Top indicator text */}
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-emerald-400">
          {lang === 'sw' ? `Hatua ${currentStep} ya ${totalSteps}` : `Step ${currentStep} of ${totalSteps}`}
        </span>
        <span className="text-slate-400 font-medium truncate max-w-[200px] text-right">
          {lang === 'sw' ? stepLabels[currentStep - 1]?.sw : stepLabels[currentStep - 1]?.en}
        </span>
      </div>

      {/* Visual Progress Track */}
      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step dot indicator pills */}
      <div className="flex items-center justify-between pt-1">
        {stepLabels.map((s, idx) => {
          const stepNum = idx + 1
          const isCompleted = stepNum < currentStep
          const isCurrent = stepNum === currentStep
          const isClickable = onStepClick && stepNum < currentStep

          return (
            <button
              key={s.en}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStepClick(stepNum)}
              className={`flex items-center gap-1 text-[11px] font-medium transition ${
                isCurrent
                  ? 'text-emerald-400 font-bold'
                  : isCompleted
                  ? 'text-slate-300 hover:text-emerald-300 cursor-pointer'
                  : 'text-slate-600 cursor-default'
              }`}
              title={lang === 'sw' ? s.sw : s.en}
            >
              <div
                className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold border transition ${
                  isCurrent
                    ? 'border-emerald-500 bg-emerald-950 text-emerald-300 shadow-sm shadow-emerald-500/50'
                    : isCompleted
                    ? 'border-emerald-700 bg-emerald-900/60 text-emerald-300'
                    : 'border-slate-800 bg-slate-900 text-slate-500'
                }`}
              >
                {isCompleted ? <Check className="h-3 w-3" /> : stepNum}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
