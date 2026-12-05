// Printable referral and handover note for one danger-sign check. Built on the
// device from the rules output; the optional "improve wording" step sends only
// the de-identified summary request, and the name/phone are added afterwards
// for display and print only.

import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useAuth } from '../auth/AuthContext'
import { Layout } from '../components/Layout'
import { ReferralBanner } from '../components/danger/ReferralBanner'
import { db } from '../db/db'
import { setReferralOutcome } from '../db/dangerChecks'
import { flushSyncQueue } from '../db/sync'
import { useI18n } from '../i18n/I18nContext'
import { du } from '../i18n/dangerUi'
import { buildReferralNote, noteToText, withIdentity, type ReferralNote } from '../referral/note'
import { polishSummary } from '../referral/polish'
import { Ico } from '../components/Ico'

export function ReferralNoteView() {
  const { lang } = useI18n()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { checkId = '' } = useParams()

  const data = useLiveQuery(async () => {
    const check = await db.dangerChecks.get(checkId)
    if (!check) return null
    const [member, pii, assessment] = await Promise.all([
      db.members.get(check.member_id),
      db.memberPii.get(check.member_id),
      check.assessment_id ? db.assessments.get(check.assessment_id) : Promise.resolve(undefined),
    ])
    return { check, member, pii, assessment: assessment ?? null }
  }, [checkId])

  // A polished summary, kept per language so switching language re-polishes.
  const [polished, setPolished] = useState<{ lang: string; summary: string } | null>(null)
  const [polishMsg, setPolishMsg] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const note: ReferralNote | null = useMemo(() => {
    if (!data) return null
    const base = buildReferralNote({
      lang,
      check: data.check,
      assessment: data.assessment,
      studyId: data.member?.study_id ?? '—',
      chpId: data.check.chp_id,
    })
    const withSummary =
      polished && polished.lang === lang ? { ...base, summary: polished.summary, summarySource: 'llm' as const } : base
    return data.pii ? withIdentity(withSummary, { name: data.pii.name, phone: data.pii.phone ?? null }) : withSummary
  }, [data, lang, polished])

  if (data === undefined) return <Layout title={du('note_title', lang)}>…</Layout>
  if (data === null || !note) return <Layout title={du('note_title', lang)}>{du('not_found', lang)}</Layout>
  const { check } = data

  async function onPolish() {
    if (!data) return
    // Polish the de-identified note (no identity), then identity is re-added above.
    const base = buildReferralNote({ lang, check: data.check, studyId: '', chpId: '' })
    const out = await polishSummary(base, data.check)
    if (out.outcome === 'llm') {
      setPolished({ lang, summary: out.note.summary })
      setPolishMsg(du('polish_llm', lang))
    } else {
      setPolishMsg(du('polish_kept', lang))
    }
  }

  async function onOutcome(outcome: 'reached_care' | 'not_reached') {
    await setReferralOutcome(check.id, outcome)
    void flushSyncQueue()
  }

  async function onCopy() {
    if (!note) return
    try {
      await navigator.clipboard.writeText(noteToText(note))
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const isOwner = user?.id === check.chp_id
  const referred = check.level !== 'HOME_FOLLOW_UP'

  return (
    <Layout title={du('note_title', lang)} onBack={() => navigate(`/member/${check.member_id}`)}>
      <div className="no-print mb-4">
        <ReferralBanner lang={lang} level={check.level} reasons={check.reasons} />
      </div>

      <article className="referral-note card space-y-4" aria-label={note.title}>
        <header>
          <h1 className="text-xl font-extrabold">{note.title}</h1>
          <p className="mt-1 text-lg font-bold">{note.levelTitle}</p>
          <p>{note.levelAction}</p>
        </header>
        <p className="rounded-xl bg-canvas p-3">{note.summary}</p>
        {note.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="border-b font-bold">{s.heading}</h2>
            {s.rows.some((r) => r.label !== '•') ? (
              <dl className="mt-1 text-sm">
                {s.rows
                  .filter((r) => r.label !== '•')
                  .map((r, i) => (
                    <div key={i} className="flex gap-2">
                      <dt className="w-44 flex-shrink-0 text-muted">{r.label}</dt>
                      <dd className="font-semibold">{r.value}</dd>
                    </div>
                  ))}
              </dl>
            ) : null}
            {s.rows.some((r) => r.label === '•') ? (
              <ul className="mt-1 list-disc pl-5 text-sm">
                {s.rows
                  .filter((r) => r.label === '•')
                  .map((r, i) => (
                    <li key={i}>{r.value}</li>
                  ))}
              </ul>
            ) : null}
          </section>
        ))}
        {note.sources.length ? (
          <ul className="list-disc pl-5 text-xs text-muted">
            {note.sources.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        ) : null}
        <p className="text-xs text-muted">{note.disclaimer}</p>
      </article>

      <div className="no-print mt-4 grid grid-cols-2 gap-3">
        <button className="btn-primary" onClick={() => window.print()}><Ico e="🖨" /> {du('print', lang)}</button>
        <button className="btn-secondary" onClick={() => void onCopy()}>
          {copied ? `✓ ${du('copied', lang)}` : du('share', lang)}
        </button>
      </div>
      <button className="btn-secondary no-print mt-3 w-full" onClick={() => void onPolish()}>
        <Ico e="✨" /> {du('polish', lang)}
      </button>
      {polishMsg ? <p className="no-print mt-2 text-sm text-muted" role="status">{polishMsg}</p> : null}

      {referred && isOwner ? (
        <section className="no-print card mt-4">
          <h2 className="font-bold">{du('outcome_q', lang)}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              className={`btn ${check.referral_outcome === 'reached_care' ? 'bg-risk-low text-risk-on-low' : 'border-2 border-risk-low text-risk-low-ink'}`}
              onClick={() => void onOutcome('reached_care')}
            >
              {du('reached', lang)}
            </button>
            <button
              className={`btn ${check.referral_outcome === 'not_reached' ? 'bg-ink text-surface' : 'border-2 border-control text-ink'}`}
              onClick={() => void onOutcome('not_reached')}
            >
              {du('not_reached', lang)}
            </button>
          </div>
          {check.outcome_at ? <p className="mt-2 text-sm text-muted">✓ {du('outcome_saved', lang)}</p> : null}
        </section>
      ) : null}
    </Layout>
  )
}
