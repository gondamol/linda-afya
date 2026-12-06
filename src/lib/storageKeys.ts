// Every on-device and interoperability identifier the app owns, in one place.
//
// These are deliberately fixed literals, NOT derived from src/brand.ts. The
// display name can change freely; changing any value below orphans data that
// is already stored on phones (IndexedDB, localStorage) or breaks the link
// between new and earlier exports (FHIR identifier systems). If one ever has
// to change, ship a migration that copies the old value across.

/** IndexedDB (Dexie) database name. */
export const DB_NAME = 'linda-afya'

/** localStorage keys. */
export const STORAGE_KEYS = {
  /** Signed-in CHP user id (offline session). */
  sessionUid: 'linda-afya:session-uid',
  /** UI language, 'sw' | 'en'. */
  lang: 'linda-afya:lang',
  /** Questions queued for the coach while offline. */
  coachQueue: 'linda-afya:coach-queue',
  /** Public user's biometric profile for the health navigator. */
  bioProfile: 'linda-afya:bio-profile',
  /** Progress through the 30-day lifestyle plan. */
  planProgress: 'linda-afya:plan-progress',
  lessonsDone: 'linda-afya:lessons-done',
  /** Id of the public account last signed in on this phone. Lets the person
   *  keep using the app offline after their online session token expires.
   *  Cleared on sign-out. */
  publicAccount: 'linda-afya:public-account',
  /** Colour theme choice: 'light' | 'dark'. Absent = follow the phone. */
  theme: 'linda-afya:theme',
  /** Research prototype flag: 'on' enables the test-strip reader on this device. */
  labsRdtReader: 'linda-afya:labs:rdt-reader',
  /** Test-strip readings confirmed by a CHP (results only, never images). */
  labsRdtReadings: 'linda-afya:labs:rdt-readings',
} as const

/** FHIR identifier / code systems for exported resources. */
export const FHIR_SYSTEMS = {
  studyId: 'urn:linda-afya:study-id',
  instrument: 'urn:linda-afya:instrument',
  riskFactor: 'urn:linda-afya:risk-factor',
  dangerCheck: 'urn:linda-afya:danger-check',
  dangerSign: 'urn:linda-afya:danger-sign',
  dangerReason: 'urn:linda-afya:danger-reason',
  referralLevel: 'urn:linda-afya:referral-level',
} as const

/** Default domain for the synthetic e-mail addresses behind CHP phone logins
 *  (no mail is ever sent). Overridden by VITE_CHP_EMAIL_DOMAIN. */
export const DEFAULT_CHP_EMAIL_DOMAIN = 'chp.linda-afya.app'

/** Prefix for study ids ("cords") when no ward name is available. */
export const DEFAULT_STUDY_ID_PREFIX = 'LA'
