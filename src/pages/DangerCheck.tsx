// CHP danger-sign check for a registered member. The level shown updates live
// from the deterministic rules; saving stores the check (offline-first) and
// opens the referral note.

import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useAuth } from '../auth/AuthContext'
import { Layout } from '../components/Layout'
import { DangerSignForm } from '../components/danger/DangerSignForm'
import { ReferralBanner } from '../components/danger/ReferralBanner'
import { db } from '../db/db'
import { saveDangerCheck } from '../db/dangerChecks'
import { flushSyncQueue } from '../db/sync'
import { useI18n } from '../i18n/I18nContext'
import { du } from '../i18n/dangerUi'
import { LEVEL_LABELS } from '../i18n/dangerStrings'
import { evaluateDangerSigns } from '../scoring/dangerSigns'
import type { DangerSignInput } from '../scoring/dangerSignTypes'

export function DangerCheck() {
  const { lang } = useI18n()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { memberId = '' } = useParams()
  const member = useLiveQuery(() => db.members.get(memberId), [memberId])
  const latest = useLiveQuery(
    async () =>
      (await db.assessments.where('member_id').equals(memberId).sortBy('assessment_date')).at(-1) ?? null,
    [memberId],
  )

  const [input, setInput] = useState<DangerSignInput>({ signs: {} })
  const [facility, setFacility] = useState('')
  const [busy, setBusy] = useState(false)

  const isMale = member?.sex === 'male'
  const full: DangerSignInput = useMemo(
    () => ({
      ...input,
      sex: member?.sex ?? null,
      pregnancyStatus: isMale ? 'not_applicable' : (input.pregnancyStatus ?? 'unknown'),
      knownDiabetes: latest?.has_dm ?? null,
    }),
    [input, member?.sex, isMale, latest?.has_dm],
  )
  const result = evaluateDangerSigns(full)

  if (member === undefined) return <Layout title={du('check_title', lang)}>…</Layout>
  if (member === null || !user) return <Layout title={du('check_title', lang)}>{du('not_found', lang)}</Layout>

  async function onSave() {
    if (!user || !member) return
    setBusy(true)
    const check = await saveDangerCheck({
      member_id: member.id,
      chp_id: user.id,
      assessment_id: latest?.id ?? null,
      input: full,
      referral_facility: facility.trim() || null,
    })
    void flushSyncQueue()
    navigate(`/referral/${check.id}`, { replace: true })
  }

  return (
    <Layout title={du('check_title', lang)} subtitle={member.study_id} onBack={() => navigate(`/member/${member.id}`)}>
      <p className="mb-4 text-sm text-gray-600">{du('check_intro', lang)}</p>

      {/* Result first when there is a referral, so it is seen without scrolling. */}
      {result.level !== 'HOME_FOLLOW_UP' ? (
        <div className="mb-5">
          <ReferralBanner lang={lang} level={result.level} reasons={result.reasons} />
        </div>
      ) : null}

      <DangerSignForm lang={lang} value={input} onChange={setInput} askPregnancy={!isMale} />

      {result.level !== 'HOME_FOLLOW_UP' ? (
        <>
          <label className="label mt-5" htmlFor="ds-fac">{du('facility', lang)}</label>
          <input id="ds-fac" className="field" maxLength={120} value={facility} onChange={(e) => setFacility(e.target.value)} />
        </>
      ) : null}

      <div className="mt-5">
        <h2 className="mb-2 font-bold">{du('result', lang)}</h2>
        {/* A referral is already shown at the top; repeat only the title here. */}
        {result.level === 'HOME_FOLLOW_UP' ? (
          <ReferralBanner lang={lang} level={result.level} reasons={result.reasons} />
        ) : (
          <p className="font-bold text-risk-urgent-ink">{LEVEL_LABELS[result.level].title[lang]}</p>
        )}
      </div>

      <button className="btn-primary mt-5 w-full" disabled={busy} onClick={() => void onSave()}>
        {busy ? du('saving', lang) : du('save', lang)}
      </button>
    </Layout>
  )
}
