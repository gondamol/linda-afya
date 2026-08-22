import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Layout } from '../components/Layout'
import { db } from '../db/db'
import { updateMember } from '../db/repo'
import { useI18n } from '../i18n/I18nContext'
import type { Sex } from '../scoring/types'

export function EditMember() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { memberId = '' } = useParams()
  const wards = useLiveQuery(() => db.wards.toArray(), [], [])

  const [study_id, setStudyId] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [nationalId, setNationalId] = useState('')
  const [dob, setDob] = useState('')
  const [sex, setSex] = useState<Sex | ''>('')
  const [wardId, setWardId] = useState('')
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    void (async () => {
      const m = await db.members.get(memberId)
      const pii = await db.memberPii.get(memberId)
      if (m) {
        setStudyId(m.study_id)
        setDob(m.dob)
        setSex(m.sex)
        setWardId(m.ward_id ?? '')
      }
      if (pii) {
        setName(pii.name)
        setPhone(pii.phone ?? '')
        setNationalId(pii.national_id ?? '')
      }
      setLoaded(true)
    })()
  }, [memberId])

  async function onSave() {
    setBusy(true)
    await updateMember(memberId, {
      study_id: study_id.trim(),
      name,
      phone: phone || null,
      national_id: nationalId || null,
      dob,
      sex: (sex || 'male') as Sex,
      ward_id: wardId || null,
    })
    setBusy(false)
    navigate(`/member/${memberId}`)
  }

  if (!loaded) return <Layout title={t('edit_member')}>{t('loading')}</Layout>

  return (
    <Layout title={t('edit_member')} onBack={() => navigate(`/member/${memberId}`)}>
      <label className="label" htmlFor="sid">{t('study_id')}</label>
      <input id="sid" className="field mb-4" value={study_id} onChange={(e) => setStudyId(e.target.value)} />

      <label className="label" htmlFor="nm">{t('full_name')}</label>
      <input id="nm" className="field mb-4" value={name} onChange={(e) => setName(e.target.value)} />

      <label className="label" htmlFor="ph">{t('phone')}</label>
      <input id="ph" type="tel" className="field mb-4" value={phone} onChange={(e) => setPhone(e.target.value)} />

      <label className="label" htmlFor="nid">{t('national_id')}</label>
      <input id="nid" inputMode="numeric" className="field mb-4" value={nationalId} onChange={(e) => setNationalId(e.target.value)} />

      <label className="label" htmlFor="dob">{t('dob')}</label>
      <input
        id="dob"
        type="date"
        className="field mb-4"
        max={new Date().toISOString().slice(0, 10)}
        value={dob}
        onChange={(e) => setDob(e.target.value)}
      />

      <label className="label" htmlFor="sex">{t('sex')}</label>
      <select id="sex" className="field mb-4" value={sex} onChange={(e) => setSex(e.target.value as Sex)}>
        <option value="male">{t('male')}</option>
        <option value="female">{t('female')}</option>
      </select>

      <label className="label" htmlFor="ward">{t('ward')}</label>
      <select id="ward" className="field" value={wardId} onChange={(e) => setWardId(e.target.value)}>
        <option value="">—</option>
        {wards?.map((w) => (
          <option key={w.id} value={w.id}>{w.name}</option>
        ))}
      </select>

      <button className="btn-primary mt-6 w-full" disabled={busy || !study_id.trim()} onClick={() => void onSave()}>
        {busy ? t('loading') : t('save')}
      </button>
    </Layout>
  )
}
