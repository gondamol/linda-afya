import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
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
  return (
    <div className="mb-4 flex justify-center gap-2">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={`h-2 w-6 rounded-full ${i <= step ? 'bg-brand' : 'bg-gray-300'}`}
        />
      ))}
    </div>
  )
}
