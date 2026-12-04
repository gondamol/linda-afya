// FHIR R4 mapping for assessment output (Constraint 8 — easy integration with
// eCHIS / DHIS2 / any FHIR R4 server). An assessment maps to a small FHIR
// Bundle of Observations. We expose the shape now; full transport/serialisation
// to a FHIR endpoint is Phase 2. The subject reference uses the study_id only —
// no PII crosses this boundary.

import { db } from './db'
import type { Assessment } from './types'
import { FHIR_SYSTEMS } from '../lib/storageKeys'

interface FhirObservation {
  resourceType: 'Observation'
  status: 'final'
  code: { coding: { system: string; code: string; display: string }[] }
  subject: { identifier: { system: string; value: string } }
  effectiveDateTime: string
  valueQuantity?: { value: number; unit: string }
  valueString?: string
  component?: {
    code: { text: string }
    valueQuantity?: { value: number; unit: string }
    valueString?: string
  }[]
}

const LOINC = 'http://loinc.org'
const STUDY_ID_SYSTEM = FHIR_SYSTEMS.studyId

/**
 * Serialise an assessment as a FHIR R4 Bundle (collection) of Observations.
 * @param studyId the de-identified study id of the member (subject reference)
 */
export function assessmentToFhirBundle(a: Assessment, studyId: string) {
  const subject = { identifier: { system: STUDY_ID_SYSTEM, value: studyId } }
  const when = a.assessment_date

  const obs: FhirObservation[] = []

  // FINDRISC total score (no exact LOINC; use a local code with text).
  obs.push({
    resourceType: 'Observation',
    status: 'final',
    code: {
      coding: [
        {
          system: FHIR_SYSTEMS.instrument,
          code: 'findrisc-ke',
          display: 'Simplified Kenyan FINDRISC score',
        },
      ],
    },
    subject,
    effectiveDateTime: when,
    valueQuantity: { value: a.findrisc_score, unit: '{score}' },
  })

  // WHO/ISH CVD risk category.
  obs.push({
    resourceType: 'Observation',
    status: 'final',
    code: {
      coding: [
        {
          system: FHIR_SYSTEMS.instrument,
          code: 'who-ish-cvd-afre',
          display: 'WHO/ISH 10-year CVD risk (AFR E, no cholesterol)',
        },
      ],
    },
    subject,
    effectiveDateTime: when,
    valueString: a.cvd_risk_colour,
  })

  // Body measurements as standard LOINC-coded Observations.
  obs.push({
    resourceType: 'Observation',
    status: 'final',
    code: { coding: [{ system: LOINC, code: '39156-5', display: 'Body mass index' }] },
    subject,
    effectiveDateTime: when,
    valueQuantity: { value: a.bmi, unit: 'kg/m2' },
  })
  obs.push({
    resourceType: 'Observation',
    status: 'final',
    code: { coding: [{ system: LOINC, code: '8280-0', display: 'Waist circumference' }] },
    subject,
    effectiveDateTime: when,
    valueQuantity: { value: a.waist_cm, unit: 'cm' },
  })

  // Blood pressure (only if measured).
  if (a.sbp != null) {
    obs.push({
      resourceType: 'Observation',
      status: 'final',
      code: { coding: [{ system: LOINC, code: '85354-9', display: 'Blood pressure panel' }] },
      subject,
      effectiveDateTime: when,
      component: [
        {
          code: { text: 'Systolic blood pressure' },
          valueQuantity: { value: a.sbp, unit: 'mmHg' },
        },
        ...(a.dbp != null
          ? [
              {
                code: { text: 'Diastolic blood pressure' },
                valueQuantity: { value: a.dbp, unit: 'mmHg' },
              },
            ]
          : []),
      ],
    })
  }

  // Comprehensive risk factors — one Observation per captured field. Uses a
  // local coding system; full LOINC/SNOMED mapping is a later step.
  if (a.risk_factors) {
    for (const [key, value] of Object.entries(a.risk_factors)) {
      if (value === undefined || value === null || value === '') continue
      obs.push({
        resourceType: 'Observation',
        status: 'final',
        code: { coding: [{ system: FHIR_SYSTEMS.riskFactor, code: key, display: key }] },
        subject,
        effectiveDateTime: when,
        valueString: String(value),
      })
    }
  }

  return {
    resourceType: 'Bundle' as const,
    type: 'collection' as const,
    entry: obs.map((resource) => ({ resource })),
  }
}

export type FhirBundle = ReturnType<typeof assessmentToFhirBundle>

/**
 * Build ONE FHIR R4 collection Bundle across every assessment in the local store.
 * Like the CSV export, this reads `study_id` from the member record only — the
 * local-only `memberPii` table is NEVER read, so no direct identifier (name,
 * phone, national id, DOB, GPS) crosses this boundary. Assessments whose member
 * is missing are skipped (no subject reference would be derivable).
 */
export async function buildAllFhirBundle(): Promise<FhirBundle> {
  const [assessments, members] = await Promise.all([
    db.assessments.toArray(),
    db.members.toArray(),
  ])
  const studyById = new Map(members.map((m) => [m.id, m.study_id]))
  const entries: FhirBundle['entry'] = []
  for (const a of assessments) {
    const studyId = studyById.get(a.member_id)
    if (!studyId) continue
    entries.push(...assessmentToFhirBundle(a, studyId).entry)
  }
  return { resourceType: 'Bundle', type: 'collection', entry: entries }
}

/** Trigger a browser download of the de-identified FHIR R4 bundle. */
export async function downloadFhirBundle(filename = 'linda-afya-fhir.json'): Promise<void> {
  const bundle = await buildAllFhirBundle()
  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: 'application/fhir+json;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
