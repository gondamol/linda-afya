// Offline-first local store (IndexedDB via Dexie). This is the source of
// truth on the device: every assessment is completed and persisted here with
// zero connectivity, then mirrored to Supabase by the sync service.

import Dexie, { type Table } from 'dexie'
import type {
  Assessment,
  CommunityMember,
  DangerSignCheck,
  MemberPii,
  SmsLogRow,
  SyncQueueRow,
  User,
  Ward,
} from './types'
import type { SelfScreen } from './selfScreen'
import { DB_NAME } from '../lib/storageKeys'

export class AfyaDB extends Dexie {
  users!: Table<User, string>
  members!: Table<CommunityMember, string>
  memberPii!: Table<MemberPii, string>
  assessments!: Table<Assessment, string>
  wards!: Table<Ward, string>
  syncQueue!: Table<SyncQueueRow, string>
  /** Public self-screenings — local-only, never synced (consumer self-tracking). */
  selfScreens!: Table<SelfScreen, string>
  /** Local-only log of SMS reminders sent (cooldown/dedupe; no phone numbers). */
  smsLog!: Table<SmsLogRow, string>
  /** Danger-sign checks (synced, de-identified). */
  dangerChecks!: Table<DangerSignCheck, string>

  constructor() {
    super(DB_NAME)
    this.version(1).stores({
      // Only indexed columns are listed; other fields are stored but not indexed.
      users: 'id, phone, role, ward_id',
      members: 'id, study_id, chp_id, ward_id, created_at',
      memberPii: 'member_id', // PII isolated in its own table
      assessments: 'id, member_id, chp_id, assessment_date, combined_risk_level',
      wards: 'id, sub_county, county',
      syncQueue: 'id, synced_at, created_at',
    })
    // v2 adds the public self-screening store (local device only).
    this.version(2).stores({
      selfScreens: 'id, created_at',
    })
    // v3 adds the local-only SMS reminder log (cooldown/dedupe; no PII).
    this.version(3).stores({
      smsLog: 'id, member_id, kind, sent_at',
    })
    // v4 adds danger-sign checks (synced to Supabase danger_sign_checks).
    this.version(4).stores({
      dangerChecks: 'id, member_id, chp_id, check_date, level, referral_outcome',
    })
  }
}

export const db = new AfyaDB()
