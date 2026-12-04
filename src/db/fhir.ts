// FHIR R4 mapping for assessment output (Constraint 8 — easy integration with
// eCHIS / DHIS2 / any FHIR R4 server). An assessment maps to a small FHIR
// Bundle of Observations. We expose the shape now; full transport/serialisation
// to a FHIR endpoint is Phase 2. The subject reference uses the study_id only —
// no PII crosses this boundary.

import { db } from './db'
import type { Assessment, DangerSignCheck } from './types'
import { FHIR_SYSTEMS } from '../lib/storageKeys'

interface FhirObservation {
  resourceType: 'Observation'
  identifier?: { system: string; value: string }[]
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
export function assessmentToFhirBundle(a: Assessment, studyId: string): FhirBundle {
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
    resourceType: 'Bundle',
    type: 'collection',
    entry: obs.map((resource) => ({ resource })),
  }
}

/** Any resource in our bundles. Kept loose: we emit a small, fixed subset. */
export type FhirResource = FhirObservation | FhirServiceRequest

export interface FhirBundle {
  resourceType: 'Bundle'
  type: 'collection'
  entry: { resource: FhirResource }[]
}

interface FhirServiceRequest {
  resourceType: 'ServiceRequest'
  identifier: { system: string; value: string }[]
  status: 'active' | 'completed'
  intent: 'order'
  priority: 'stat' | 'urgent'
  code: { coding: { system: string; code: string; display: string }[] }
  subject: { identifier: { system: string; value: string } }
  authoredOn: string
  reasonCode: { coding: { system: string; code: string; display: string }[] }[]
  supportingInfo: { identifier: { system: string; value: string } }[]
  locationCode?: { text: string }[]
  note?: { text: string }[]
}

const SNOMED = 'http://snomed.info/sct'

/**
 * A danger-sign check as FHIR R4: Observations for the signs, readings and
 * pregnancy status, plus a ServiceRequest when the rules referred the person.
 * Resources share the check id as an identifier so a receiver can link them.
 * Subject is the study id only. Codes: LOINC for readings, SNOMED 3457005
 * (patient referral) for the ServiceRequest, local systems for signs, reasons
 * and level.
 */
export function dangerCheckToFhirResources(c: DangerSignCheck, studyId: string): FhirResource[] {
  const subject = { identifier: { system: STUDY_ID_SYSTEM, value: studyId } }
  const checkRef = { system: FHIR_SYSTEMS.dangerCheck, value: c.id }
  const when = c.check_date
  const out: FhirResource[] = []

  out.push({
    resourceType: 'Observation',
    status: 'final',
    code: {
      coding: [{ system: FHIR_SYSTEMS.dangerCheck, code: 'danger-sign-check', display: 'Adult danger-sign check' }],
    },
    subject,
    effectiveDateTime: when,
    valueString: c.level,
    component: [
      ...c.signs.map((s) => ({ code: { text: `sign:${s}` }, valueString: 'present' })),
      { code: { text: 'rules_version' }, valueString: c.rules_version },
    ],
  })

  if (c.sbp != null || c.dbp != null) {
    out.push({
      resourceType: 'Observation',
      status: 'final',
      code: { coding: [{ system: LOINC, code: '85354-9', display: 'Blood pressure panel' }] },
      subject,
      effectiveDateTime: when,
      component: [
        ...(c.sbp != null ? [{ code: { text: 'Systolic blood pressure' }, valueQuantity: { value: c.sbp, unit: 'mmHg' } }] : []),
        ...(c.dbp != null ? [{ code: { text: 'Diastolic blood pressure' }, valueQuantity: { value: c.dbp, unit: 'mmHg' } }] : []),
      ],
    })
  }

  if (c.glucose_value != null && c.glucose_unit != null) {
    const mgdl = c.glucose_unit === 'mg/dL'
    out.push({
      resourceType: 'Observation',
      status: 'final',
      code: {
        coding: [
          mgdl
            ? { system: LOINC, code: '41653-7', display: 'Glucose [Mass/volume] in Capillary blood by Glucometer' }
            : { system: LOINC, code: '14743-9', display: 'Glucose [Moles/volume] in Capillary blood by Glucometer' },
        ],
      },
      subject,
      effectiveDateTime: when,
      valueQuantity: { value: c.glucose_value, unit: c.glucose_unit },
    })
  }

  if (c.pregnancy_status !== 'not_applicable') {
    out.push({
      resourceType: 'Observation',
      status: 'final',
      code: { coding: [{ system: LOINC, code: '82810-3', display: 'Pregnancy status' }] },
      subject,
      effectiveDateTime: when,
      valueString: c.pregnancy_status,
    })
  }

  if (c.level !== 'HOME_FOLLOW_UP') {
    out.push({
      resourceType: 'ServiceRequest',
      identifier: [checkRef],
      status: c.referral_outcome === 'reached_care' ? 'completed' : 'active',
      intent: 'order',
      priority: c.level === 'URGENT_REFERRAL' ? 'stat' : 'urgent',
      code: { coding: [{ system: SNOMED, code: '3457005', display: 'Patient referral' }] },
      subject,
      authoredOn: when,
      reasonCode: c.reasons.map((r) => ({ coding: [{ system: FHIR_SYSTEMS.dangerReason, code: r, display: r }] })),
      supportingInfo: [{ identifier: checkRef }],
      ...(c.referral_facility ? { locationCode: [{ text: c.referral_facility }] } : {}),
      note: [{ text: `referral_level:${c.level}; rules_version:${c.rules_version}` }],
    })
  }

  // Tag every Observation with the check id so they link to the ServiceRequest.
  return out.map((r) => (r.resourceType === 'Observation' ? { ...r, identifier: [checkRef] } : r))
}

/**
 * Build ONE FHIR R4 collection Bundle across every assessment in the local store.
 * Like the CSV export, this reads `study_id` from the member record only — the
 * local-only `memberPii` table is NEVER read, so no direct identifier (name,
 * phone, national id, DOB, GPS) crosses this boundary. Assessments whose member
 * is missing are skipped (no subject reference would be derivable).
 */
export async function buildAllFhirBundle(): Promise<FhirBundle> {
  const [assessments, members, dangerChecks] = await Promise.all([
    db.assessments.toArray(),
    db.members.toArray(),
    db.dangerChecks.toArray(),
  ])
  const studyById = new Map(members.map((m) => [m.id, m.study_id]))
  const entries: FhirBundle['entry'] = []
  for (const a of assessments) {
    const studyId = studyById.get(a.member_id)
    if (!studyId) continue
    entries.push(...assessmentToFhirBundle(a, studyId).entry)
  }
  for (const c of dangerChecks) {
    const studyId = studyById.get(c.member_id)
    if (!studyId) continue
    entries.push(...dangerCheckToFhirResources(c, studyId).map((resource) => ({ resource })))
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
