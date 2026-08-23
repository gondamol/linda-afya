import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Layout } from '../components/Layout'
import { CvdStep } from '../components/assess/CvdStep'
import { FindriscStep } from '../components/assess/FindriscStep'
import { LifestyleStep } from '../components/assess/LifestyleStep'
import { MemberStep } from '../components/assess/MemberStep'
import { OutcomesStep } from '../components/assess/OutcomesStep'
import { ResultStep } from '../components/assess/ResultStep'
import { emptyWizard, type WizardState } from '../components/assess/types'
import { db } from '../db/db'
import { useI18n } from '../i18n/I18nContext'
import type { Sex } from '../scoring/types'

type Step = 0 | 1 | 2 | 3 | 4 | 5

const TITLES = [
  'register_member',
  'findrisc_title',
  'cvd_title',
  'lifestyle_title',
  'outcomes_title',
  'result_title',
] as const

export function Assess() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { memberId } = useParams()
  const [step, setStep] = useState<Step>(memberId ? 1 : 0)
  const [state, setState] = useState<WizardState>(emptyWizard)

  // When assessing an existing member, prefill the demographic fields and skip
  // the registration step.
  useEffect(() => {
    if (!memberId) return
    void db.members.get(memberId).then((m) => {
      if (m) {
        setState((s) => ({
          ...s,
          memberId: m.id,
          study_id: m.study_id,
          dob: m.dob,
          sex: m.sex as Sex,
          ward_id: m.ward_id ?? '',
          consented: true,
        }))
      }
    })
  }, [memberId])

  const set = useCallback((patch: Partial<WizardState>) => {
    setState((s) => ({ ...s, ...patch }))
  }, [])

  const go = (s: Step) => setStep(s)

  return (
    <Layout
      title={`${t(TITLES[step])}`}
      onBack={step === 0 ? () => navigate('/app') : () => go((step - 1) as Step)}
    >
      <StepDots step={step} />
      {step === 0 && <MemberStep state={state} set={set} onNext={() => go(1)} />}
      {step === 1 && (
        <FindriscStep state={state} set={set} onNext={() => go(2)} onBack={() => go(memberId ? 1 : 0)} />
      )}
      {step === 2 && <CvdStep state={state} set={set} onNext={() => go(3)} onBack={() => go(1)} />}
      {step === 3 && (
        <LifestyleStep state={state} set={set} onNext={() => go(4)} onBack={() => go(2)} />
      )}
      {step === 4 && (
        <OutcomesStep state={state} set={set} onNext={() => go(5)} onBack={() => go(3)} />
      )}
      {step === 5 && (
        <ResultStep
          state={state}
          set={set}
          onBack={() => go(4)}
          onSaved={() => navigate('/saved')}
        />
      )}
    </Layout>
  )
}

function StepDots({ step }: { step: number }) {
  const labels = ['Member', 'FINDRISC', 'CVD BP', 'Lifestyle', 'Outcomes', 'Results']

  return (
    <div className="mb-6 space-y-2">
      <div className="flex items-center justify-between">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const isDone = i < step
          const isCurrent = i === step

          return (
            <div key={i} className="flex flex-col items-center">
              <div
                className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  isDone
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : isCurrent
                    ? 'bg-brand text-white ring-4 ring-brand/20 shadow-sm'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span
                className={`hidden sm:inline-block text-[10px] mt-1 font-semibold ${
                  isCurrent ? 'text-brand font-bold' : isDone ? 'text-emerald-700' : 'text-gray-400'
                }`}
              >
                {labels[i]}
              </span>
            </div>
          )
        })}
      </div>

      <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-brand transition-all duration-300"
          style={{ width: `${(step / 5) * 100}%` }}
        />
      </div>
    </div>
  )
}
