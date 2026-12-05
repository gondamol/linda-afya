import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { useAuth } from '../auth/AuthContext'
import { Layout } from '../components/Layout'
import { Trajectory } from '../components/Trajectory'
import { db } from '../db/db'
import { ageFromDob } from '../db/ids'
import { daysUntil, followupStatus, memberNextFollowup } from '../db/longitudinal'
import { careStage, isBpControlled, isUncontrolledOnTreatment } from '../db/careCascade'
import { hasAnyComplication } from '../db/outcomes'
import { sendMemberSms, type SmsSendResult } from '../db/smsRecall'
import type { CareStage } from '../db/careCascade'
import type { SmsKind } from '../db/types'
import type { StringKey } from '../i18n/strings'
import { deleteAssessment, deleteMember } from '../db/repo'
import { flushSyncQueue } from '../db/sync'
import type { Assessment, DangerSignCheck } from '../db/types'
import type { CombinedRiskLevel } from '../scoring/types'
import { useI18n } from '../i18n/I18nContext'
import { du } from '../i18n/dangerUi'
import { LEVEL_LABELS } from '../i18n/dangerStrings'
import { listDangerChecksByMember } from '../db/dangerChecks'
import { Ico } from '../components/Ico'

const LEVEL_KEY: Record<CombinedRiskLevel, 'combined_low' | 'combined_elevated' | 'combined_high'> = {
  low: 'combined_low',
  elevated: 'combined_elevated',
  high: 'combined_high',
}
const LEVEL_PILL: Record<CombinedRiskLevel, string> = {
  low: 'bg-risk-low text-risk-on-low',
  elevated: 'bg-risk-high text-risk-on-high',
  high: 'bg-risk-urgent text-risk-on-urgent',
}

export function MemberDetail() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { memberId = '' } = useParams()

  const data = useLiveQuery(async () => {
    const member = await db.members.get(memberId)
    if (!member) return null
    const pii = await db.memberPii.get(memberId)
    const assessments = await db.assessments
      .where('member_id')
      .equals(memberId)
      .reverse()
      .sortBy('assessment_date')
    const dangerChecks = await listDangerChecksByMember(memberId)
    return { member, pii, assessments, dangerChecks }
  }, [memberId])

  if (data === undefined) return <Layout title={t('loading')}>{t('loading')}</Layout>
  if (data === null) return <Layout title={t('my_members')} onBack={() => navigate('/members')}>—</Layout>

  const { member, pii, assessments, dangerChecks } = data
  // Owner CHP can edit & delete their own; supervisors/admins can delete any.
  const isOwner = user?.id === member.chp_id
  const canEdit = isOwner
  const canDelete = isOwner || user?.role === 'supervisor' || user?.role === 'admin'

  async function onDeleteMember() {
    if (!confirm(t('confirm_delete_member'))) return
    await deleteMember(member.id)
    void flushSyncQueue()
    navigate('/members')
  }

  async function onDeleteAssessment(id: string) {
    if (!confirm(t('confirm_delete_assessment'))) return
    await deleteAssessment(id)
    void flushSyncQueue()
  }

  return (
    <Layout title={member.study_id} onBack={() => navigate('/members')}>
      <div className="card mb-4">
        <div className="flex items-start">
          <div className="flex-1">
            {pii?.name ? <p className="text-lg font-bold">{pii.name}</p> : null}
            <p className="text-sm text-muted">
              {member.study_id} · {t(member.sex === 'male' ? 'male' : 'female')} ·{' '}
              {ageFromDob(member.dob)} {t('q_age').toLowerCase()}
            </p>
            {pii?.phone ? <p className="text-sm text-muted">{pii.phone}</p> : null}
            {pii?.national_id ? (
              <p className="text-sm text-muted">{t('national_id')}: {pii.national_id}</p>
            ) : null}
          </div>
          {canEdit ? (
            <Link to={`/member/${member.id}/edit`} className="min-h-tap font-semibold text-primary-ink">
              <Ico e="✏️" /> {t('edit')}
            </Link>
          ) : null}
        </div>
      </div>

      {isOwner ? (
        <Link
          to={`/danger-check/${member.id}`}
          className="btn mb-4 w-full border-2 border-risk-urgent bg-surface text-risk-urgent-ink"
        >
          <Ico e="🚨" /> {du('start_check', lang)}
        </Link>
      ) : null}

      {dangerChecks.length > 0 ? (
        <section className="mb-4">
          <h3 className="mb-2 font-bold">{du('history', lang)}</h3>
          <ul className="space-y-2">
            {dangerChecks.slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link to={`/referral/${c.id}`} className="card flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${
                      c.level === 'URGENT_REFERRAL'
                        ? 'bg-risk-urgent'
                        : c.level === 'REFER_24H'
                          ? 'bg-risk-high'
                          : 'bg-risk-low'
                    }`}
                  />
                  <span className="flex-1 text-sm">{c.check_date.slice(0, 10)}</span>
                  <span className="text-xs font-semibold text-muted">{LEVEL_LABELS[c.level].title[lang]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <FollowupBanner assessments={assessments} />

      <CareStatus assessments={assessments} dangerChecks={dangerChecks} />

      {isOwner ? (
        <SmsReminders
          memberId={member.id}
          phone={pii?.phone ?? null}
          optIn={pii?.sms_opt_in ?? false}
          needsLinkage={careStage(assessments, dangerChecks) === 'referred'}
        />
      ) : null}

      <Trajectory assessments={assessments} />

      <h3 className="mb-2 font-bold">{t('result_title')}</h3>
      <ul className="space-y-2">
        {assessments.map((a) => (
          <li key={a.id} className="card flex items-center gap-3">
            <div className="flex-1">
              <p className="text-sm text-muted">{a.assessment_date.slice(0, 10)}</p>
              <p className="font-semibold">
                {t('diabetes_risk')}: {a.findrisc_score}/18
              </p>
              <OutcomeBadges assessment={a} />
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${LEVEL_PILL[a.combined_risk_level]}`}>
                {t(LEVEL_KEY[a.combined_risk_level])}
              </span>
              {a.referral_made ? <span className="text-xs text-risk-high-ink">↗ {t('record_referral')}</span> : null}
            </div>
            {canDelete ? (
              <button
                onClick={() => void onDeleteAssessment(a.id)}
                aria-label={t('delete_assessment')}
                className="min-h-tap min-w-tap text-risk-urgent-ink"
              >
                <Ico e="🗑" />
              </button>
            ) : null}
          </li>
        ))}
      </ul>

      <Link to={`/assess/${member.id}`} className="btn-primary mt-6 w-full">
        <Ico e="➕" /> {t('new_assessment')}
      </Link>

      {canDelete ? (
        <button
          onClick={() => void onDeleteMember()}
          className="btn-secondary mt-3 w-full border-risk-urgent text-risk-urgent-ink"
        >
          <Ico e="🗑" /> {t('delete_member')}
        </button>
      ) : null}
    </Layout>
  )
}

/** Shows when the next visit is due, derived from the latest visit's risk level
 *  (or the CHP's explicit override). */
function FollowupBanner({ assessments }: { assessments: Assessment[] }) {
  const { t } = useI18n()
  const next = memberNextFollowup(assessments)
  const status = followupStatus(next)
  if (!next || status === 'none') return null
  const date = next.slice(0, 10)
  const styles: Record<string, string> = {
    overdue: 'bg-risk-urgent text-risk-on-urgent',
    due_soon: 'bg-risk-high text-risk-on-high',
    scheduled: 'bg-canvas text-ink',
  }
  const label =
    status === 'overdue'
      ? t('followup_overdue_by', { n: Math.abs(daysUntil(next)) })
      : status === 'due_soon'
        ? t('followup_due_soon', { date })
        : t('followup_due_on', { date })
  return (
    <div className={`mb-4 rounded-xl px-4 py-3 text-sm font-semibold ${styles[status]}`}>
      <Ico e="🔔" /> {label}
    </div>
  )
}

const CARE_STAGE_KEY: Record<CareStage, StringKey> = {
  screened: 'cascade_screened',
  referred: 'cascade_referred',
  linked: 'cascade_linked',
  treated: 'cascade_treated',
  controlled: 'cascade_controlled',
}

/** Where this person sits in the care cascade, plus an "uncontrolled — review"
 *  warning when they are on treatment but not yet controlled. */
function CareStatus({ assessments, dangerChecks }: { assessments: Assessment[]; dangerChecks: DangerSignCheck[] }) {
  const { t } = useI18n()
  if (assessments.length === 0 && dangerChecks.length === 0) return null
  const stage = careStage(assessments, dangerChecks)
  const uncontrolled = isUncontrolledOnTreatment(assessments)
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between rounded-xl bg-canvas px-4 py-2 text-sm">
        <span className="text-muted">{t('care_stage_label')}</span>
        <span className="font-bold text-primary-ink">{t(CARE_STAGE_KEY[stage])}</span>
      </div>
      {uncontrolled ? (
        <p className="mt-2 rounded-xl bg-risk-urgent px-4 py-3 text-sm font-semibold text-risk-on-urgent">
          <Ico e="⚠" /> {t('control_uncontrolled_banner')}
        </p>
      ) : null}
    </div>
  )
}

const SMS_RESULT_KEY: Record<Exclude<SmsSendResult, { ok: true }>['reason'], StringKey> = {
  cooldown: 'sms_err_cooldown',
  offline: 'sms_err_offline',
  not_configured: 'sms_err_not_configured',
  unauthorized: 'sms_err_unauthorized',
  no_phone: 'sms_err_no_phone',
  error: 'sms_err_error',
}

/** CHP-side SMS reminders for one member. The phone number stays on the device;
 *  sending goes through the stateless relay only with the member's consent. */
function SmsReminders({
  memberId,
  phone,
  optIn,
  needsLinkage,
}: {
  memberId: string
  phone: string | null
  optIn: boolean
  needsLinkage: boolean
}) {
  const { t } = useI18n()
  const [enabled, setEnabled] = useState(optIn)
  const [busy, setBusy] = useState<SmsKind | null>(null)
  const [result, setResult] = useState<{ kind: SmsKind; res: SmsSendResult } | null>(null)

  async function toggle(v: boolean) {
    setEnabled(v)
    await db.memberPii.update(memberId, {
      sms_opt_in: v,
      sms_opt_in_at: v ? new Date().toISOString() : null,
    })
  }

  async function send(kind: SmsKind, msgKey: StringKey) {
    setBusy(kind)
    setResult(null)
    const res = await sendMemberSms({ memberId, phone, kind, message: t(msgKey) })
    setResult({ kind, res })
    setBusy(null)
  }

  const buttons: { kind: SmsKind; labelKey: StringKey; msgKey: StringKey }[] = [
    { kind: 'rescreen', labelKey: 'sms_send_rescreen', msgKey: 'sms_msg_rescreen' },
    { kind: 'clinic', labelKey: 'sms_send_clinic', msgKey: 'sms_msg_clinic' },
    ...(needsLinkage
      ? [{ kind: 'linkage' as SmsKind, labelKey: 'sms_send_linkage' as StringKey, msgKey: 'sms_msg_linkage' as StringKey }]
      : []),
  ]

  return (
    <div className="card mb-4">
      <h3 className="mb-1 font-bold"><Ico e="📲" /> {t('sms_section')}</h3>
      {!phone ? (
        <p className="text-sm text-muted">{t('sms_err_no_phone')}</p>
      ) : (
        <>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-6 w-6"
              checked={enabled}
              onChange={(e) => void toggle(e.target.checked)}
            />
            <span className="text-sm font-semibold">{t('sms_optin_label')}</span>
          </label>
          <p className="mt-1 text-xs text-muted">{t('sms_optin_hint')}</p>
          {enabled ? (
            <div className="mt-3 space-y-2">
              {buttons.map((b) => (
                <button
                  key={b.kind}
                  type="button"
                  className="btn-secondary w-full"
                  disabled={busy !== null}
                  onClick={() => void send(b.kind, b.msgKey)}
                >
                  {busy === b.kind ? t('sms_sending') : t(b.labelKey)}
                </button>
              ))}
              {result ? (
                <p
                  className={`text-sm font-semibold ${
                    result.res.ok ? 'text-risk-low-ink' : 'text-risk-high-ink'
                  }`}
                >
                  {result.res.ok ? t('sms_sent') : t(SMS_RESULT_KEY[result.res.reason])}
                </p>
              ) : null}
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}

/** Compact clinical-outcome chips for a single visit. */
function OutcomeBadges({ assessment }: { assessment: Assessment }) {
  const { t } = useI18n()
  const o = assessment.outcomes
  if (!o) return null
  const chips: { key: string; label: string; cls: string }[] = []
  if (o.confirmedDiabetes) chips.push({ key: 'dm', label: t('badge_dm'), cls: 'bg-primary-soft text-primary-ink' })
  if (o.confirmedHypertension)
    chips.push({ key: 'htn', label: t('badge_htn'), cls: 'bg-primary-soft text-primary-ink' })
  if (o.referralCompleted)
    chips.push({ key: 'linked', label: t('badge_linked'), cls: 'bg-primary-soft text-primary-ink' })
  // Derived BP control, shown only for someone on BP treatment with a measured BP.
  if (o.onBpMeds) {
    const bp = isBpControlled(assessment)
    if (bp === true) chips.push({ key: 'bpok', label: t('badge_controlled'), cls: 'bg-risk-low/15 text-risk-low-ink' })
    if (bp === false) chips.push({ key: 'bpno', label: t('badge_uncontrolled'), cls: 'bg-risk-urgent/10 text-risk-urgent-ink' })
  }
  if (hasAnyComplication(o.complications))
    chips.push({ key: 'comp', label: t('badge_complication'), cls: 'bg-risk-urgent/10 text-risk-urgent-ink' })
  if (o.diabetesRemission || o.htnRemission)
    chips.push({ key: 'rem', label: t('badge_remission'), cls: 'bg-risk-low/15 text-risk-low-ink' })
  if (chips.length === 0) return null
  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {chips.map((c) => (
        <span key={c.key} className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c.cls}`}>
          {c.label}
        </span>
      ))}
    </div>
  )
}
