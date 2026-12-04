import { useState } from 'react'
// Shared danger-sign form (CHP check and public self-check). Controlled: the
// parent owns the DangerSignInput and evaluates it with the rules.

import type { Lang } from '../../i18n/strings'
import { GROUP_LABELS, PREGNANCY_LABELS, SIGN_LABELS } from '../../i18n/dangerStrings'
import { du } from '../../i18n/dangerUi'
import { toMgPerDl, toMmolPerL } from '../../scoring/dangerSigns'
import {
  DANGER_SIGNS,
  type DangerSignGroup,
  type DangerSignInput,
  type GlucoseUnit,
  type PregnancyStatus,
} from '../../scoring/dangerSignTypes'

const PREGNANCY_CHOICES: PregnancyStatus[] = ['pregnant', 'postpartum', 'not_pregnant', 'unknown']

/** Pregnancy signs are asked of anyone who may be pregnant or recently delivered. */
function showPregnancyGroup(input: DangerSignInput): boolean {
  if (input.sex === 'male') return false
  return input.pregnancyStatus !== 'not_pregnant' && input.pregnancyStatus !== 'not_applicable'
}

function numOrNull(v: string): number | null {
  if (v.trim() === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

export function DangerSignForm({
  lang,
  value,
  onChange,
  askPregnancy = true,
}: {
  lang: Lang
  value: DangerSignInput
  onChange: (next: DangerSignInput) => void
  /** False when the person is known to be male. */
  askPregnancy?: boolean
}) {
  const groups = (Object.keys(DANGER_SIGNS) as DangerSignGroup[]).filter(
    (g) => g !== 'pregnancy' || (askPregnancy && showPregnancyGroup(value)),
  )
  const toggle = (id: string, on: boolean) =>
    onChange({ ...value, signs: { ...value.signs, [id]: on } })
  // Keep what was typed (e.g. "3.") so decimals can be entered; the parsed
  // number goes to the parent.
  const [glucoseText, setGlucoseText] = useState(
    value.glucose && Number.isFinite(value.glucose.value) ? String(value.glucose.value) : '',
  )
  const [unit, setUnit] = useState<GlucoseUnit>(value.glucose?.unit ?? 'mmol/L')
  const setGlucose = (text: string, u: GlucoseUnit) => {
    const n = numOrNull(text.replace(',', '.'))
    onChange({ ...value, glucose: n === null ? null : { value: n, unit: u } })
  }

  return (
    <div className="space-y-5">
      {askPregnancy ? (
        <fieldset>
          <legend className="label">{du('pregnancy_q', lang)}</legend>
          <div className="grid grid-cols-2 gap-2">
            {PREGNANCY_CHOICES.map((p) => (
              <label
                key={p}
                className={`card flex min-h-tap cursor-pointer items-center gap-2 border-2 ${
                  value.pregnancyStatus === p ? 'border-primary-ink' : 'border-transparent'
                }`}
              >
                <input
                  type="radio"
                  name="pregnancy"
                  checked={value.pregnancyStatus === p}
                  onChange={() => onChange({ ...value, pregnancyStatus: p })}
                />
                <span className="text-sm font-semibold">{PREGNANCY_LABELS[p][lang]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div>
        <h2 className="mb-2 font-bold">{du('signs', lang)}</h2>
        {groups.map((g) => (
          <fieldset key={g} className="mb-4">
            <legend className="mb-1 text-sm font-semibold text-muted">{GROUP_LABELS[g][lang]}</legend>
            <div className="space-y-2">
              {DANGER_SIGNS[g].map((id) => {
                // "convulsions" sits in the pregnancy group but applies to anyone.
                const checked = value.signs[id] === true
                return (
                  <label
                    key={id}
                    className={`card flex min-h-tap cursor-pointer items-center gap-3 border-2 ${
                      checked ? 'border-risk-urgent bg-risk-urgent/10' : 'border-transparent'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={checked}
                      onChange={(e) => toggle(id, e.target.checked)}
                    />
                    <span className="flex-1">{SIGN_LABELS[id][lang]}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))}
        {!groups.includes('pregnancy') ? (
          <label
            className={`card flex min-h-tap cursor-pointer items-center gap-3 border-2 ${
              value.signs.convulsions ? 'border-risk-urgent bg-risk-urgent/10' : 'border-transparent'
            }`}
          >
            <input
              type="checkbox"
              className="h-5 w-5"
              checked={value.signs.convulsions === true}
              onChange={(e) => toggle('convulsions', e.target.checked)}
            />
            <span className="flex-1">{SIGN_LABELS.convulsions[lang]}</span>
          </label>
        ) : null}
      </div>

      <div>
        <h2 className="mb-2 font-bold">{du('readings', lang)}</h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="ds-sbp">{du('sbp', lang)}</label>
            <input
              id="ds-sbp"
              inputMode="numeric"
              className="field"
              value={value.sbp ?? ''}
              onChange={(e) => onChange({ ...value, sbp: numOrNull(e.target.value) })}
            />
          </div>
          <div>
            <label className="label" htmlFor="ds-dbp">{du('dbp', lang)}</label>
            <input
              id="ds-dbp"
              inputMode="numeric"
              className="field"
              value={value.dbp ?? ''}
              onChange={(e) => onChange({ ...value, dbp: numOrNull(e.target.value) })}
            />
          </div>
        </div>
        <label className="label mt-3" htmlFor="ds-glu">{du('glucose', lang)}</label>
        <div className="flex gap-2">
          <input
            id="ds-glu"
            inputMode="decimal"
            className="field flex-1"
            value={glucoseText}
            onChange={(e) => {
              setGlucoseText(e.target.value)
              setGlucose(e.target.value, unit)
            }}
          />
          <select
            aria-label={lang === 'sw' ? 'Kipimo (unit)' : 'Unit'}
            className="field w-32"
            value={unit}
            onChange={(e) => {
              const u = e.target.value as GlucoseUnit
              setUnit(u)
              setGlucose(glucoseText, u)
            }}
          >
            <option value="mmol/L">mmol/L</option>
            <option value="mg/dL">mg/dL</option>
          </select>
        </div>
        {value.glucose && Number.isFinite(value.glucose.value) && value.glucose.value > 0 ? (
          // Both units side by side, so a reading saved with the wrong unit
          // (e.g. 45 mg/dL entered as mmol/L) is easy to spot before saving.
          <p className="mt-1 text-sm text-muted" aria-live="polite" data-testid="glucose-both-units">
            {(() => {
              const mmol = toMmolPerL(value.glucose)
              const mgdl = toMgPerDl(value.glucose)
              const both = `${mmol.toFixed(1)} mmol/L = ${Math.round(mgdl)} mg/dL`
              return lang === 'sw' ? `Kipimo hiki ni ${both}. Hakikisha kipimo (unit) ni sahihi.` : `This reading is ${both}. Check the unit is right.`
            })()}
          </p>
        ) : null}
      </div>
    </div>
  )
}
