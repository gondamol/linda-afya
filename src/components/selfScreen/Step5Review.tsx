import { Activity, ArrowLeft, Edit3, Sparkles } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import type { Sex } from '../../scoring/types'
import { Ico } from '../Ico'

interface Step5Props {
  dob: string
  sex: Sex | ''
  weight: string
  height: string
  bmi: number
  waist: string
  smoker: boolean | null
  hasDiabetes: boolean | null
  onDiabetesMeds: boolean | null
  historyHighGlucose: boolean | null
  onBpMeds: boolean | null
  knowsBp: boolean | null
  sbp: string
  dbp: string
  busy: boolean
  onJumpToStep: (step: number) => void
  onSubmit: () => void
  onBack: () => void
}

export function Step5Review({
  dob,
  sex,
  weight,
  height,
  bmi,
  waist,
  smoker,
  hasDiabetes,
  onDiabetesMeds,
  historyHighGlucose,
  onBpMeds,
  knowsBp,
  sbp,
  dbp,
  busy,
  onJumpToStep,
  onSubmit,
  onBack,
}: Step5Props) {
  const { lang } = useI18n()

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-black text-ink">
          {lang === 'sw' ? 'Kagua Taarifa Zako' : 'Review Your Health Inputs'}
        </h2>
        <p className="text-xs text-muted mt-0.5">
          {lang === 'sw'
            ? 'Hakikisha vipimo vyote ni sahihi kabla ya kuhesabu hatari ya FINDRISC na WHO CVD.'
            : 'Verify all measurements before generating your clinical risk assessment.'}
        </p>
      </div>

      {/* Review Cards Grid */}
      <div className="space-y-2.5">
        
        {/* Card 1: Demographics & BMI */}
        <div className="p-3.5 rounded-2xl bg-surface/90 border border-line flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-muted uppercase tracking-wider">
              {lang === 'sw' ? 'Msingi & BMI' : 'Demographics & BMI'}
            </div>
            <div className="text-sm font-bold text-ink">
              {sex === 'male' ? (lang === 'sw' ? 'Mwanaume' : 'Male') : (lang === 'sw' ? 'Mwanamke' : 'Female')} • DOB: {dob}
            </div>
            <div className="text-xs text-primary-ink font-medium">
              {weight} kg • {height} cm • BMI: <span className="font-bold">{Number.isFinite(bmi) ? bmi.toFixed(1) : '—'}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(1)}
            className="p-2 rounded-xl bg-raised hover:bg-line text-ink text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
            title="Edit Demographics"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{lang === 'sw' ? 'Badili' : 'Edit'}</span>
          </button>
        </div>

        {/* Card 2: Waist & Smoking */}
        <div className="p-3.5 rounded-2xl bg-surface/90 border border-line flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-muted uppercase tracking-wider">
              {lang === 'sw' ? 'Kiuno & Sigara' : 'Waist & Smoking'}
            </div>
            <div className="text-sm font-bold text-ink">
              {lang === 'sw' ? 'Kiuno:' : 'Waist:'} {waist ? `${waist} cm` : (lang === 'sw' ? 'Hakijawekwa' : 'Not recorded')}
            </div>
            <div className="text-xs text-ink">
              {smoker ? (
                <span className="text-risk-urgent-ink font-bold"><Ico e="🚬" /> {lang === 'sw' ? 'Mvutaji Sigara' : 'Current Smoker'}</span>
              ) : (
                <span className="text-primary-ink font-bold"><Ico e="🌿" /> {lang === 'sw' ? 'Havuti Sigara' : 'Non-Smoker'}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(2)}
            className="p-2 rounded-xl bg-raised hover:bg-line text-ink text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
            title="Edit Waist & Smoking"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{lang === 'sw' ? 'Badili' : 'Edit'}</span>
          </button>
        </div>

        {/* Card 3: Medical History */}
        <div className="p-3.5 rounded-2xl bg-surface/90 border border-line flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-muted uppercase tracking-wider">
              {lang === 'sw' ? 'Kisukari & Dawa' : 'Diabetes & Prescriptions'}
            </div>
            <div className="text-sm font-bold text-ink">
              {hasDiabetes ? (
                <span className="text-warn-ink">
                  {lang === 'sw' ? 'Historia ya Kisukari: Ndiyo' : 'Diabetes History: Yes'}
                  {onDiabetesMeds ? (lang === 'sw' ? ' (Anatumia dawa)' : ' (On meds)') : ''}
                  {historyHighGlucose ? (lang === 'sw' ? ' • Sukari ya juu hapo awali' : ' • Elevated glucose history') : ''}
                </span>
              ) : (
                <span className="text-primary-ink">{lang === 'sw' ? 'Kisukari: Hakuna' : 'Diabetes: None'}</span>
              )}
            </div>
            <div className="text-xs text-ink">
              {onBpMeds ? (
                <span className="text-primary-ink"><Ico e="💊" /> {lang === 'sw' ? 'Dawa za BP: Ndiyo' : 'BP Meds: Yes'}</span>
              ) : (
                <span>{lang === 'sw' ? 'Dawa za BP: Hapana' : 'BP Meds: No'}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(3)}
            className="p-2 rounded-xl bg-raised hover:bg-line text-ink text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
            title="Edit Medical History"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{lang === 'sw' ? 'Badili' : 'Edit'}</span>
          </button>
        </div>

        {/* Card 4: Blood Pressure */}
        <div className="p-3.5 rounded-2xl bg-surface/90 border border-line flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-muted uppercase tracking-wider">
              {lang === 'sw' ? 'Kipimo cha BP' : 'Blood Pressure'}
            </div>
            <div className="text-sm font-bold text-ink">
              {knowsBp && sbp && dbp ? (
                <span className="text-primary-ink font-extrabold">{sbp} / {dbp} mmHg</span>
              ) : (
                <span className="text-muted font-medium">{lang === 'sw' ? 'Kipimo hakijawekwa (WHO Model)' : 'Non-lab surrogate (WHO)'}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(4)}
            className="p-2 rounded-xl bg-raised hover:bg-line text-ink text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
            title="Edit Blood Pressure"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{lang === 'sw' ? 'Badili' : 'Edit'}</span>
          </button>
        </div>

      </div>

      {/* Security & Offline note */}
      <div className="p-3 rounded-xl bg-primary-soft border border-primary-ink/30 text-xs text-primary-ink flex items-center gap-2">
        <Sparkles className="h-4 w-4 shrink-0 text-primary-ink" />
        <span>
          {lang === 'sw'
            ? 'Uchambuzi hufanyika papo hapo kwenye simu yako bila kutuma data za siri mtandaoni.'
            : 'Your score is worked out on this phone, using FINDRISC and the WHO/ISH risk charts. Nothing is sent.'}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={busy}
          className="min-h-[52px] px-4 rounded-2xl bg-surface hover:bg-raised text-ink font-bold text-sm border border-line flex items-center justify-center gap-1.5 active:scale-95 transition flex-1 disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{lang === 'sw' ? 'Rudi' : 'Back'}</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onSubmit}
          className="min-h-[52px] px-5 rounded-2xl bg-gradient-to-r from-primary via-primary to-primary-hover hover:from-primary hover:to-primary-hover text-white font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-black/10 active:scale-[0.98] transition flex-[2] disabled:opacity-50"
        >
          {busy ? (
            <>
              <div className="h-4 w-4 rounded-full border-2 border-line border-t-transparent animate-spin" />
              <span>{lang === 'sw' ? 'Inakokotoa...' : 'Calculating Risk...'}</span>
            </>
          ) : (
            <>
              <Activity className="h-5 w-5" />
              <span>{lang === 'sw' ? 'Kokotoa Hatari Yangu' : 'Calculate My Risk'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
