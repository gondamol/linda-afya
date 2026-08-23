import { Activity, ArrowLeft, Edit3, Sparkles } from 'lucide-react'
import { useI18n } from '../../i18n/I18nContext'
import type { Sex } from '../../scoring/types'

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
        <h2 className="text-lg font-black text-white">
          {lang === 'sw' ? 'Kagua Taarifa Zako' : 'Review Your Health Inputs'}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          {lang === 'sw'
            ? 'Hakikisha vipimo vyote ni sahihi kabla ya kuhesabu hatari ya FINDRISC na WHO CVD.'
            : 'Verify all measurements before generating your clinical risk assessment.'}
        </p>
      </div>

      {/* Review Cards Grid */}
      <div className="space-y-2.5">
        
        {/* Card 1: Demographics & BMI */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {lang === 'sw' ? 'Msingi & BMI' : 'Demographics & BMI'}
            </div>
            <div className="text-sm font-bold text-white">
              {sex === 'male' ? (lang === 'sw' ? 'Mwanaume' : 'Male') : (lang === 'sw' ? 'Mwanamke' : 'Female')} • DOB: {dob}
            </div>
            <div className="text-xs text-emerald-400 font-medium">
              {weight} kg • {height} cm • BMI: <span className="font-bold">{Number.isFinite(bmi) ? bmi.toFixed(1) : '—'}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(1)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
            title="Edit Demographics"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{lang === 'sw' ? 'Badili' : 'Edit'}</span>
          </button>
        </div>

        {/* Card 2: Waist & Smoking */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {lang === 'sw' ? 'Kiuno & Sigara' : 'Waist & Smoking'}
            </div>
            <div className="text-sm font-bold text-white">
              {lang === 'sw' ? 'Kiuno:' : 'Waist:'} {waist ? `${waist} cm` : (lang === 'sw' ? 'Hakijawekwa' : 'Not recorded')}
            </div>
            <div className="text-xs text-slate-300">
              {smoker ? (
                <span className="text-rose-400 font-bold">🚬 {lang === 'sw' ? 'Mvutaji Sigara' : 'Current Smoker'}</span>
              ) : (
                <span className="text-emerald-400 font-bold">🌿 {lang === 'sw' ? 'Havuti Sigara' : 'Non-Smoker'}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(2)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
            title="Edit Waist & Smoking"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{lang === 'sw' ? 'Badili' : 'Edit'}</span>
          </button>
        </div>

        {/* Card 3: Medical History */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {lang === 'sw' ? 'Kisukari & Dawa' : 'Diabetes & Prescriptions'}
            </div>
            <div className="text-sm font-bold text-white">
              {hasDiabetes ? (
                <span className="text-amber-300">
                  {lang === 'sw' ? 'Historia ya Kisukari: Ndiyo' : 'Diabetes History: Yes'}
                  {onDiabetesMeds ? (lang === 'sw' ? ' (Anatumia dawa)' : ' (On meds)') : ''}
                  {historyHighGlucose ? (lang === 'sw' ? ' • Sukari ya juu hapo awali' : ' • Elevated glucose history') : ''}
                </span>
              ) : (
                <span className="text-emerald-300">{lang === 'sw' ? 'Kisukari: Hakuna' : 'Diabetes: None'}</span>
              )}
            </div>
            <div className="text-xs text-slate-300">
              {onBpMeds ? (
                <span className="text-teal-300">💊 {lang === 'sw' ? 'Dawa za BP: Ndiyo' : 'BP Meds: Yes'}</span>
              ) : (
                <span>{lang === 'sw' ? 'Dawa za BP: Hapana' : 'BP Meds: No'}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(3)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
            title="Edit Medical History"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{lang === 'sw' ? 'Badili' : 'Edit'}</span>
          </button>
        </div>

        {/* Card 4: Blood Pressure */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {lang === 'sw' ? 'Kipimo cha BP' : 'Blood Pressure'}
            </div>
            <div className="text-sm font-bold text-white">
              {knowsBp && sbp && dbp ? (
                <span className="text-emerald-400 font-extrabold">{sbp} / {dbp} mmHg</span>
              ) : (
                <span className="text-slate-400 font-medium">{lang === 'sw' ? 'Kipimo hakijawekwa (WHO Model)' : 'Non-lab surrogate (WHO)'}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep(4)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 active:scale-95 transition"
            title="Edit Blood Pressure"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{lang === 'sw' ? 'Badili' : 'Edit'}</span>
          </button>
        </div>

      </div>

      {/* Security & Offline note */}
      <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/40 text-[11px] text-emerald-300 flex items-center gap-2">
        <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
        <span>
          {lang === 'sw'
            ? 'Uchambuzi hufanyika papo hapo kwenye simu yako bila kutuma data za siri mtandaoni.'
            : 'Scoring runs 100% locally on this device via verified WHO HEARTS & FINDRISC algorithms.'}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={busy}
          className="min-h-[52px] px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-sm border border-slate-700 flex items-center justify-center gap-1.5 active:scale-95 transition flex-1 disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{lang === 'sw' ? 'Rudi' : 'Back'}</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onSubmit}
          className="min-h-[52px] px-5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-950/80 active:scale-[0.98] transition flex-[2] disabled:opacity-50"
        >
          {busy ? (
            <>
              <div className="h-4 w-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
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
