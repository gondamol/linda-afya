// Bilingual string table (English + Swahili). All user-facing text lives here
// — components never hardcode display strings (Constraint 4). Swahili (sw) is
// the default for the CHP/patient-facing UI; English (en) is available via the
// language toggle for supervisors/researchers.

import { BRAND } from '../brand'

export type Lang = 'sw' | 'en'

type Entry = { en: string; sw: string }

export const STRINGS = {
  app_name: { en: BRAND.name, sw: BRAND.name },
  app_tagline: {
    en: 'Cardiometabolic & NCD Screening, Health Coach & CHP Field App',
    sw: 'Uchunguzi wa Moyo, Kisukari, Kocha wa Afya na Huduma za CHP',
  },

  // --- Language / generic ---
  lang_swahili: { en: 'Kiswahili', sw: 'Kiswahili' },
  lang_english: { en: 'English', sw: 'Kiingereza' },
  next: { en: 'Next', sw: 'Endelea' },
  back: { en: 'Back', sw: 'Rudi' },
  save: { en: 'Save', sw: 'Hifadhi' },
  cancel: { en: 'Cancel', sw: 'Ghairi' },
  yes: { en: 'Yes', sw: 'Ndiyo' },
  no: { en: 'No', sw: 'Hapana' },
  male: { en: 'Male', sw: 'Mwanaume' },
  female: { en: 'Female', sw: 'Mwanamke' },
  required: { en: 'This field is required', sw: 'Sehemu hii inahitajika' },
  loading: { en: 'Loading…', sw: 'Inapakia…' },

  // --- Auth ---
  login_title: { en: 'Sign in', sw: 'Ingia' },
  phone: { en: 'Phone number', sw: 'Nambari ya simu' },
  pin: { en: 'PIN', sw: 'PIN' },
  login_btn: { en: 'Sign in', sw: 'Ingia' },
  logout: { en: 'Sign out', sw: 'Toka' },
  register_title: { en: 'Create CHP account', sw: 'Fungua akaunti ya CHP' },
  register_link: { en: 'New CHP? Create an account', sw: 'CHP mpya? Fungua akaunti' },
  have_account: { en: 'Have an account? Sign in', sw: 'Una akaunti? Ingia' },
  full_name: { en: 'Full name', sw: 'Jina kamili' },
  ward: { en: 'Ward', sw: 'Wadi' },
  role: { en: 'Role', sw: 'Wajibu' },
  role_chp: { en: 'Community Health Promoter', sw: 'Mhudumu wa Afya (CHP)' },
  role_supervisor: { en: 'Supervisor', sw: 'Msimamizi' },
  create_account_btn: { en: 'Create account', sw: 'Fungua akaunti' },
  login_failed: { en: 'Wrong phone number or PIN', sw: 'Nambari ya simu au PIN si sahihi' },
  phone_taken: { en: 'That phone number is already registered', sw: 'Nambari hiyo tayari imesajiliwa' },
  pin_hint: { en: 'Choose a 4-digit PIN', sw: 'Chagua PIN ya tarakimu 4' },
  demo_try: { en: 'Try the demo', sw: 'Jaribu onyesho' },
  demo_as_chp: { en: 'Enter as CHP', sw: 'Ingia kama CHP' },
  demo_as_supervisor: { en: 'Enter as Supervisor', sw: 'Ingia kama Msimamizi' },
  demo_hint: {
    en: 'Loaded with sample community members and screenings.',
    sw: 'Imejaa mfano wa wanajamii na uchunguzi.',
  },

  // --- Navigation ---
  nav_home: { en: 'Home', sw: 'Nyumbani' },
  nav_members: { en: 'People', sw: 'Watu' },
  nav_screen: { en: 'Screen', sw: 'Pima' },
  nav_learn: { en: 'Learn', sw: 'Jifunze' },
  nav_more: { en: 'More', sw: 'Zaidi' },

  // --- Dashboard ---
  dashboard: { en: 'Home', sw: 'Nyumbani' },
  today: { en: 'Today', sw: 'Leo' },
  this_week: { en: 'This week', sw: 'Wiki hii' },
  recent_screenings: { en: 'Recent screenings', sw: 'Uchunguzi wa hivi karibuni' },
  view_all: { en: 'View all', sw: 'Ona yote' },
  quick_actions: { en: 'Quick actions', sw: 'Vitendo vya haraka' },
  learn_explore: { en: 'Learn & educate', sw: 'Jifunze na fundisha' },
  profile: { en: 'Profile', sw: 'Wasifu' },
  about: { en: 'About', sw: 'Kuhusu' },
  about_text: {
    en: 'Linda Afya helps Community Health Promoters screen, educate, and follow community members for diabetes and hypertension risk — offline-first.',
    sw: 'Linda Afya husaidia Wahudumu wa Afya kuchunguza, kufundisha, na kufuatilia wanajamii kuhusu hatari ya kisukari na shinikizo la damu — bila kuhitaji intaneti.',
  },
  data_privacy: { en: 'Data & privacy', sw: 'Data na faragha' },
  privacy_text: {
    en: 'Names and phone numbers are stored only on this device and never appear in exports or AI requests. Exports use study IDs only.',
    sw: 'Majina na nambari za simu huhifadhiwa kwenye kifaa hiki pekee na hayaonekani kwenye mauzo wala maombi ya AI. Mauzo hutumia nambari za utafiti pekee.',
  },
  welcome: { en: 'Welcome, {name}', sw: 'Karibu, {name}' },
  new_assessment: { en: 'New screening', sw: 'Uchunguzi mpya' },
  my_members: { en: 'My community members', sw: 'Wanajamii wangu' },
  members_count: { en: '{n} members', sw: 'Wanajamii {n}' },
  no_members: { en: 'No community members yet', sw: 'Hakuna wanajamii bado' },
  supervisor_view: { en: 'Supervisor dashboard', sw: 'Dashibodi ya msimamizi' },
  pending_sync: { en: '{n} waiting to sync', sw: '{n} zinasubiri kupakiwa' },
  all_synced: { en: 'All data synced', sw: 'Data zote zimepakiwa' },
  offline: { en: 'Offline', sw: 'Nje ya mtandao' },
  online: { en: 'Online', sw: 'Mtandaoni' },
  sync_now: { en: 'Sync now', sw: 'Pakia sasa' },
  cloud_sync: { en: 'Cloud sync', sw: 'Upakiaji wa wingu' },
  cloud_not_configured: { en: 'Cloud sync is not set up on this build.', sw: 'Upakiaji wa wingu haujawekwa kwenye toleo hili.' },
  cloud_offline_msg: { en: 'Offline — will sync when connected.', sw: 'Nje ya mtandao — itapakia ikiunganishwa.' },
  cloud_not_signed_in: {
    en: 'Not signed in to cloud. Make sure "Confirm email" is OFF in Supabase Auth.',
    sw: 'Hujaingia kwenye wingu. Hakikisha "Confirm email" imezimwa kwenye Supabase Auth.',
  },
  cloud_signed_in: { en: 'Connected to cloud.', sw: 'Imeunganishwa na wingu.' },
  cloud_pushed_n: { en: 'Pushed {n} record(s).', sw: 'Imepakia rekodi {n}.' },
  cloud_up_to_date: { en: 'Everything is synced.', sw: 'Kila kitu kimepakiwa.' },
  cloud_error_msg: { en: 'Sync error: {msg}', sw: 'Hitilafu ya upakiaji: {msg}' },

  // --- Find / repeat-visit gate ---
  find_person: { en: 'Find or add a person', sw: 'Tafuta au ongeza mtu' },
  find_intro: {
    en: 'Search by cord, name, phone, or national ID. Found them? Open to add a new visit. New person? Register below.',
    sw: 'Tafuta kwa kodi, jina, simu, au kitambulisho. Umempata? Fungua kuongeza ziara mpya. Mtu mpya? Sajili hapa chini.',
  },
  search_any_id: {
    en: 'Cord, name, phone, or national ID…',
    sw: 'Kodi, jina, simu, au kitambulisho…',
  },
  existing_person: { en: 'Existing person', sw: 'Mtu aliyepo' },
  no_match: {
    en: 'No match. Register a new person below.',
    sw: 'Hakuna anayelingana. Sajili mtu mpya hapa chini.',
  },
  register_new_person: { en: 'Register new person', sw: 'Sajili mtu mpya' },

  // --- Member registration ---
  register_member: { en: 'Register community member', sw: 'Sajili mwanajamii' },
  study_id: { en: 'Study ID', sw: 'Nambari ya utafiti' },
  national_id: { en: 'National ID', sw: 'Kitambulisho cha taifa' },
  regenerate: { en: 'New', sw: 'Mpya' },
  interview_time: { en: 'Interview date & time', sw: 'Tarehe na saa ya mahojiano' },
  interview_time_hint: {
    en: 'Defaults to now. Change it if you are entering a visit done earlier.',
    sw: 'Imewekwa sasa. Ibadilishe ikiwa unaingiza ziara iliyofanyika awali.',
  },
  dob: { en: 'Date of birth', sw: 'Tarehe ya kuzaliwa' },
  sex: { en: 'Sex', sw: 'Jinsia' },
  consent_title: { en: 'Consent', sw: 'Ridhaa' },
  consent_text: {
    en: 'The community member has been informed about this screening and consents to participate.',
    sw: 'Mwanajamii amejulishwa kuhusu uchunguzi huu na amekubali kushiriki.',
  },
  consent_required: { en: 'Consent is required before screening', sw: 'Ridhaa inahitajika kabla ya uchunguzi' },
  capture_gps: { en: 'Capture location (GPS)', sw: 'Rekodi eneo (GPS)' },
  gps_captured: { en: 'Location captured', sw: 'Eneo limerekodiwa' },

  // --- FINDRISC form ---
  findrisc_title: { en: 'Diabetes risk (FINDRISC)', sw: 'Hatari ya kisukari (FINDRISC)' },
  q_age: { en: 'Age (years)', sw: 'Umri (miaka)' },
  q_weight: { en: 'Weight (kg)', sw: 'Uzito (kg)' },
  q_height: { en: 'Height (cm)', sw: 'Urefu (cm)' },
  q_bmi: { en: 'BMI', sw: 'BMI' },
  q_waist: { en: 'Waist circumference (cm)', sw: 'Mzunguko wa kiuno (cm)' },
  q_bp_meds: {
    en: 'Has the person ever taken blood-pressure medication?',
    sw: 'Je, mtu huyu amewahi kutumia dawa ya shinikizo la damu?',
  },
  q_high_glucose: {
    en: 'Has a clinician ever told them they had high blood sugar?',
    sw: 'Je, daktari amewahi kumwambia ana sukari nyingi mwilini?',
  },
  running_score: { en: 'Score so far: {score}', sw: 'Alama hadi sasa: {score}' },

  // --- CVD form ---
  cvd_title: { en: 'Heart & stroke risk (WHO)', sw: 'Hatari ya moyo na kiharusi (WHO)' },
  q_diabetes: { en: 'Does the person have diabetes?', sw: 'Je, mtu huyu ana kisukari?' },
  q_smoker: { en: 'Is the person a current or recent smoker?', sw: 'Je, mtu huyu anavuta sigara sasa au hivi karibuni?' },
  q_sbp: { en: 'Systolic blood pressure (mmHg)', sw: 'Shinikizo la damu la juu (mmHg)' },
  q_has_bp_device: { en: 'Do you have a BP machine?', sw: 'Je, una mashine ya kupima shinikizo?' },
  q_dbp: { en: 'Diastolic blood pressure (mmHg)', sw: 'Shinikizo la damu la chini (mmHg)' },
  cvd_age_caveat: {
    en: 'Risk for age under 40 is estimated using the 40-year band.',
    sw: 'Hatari kwa umri chini ya miaka 40 inakadiriwa kwa kutumia kiwango cha miaka 40.',
  },

  // --- HTN triage ---
  htn_title: { en: 'Blood pressure', sw: 'Shinikizo la damu' },
  htn_normal: { en: 'Normal', sw: 'Kawaida' },
  htn_elevated: { en: 'Elevated', sw: 'Imepanda kidogo' },
  htn_stage1: { en: 'Stage 1 hypertension', sw: 'Shinikizo hatua ya 1' },
  htn_stage2: { en: 'Stage 2 hypertension', sw: 'Shinikizo hatua ya 2' },
  htn_crisis: { en: 'Hypertensive crisis', sw: 'Dharura ya shinikizo la damu' },
  htn_advice_stage2: {
    en: 'Blood pressure is high. Refer to a health facility to confirm and manage hypertension.',
    sw: 'Shinikizo la damu liko juu. Mpeleke kituo cha afya kuthibitisha na kutibu shinikizo la damu.',
  },
  htn_advice_stage1: {
    en: 'Blood pressure is slightly raised. Give lifestyle advice and recheck within 3 months.',
    sw: 'Shinikizo la damu limepanda kidogo. Toa ushauri wa maisha na pima tena ndani ya miezi 3.',
  },
  bp_confirm_note: {
    en: 'Confirm with a repeat reading on another day.',
    sw: 'Thibitisha kwa kupima tena siku nyingine.',
  },

  // --- Results ---
  result_title: { en: 'Screening result', sw: 'Matokeo ya uchunguzi' },
  diabetes_risk: { en: 'Diabetes risk', sw: 'Hatari ya kisukari' },
  cvd_risk: { en: '10-year heart/stroke risk', sw: 'Hatari ya moyo/kiharusi (miaka 10)' },
  combined_risk: { en: 'Overall risk', sw: 'Hatari kwa ujumla' },
  findrisc_low: { en: 'Low (about 1 in 25 over 10 years)', sw: 'Chini (takriban 1 kati ya 25 kwa miaka 10)' },
  findrisc_slightly_elevated: { en: 'Slightly elevated (1 in 6)', sw: 'Imepanda kidogo (1 kati ya 6)' },
  findrisc_moderate: { en: 'Moderate (1 in 3)', sw: 'Wastani (1 kati ya 3)' },
  findrisc_high: { en: 'High (1 in 2)', sw: 'Juu (1 kati ya 2)' },
  refer_glucose: {
    en: 'Refer for a fasting blood-sugar test.',
    sw: 'Mpeleke kupima sukari ya damu (akiwa hajala).',
  },

  // Combined action messages (the spec's exact Swahili referral text).
  combined_high: { en: 'HIGH RISK', sw: 'HATARI KUBWA' },
  combined_elevated: { en: 'ELEVATED RISK', sw: 'HATARI IMEPANDA' },
  combined_low: { en: 'LOW RISK', sw: 'HATARI NDOGO' },
  action_high: { en: 'Please go to hospital today.', sw: 'Tafadhali nenda hospitali leo.' },
  action_elevated: { en: 'Go to hospital this week.', sw: 'Nenda hospitali wiki hii.' },
  action_low: {
    en: 'Give lifestyle advice and reassess in 12 months.',
    sw: 'Toa ushauri wa maisha na pima tena baada ya miezi 12.',
  },
  crisis_warning: {
    en: 'BP very high — refer to hospital immediately.',
    sw: 'Shinikizo la damu liko juu sana — mpeleke hospitali mara moja.',
  },

  edit: { en: 'Edit', sw: 'Hariri' },
  edit_member: { en: 'Edit details', sw: 'Hariri maelezo' },
  delete: { en: 'Delete', sw: 'Futa' },
  delete_member: { en: 'Delete this member', sw: 'Futa mwanajamii huyu' },
  delete_assessment: { en: 'Delete this screening', sw: 'Futa uchunguzi huu' },
  confirm_delete_member: {
    en: 'Delete this member and all their screenings? This cannot be undone.',
    sw: 'Futa mwanajamii huyu na uchunguzi wake wote? Haiwezi kutenduliwa.',
  },
  confirm_delete_assessment: {
    en: 'Delete this screening? This cannot be undone.',
    sw: 'Futa uchunguzi huu? Haiwezi kutenduliwa.',
  },
  saved_changes: { en: 'Changes saved', sw: 'Mabadiliko yamehifadhiwa' },

  record_referral: { en: 'Record referral', sw: 'Rekodi rufaa' },
  referral_facility: { en: 'Referral facility', sw: 'Kituo cha rufaa' },
  finish: { en: 'Finish & save', sw: 'Maliza na hifadhi' },
  saved_ok: { en: 'Screening saved', sw: 'Uchunguzi umehifadhiwa' },

  // --- Supervisor ---
  sup_total_screened: { en: 'Total screened', sw: 'Jumla waliochunguzwa' },
  sup_high_risk: { en: 'High risk', sw: 'Hatari kubwa' },
  sup_elevated_risk: { en: 'Elevated risk', sw: 'Hatari imepanda' },
  sup_referrals: { en: 'Referrals made', sw: 'Rufaa zilizotolewa' },
  sup_by_ward: { en: 'By ward', sw: 'Kwa wadi' },
  export_csv: { en: 'Export CSV (de-identified)', sw: 'Hamisha CSV (bila vitambulisho)' },
  export_fhir: { en: 'Export FHIR bundle', sw: 'Hamisha kifurushi cha FHIR' },
  export_fhir_hint: {
    en: 'FHIR R4 (study ID only) — for eCHIS / DHIS2 / health-record integration.',
    sw: 'FHIR R4 (kitambulisho cha utafiti pekee) — kwa muunganisho wa eCHIS / DHIS2 / rekodi za afya.',
  },
  active_chps: { en: 'Active CHPs', sw: 'CHP wanaofanya kazi' },

  // --- DHIS2 / KHIS aggregate reporting (counts per ward only — no PII) ---
  dhis2_push: { en: 'Push to KHIS (aggregate)', sw: 'Tuma KHIS (jumla)' },
  dhis2_push_hint: {
    en: 'Sends de-identified counts per ward to DHIS2/KHIS — no names or per-person data.',
    sw: 'Hutuma idadi za jumla kwa kila wadi kwa DHIS2/KHIS — bila majina wala data ya mtu binafsi.',
  },
  dhis2_pushed: { en: 'Sent to KHIS ✓', sw: 'Imetumwa KHIS ✓' },
  dhis2_err_offline: { en: 'Go online to push to KHIS', sw: 'Unganisha intaneti kutuma KHIS' },
  dhis2_err_not_configured: { en: 'KHIS/DHIS2 is not enabled on this build', sw: 'KHIS/DHIS2 haijawashwa kwenye toleo hili' },
  dhis2_err_unauthorized: { en: 'Sign in to cloud to push to KHIS', sw: 'Ingia kwenye wingu kutuma KHIS' },
  dhis2_err_empty: { en: 'No data to send yet', sw: 'Hakuna data ya kutuma bado' },
  dhis2_err_error: { en: 'Could not push to KHIS', sw: 'Imeshindwa kutuma KHIS' },

  // --- SMS reminders (CHP-side; phone stays on the device) ---
  sms_section: { en: 'SMS reminders', sw: 'Vikumbusho vya SMS' },
  sms_optin_label: {
    en: 'Member consents to SMS reminders',
    sw: 'Mwanajamii amekubali vikumbusho vya SMS',
  },
  sms_optin_hint: {
    en: 'The phone number stays on this device. Reminders are sent only with consent.',
    sw: 'Nambari ya simu inabaki kwenye kifaa hiki. Vikumbusho hutumwa kwa ridhaa pekee.',
  },
  sms_send_rescreen: { en: 'Send re-screen reminder', sw: 'Tuma kikumbusho cha kupima tena' },
  sms_send_clinic: { en: 'Send clinic-visit reminder', sw: 'Tuma kikumbusho cha kliniki' },
  sms_send_linkage: { en: 'Send "reach the clinic" reminder', sw: 'Tuma kikumbusho cha kufika kliniki' },
  sms_sent: { en: 'Reminder sent ✓', sw: 'Kikumbusho kimetumwa ✓' },
  sms_sending: { en: 'Sending…', sw: 'Inatuma…' },
  sms_err_cooldown: { en: 'Already sent in the last 14 days', sw: 'Tayari kimetumwa katika siku 14' },
  sms_err_offline: { en: 'Go online to send SMS', sw: 'Unganisha intaneti kutuma SMS' },
  sms_err_not_configured: { en: 'SMS is not enabled on this build', sw: 'SMS haijawashwa kwenye toleo hili' },
  sms_err_unauthorized: { en: 'Sign in to cloud to send SMS', sw: 'Ingia kwenye wingu kutuma SMS' },
  sms_err_no_phone: { en: 'No phone number on file', sw: 'Hakuna nambari ya simu' },
  sms_err_error: { en: 'Could not send SMS', sw: 'Imeshindwa kutuma SMS' },
  // The SMS body the recipient receives (kept short; opt-out handled via the CHP).
  sms_msg_rescreen: {
    en: 'Hello from your community health worker. It is time to re-check your health (blood pressure / sugar). Please contact your CHP.',
    sw: 'Habari kutoka kwa mhudumu wa afya. Ni wakati wa kupima afya yako tena (shinikizo / kisukari). Tafadhali wasiliana na CHP wako.',
  },
  sms_msg_clinic: {
    en: 'Hello from your community health worker. Please visit the health facility for your blood pressure / diabetes follow-up.',
    sw: 'Habari kutoka kwa mhudumu wa afya. Tafadhali tembelea kituo cha afya kwa ufuatiliaji wa shinikizo / kisukari.',
  },
  sms_msg_linkage: {
    en: 'Hello from your community health worker. Please make sure you visit the health facility you were referred to.',
    sw: 'Habari kutoka kwa mhudumu wa afya. Tafadhali hakikisha umetembelea kituo cha afya ulipopewa rufaa.',
  },

  // --- Public website (Linda Afya) ---
  site_nav_open_app: { en: 'Open the app', sw: 'Fungua programu' },
  site_nav_home: { en: 'Home', sw: 'Nyumbani' },
  site_nav_approach: { en: 'Approach', sw: 'Mbinu' },
  site_nav_science: { en: 'The science', sw: 'Sayansi' },
  site_nav_team: { en: 'Team', sw: 'Timu' },
  site_nav_insights: { en: 'Insights', sw: 'Takwimu' },
  site_nav_docs: { en: 'Docs', sw: 'Nyaraka' },
  site_nav_app: { en: 'Open the app', sw: 'Fungua programu' },
  // Documentation hub
  docs_title: { en: 'Documentation', sw: 'Nyaraka' },
  docs_intro: {
    en: 'How Linda Afya works — for community health workers, counties, implementers, and developers.',
    sw: 'Jinsi Linda Afya inavyofanya kazi — kwa wahudumu wa afya, kaunti, watekelezaji, na wasanidi.',
  },
  docs_github: { en: 'Source code & technical docs on GitHub', sw: 'Msimbo na nyaraka za kiufundi kwenye GitHub' },
  docs_not_found: { en: 'That documentation page was not found.', sw: 'Ukurasa huo wa nyaraka haukupatikana.' },
  site_nav_github: { en: 'Code (GitHub)', sw: 'Msimbo (GitHub)' },
  site_nav_menu: { en: 'Menu', sw: 'Menyu' },
  site_nav_main: { en: 'Main', sw: 'Kuu' },
  site_skip: { en: 'Skip to content', sw: 'Ruka hadi maudhui' },
  site_cta_screen: { en: 'Try a free self-screen', sw: 'Jaribu kujipima bure' },
  site_cta_science: { en: 'See the evidence', sw: 'Ona ushahidi' },
  site_cta_packages: { en: 'How we scale', sw: 'Jinsi tunavyopanua' },
  site_cta_involved: { en: 'Partner to implement this programme', sw: 'Shirikiana kutekeleza mpango huu' },
  site_cta_fund: { en: 'Fund the programme', sw: 'Fadhili mpango' },
  site_cta_partner: { en: 'Implementing partner', sw: 'Mshirika wa utekelezaji' },
  site_cta_county: { en: 'County MoH', sw: 'Wizara ya kaunti' },
  site_cta_research: { en: 'Research consortium', sw: 'Ushirikiano wa utafiti' },
  site_cta_connect: { en: 'Connect', sw: 'Unganika' },
  site_cta_proposal: { en: 'Request the proposal & budget', sw: 'Omba pendekezo na bajeti' },
  site_packages_title: {
    en: 'Three fundable work packages',
    sw: 'Vifurushi vitatu vinavyoweza kufadhiliwa',
  },
  site_cross_title: {
    en: 'Gender, climate & sustainability — by design',
    sw: 'Jinsia, hali ya hewa na uendelevu — kwa muundo',
  },
  site_research_title: {
    en: 'Evidence we will generate (not just an app)',
    sw: 'Ushahidi tutakaouzalisha (si programu tu)',
  },
  site_stats_title: { en: 'The problem in numbers', sw: 'Tatizo kwa namba' },
  site_evidence_title: { en: 'The evidence base we build on', sw: 'Msingi wa ushahidi tunaotumia' },
  site_evidence_more: { en: 'See all the evidence', sw: 'Ona ushahidi wote' },
  site_for_chps: { en: 'CHP app login →', sw: 'Kuingia programu ya CHP →' },
  site_cta_docs: { en: 'Read the docs', sw: 'Soma nyaraka' },
  site_contact: { en: 'Talk to us', sw: 'Wasiliana nasi' },
  site_source_label: { en: 'Source', sw: 'Chanzo' },
  site_seeking: {
    en: 'A programme seeking funding to implement, validate and scale.',
    sw: 'Mpango unaotafuta ufadhili wa kutekeleza, kuthibitisha na kupanua.',
  },
  site_footer_opensource: { en: 'Open source on GitHub', sw: 'Msimbo wa wazi kwenye GitHub' },
  // Landing: track record, theory-of-change teaser, funder alignment
  site_track_title: { en: 'A team already in the field', sw: 'Timu iliyopo nyanjani tayari' },
  site_track_link: { en: 'Meet the team & see our work', sw: 'Kutana na timu na uone kazi yetu' },
  site_toc_teaser: {
    en: 'See exactly how a routine community visit becomes measurable prevention — and how we plan to prove it, from feasibility to trials.',
    sw: 'Ona hasa jinsi ziara ya kawaida ya jamii inavyokuwa kinga inayopimika — na jinsi tunavyopanga kuithibitisha, kutoka uwezekano hadi majaribio.',
  },
  site_toc_link: { en: 'See the Theory of Change', sw: 'Ona Nadharia ya Mabadiliko' },
  site_alignment_title: {
    en: 'How this aligns with global & national priorities',
    sw: 'Jinsi hii inavyolingana na vipaumbele vya kimataifa na kitaifa',
  },

  // --- Approach / Theory of Change page ---
  approach_kicker: {
    en: 'Theory of Change · VLIR-aligned',
    sw: 'Nadharia ya Mabadiliko · Kulingana na VLIR',
  },
  approach_title: { en: 'Theory of Change', sw: 'Nadharia ya Mabadiliko' },
  approach_intro: {
    en: 'Why this programme is needed, how a community visit becomes prevention, and the staged path by which we build fundable evidence — from pilot to trial-ready cohort.',
    sw: 'Kwa nini mpango huu unahitajika, jinsi ziara ya jamii inavyokuwa kinga, na njia ya hatua ya kujenga ushahidi unaoweza kufadhiliwa — kutoka majaribio hadi kundi tayari kwa jaribio.',
  },
  approach_pathways_title: { en: 'Four pathways of change', sw: 'Njia nne za mabadiliko' },
  approach_pathways_intro: {
    en: 'The dream is reached along four reinforcing pathways. Each is a distinct, testable line of change — find the missed, control and follow up, calibrate the tools, inform policy.',
    sw: 'Ndoto hufikiwa kupitia njia nne zinazoimarishana. Kila moja ni mstari tofauti, unaoweza kupimwa — pata waliokoswa, dhibiti na fuatilia, rekebisha vipimo, ongoza sera.',
  },
  approach_ladder_title: { en: 'From idea to evidence: the staged ladder', sw: 'Kutoka wazo hadi ushahidi: ngazi ya hatua' },
  approach_trial_tag: { en: 'Trial', sw: 'Jaribio' },
  approach_ladder_note: {
    en: 'Discipline first: the platform screens and refers — it does not diagnose. Any remission work is on early type 2 diabetes only, under clinician supervision, with lab-confirmed outcomes. We do not claim a validated Kenyan risk score until confirmatory testing and pre-registered analysis are in the protocol.',
    sw: 'Nidhamu kwanza: jukwaa huchunguza na kupeleka rufaa — halitambui ugonjwa. Kazi yoyote ya kupona ni kwa kisukari cha awali pekee, chini ya usimamizi wa tabibu, na matokeo yaliyothibitishwa na maabara. Hatudai kipimo cha hatari cha Kenya kilichothibitishwa hadi upimaji wa uthibitisho na uchambuzi uliosajiliwa mapema viwe kwenye itifaki.',
  },
  approach_cta_line: {
    en: 'Want the full proposal, logframe and budget?',
    sw: 'Unahitaji pendekezo kamili, mfumo wa mantiki na bajeti?',
  },

  // --- Team & partners page ---
  team_title: { en: 'The team & partners', sw: 'Timu na washirika' },
  team_intro: {
    en: 'A community-rooted research and delivery team — already published, already trusted on the ground, and backed by an established Belgium–Kenya university partnership.',
    sw: 'Timu ya utafiti na utoaji huduma iliyojikita katika jamii — iliyochapisha tayari, inayoaminika nyanjani, na inayoungwa mkono na ushirikiano imara wa vyuo vikuu wa Ubelgiji–Kenya.',
  },
  team_leads_title: { en: 'Leadership', sw: 'Uongozi' },
  team_wider_title: { en: 'Wider team', sw: 'Timu pana' },
  team_partners_title: { en: 'Partners & institutions', sw: 'Washirika na taasisi' },
  team_partners_intro: {
    en: 'We work through institutions that have already vetted and backed this work — a signal that it is serious, governed, and built to last.',
    sw: 'Tunafanya kazi kupitia taasisi ambazo tayari zimepitia na kuunga mkono kazi hii — ishara kwamba ni ya dhati, inayosimamiwa, na iliyojengwa kudumu.',
  },
  team_pubs_title: { en: 'Published track record', sw: 'Rekodi ya machapisho' },
  team_pubs_intro: {
    en: 'Peer-reviewed studies from our team on NCD primary care in Kisumu County — the field evidence the platform is built to act on.',
    sw: 'Tafiti zilizopitiwa na wenzao kutoka timu yetu kuhusu huduma ya msingi ya magonjwa sugu Kaunti ya Kisumu — ushahidi wa nyanjani ambao jukwaa limejengwa kuufanyia kazi.',
  },
  team_cta_line: { en: 'Interested in partnering or co-funding this work?', sw: 'Una nia ya kushirikiana au kufadhili kazi hii?' },

  // --- Science page ---
  science_title: { en: 'The science', sw: 'Sayansi' },
  science_intro: {
    en: 'Every claim below is tied to a peer-reviewed source. This is a screening and prevention tool, not a diagnosis.',
    sw: 'Kila dai hapa chini limeunganishwa na chanzo kilichopitiwa na wenzao. Hiki ni kifaa cha uchunguzi na kinga, si utambuzi wa ugonjwa.',
  },
  science_source: { en: 'Source', sw: 'Chanzo' },
  science_view_study: { en: 'View study', sw: 'Tazama utafiti' },
  science_opens_new_tab: { en: '(opens in a new tab)', sw: '(hufungua kichupo kipya)' },
  science_more_docs: { en: 'Full documentation & code on GitHub', sw: 'Nyaraka kamili na msimbo kwenye GitHub' },

  // --- Insights dashboard ---
  insights_title: { en: 'Community insights', sw: 'Takwimu za jamii' },
  insights_subtitle: {
    en: 'What community screening reveals — aggregate and de-identified.',
    sw: 'Yale uchunguzi wa jamii unayodhihirisha — kwa jumla na bila vitambulisho.',
  },
  insights_demo_banner: {
    en: 'Illustrative demo figures — not real patient data. Small groups (under 10) are hidden to protect privacy.',
    sw: 'Takwimu za mfano — si data halisi ya wagonjwa. Vikundi vidogo (chini ya 10) vimefichwa kulinda faragha.',
  },
  insights_screened: { en: 'People screened', sw: 'Watu waliochunguzwa' },
  insights_wards: { en: 'Wards', sw: 'Wadi' },
  insights_elevated_pct: { en: 'At elevated risk', sw: 'Wenye hatari ya wastani' },
  insights_high_pct: { en: 'At high risk', sw: 'Wenye hatari kubwa' },
  insights_remission: { en: 'Reached remission', sw: 'Waliopona' },
  insights_risk_dist: { en: 'Risk distribution', sw: 'Mgawanyo wa hatari' },
  insights_cascade_title: { en: 'Care cascade', sw: 'Mtiririko wa huduma' },
  insights_bp_control: { en: 'Blood-pressure control rate', sw: 'Kiwango cha udhibiti wa shinikizo' },
  insights_by_ward: { en: 'By ward', sw: 'Kwa wadi' },
  insights_suppressed: { en: 'Hidden (small group)', sw: 'Imefichwa (kikundi kidogo)' },
  insights_high_share: { en: 'high risk', sw: 'hatari kubwa' },
  insights_live_note: {
    en: 'Live community data — aggregate and de-identified. Small groups (under 10) are hidden.',
    sw: 'Data halisi ya jamii — kwa jumla na bila vitambulisho. Vikundi vidogo (chini ya 10) vimefichwa.',
  },

  // --- Consumer SMS reminders (public self-screen accounts) ---
  sms_consumer_title: { en: 'SMS reminders', sw: 'Vikumbusho vya SMS' },
  sms_consumer_hint: {
    en: 'Get a text message when it is time to screen again. Reply STOP anytime to opt out.',
    sw: 'Pokea ujumbe wa SMS wakati wa kupima tena. Jibu ACHA wakati wowote kuacha.',
  },
  sms_consumer_phone: { en: 'Phone number', sw: 'Nambari ya simu' },
  sms_consumer_save: { en: 'Turn on SMS reminders', sw: 'Washa vikumbusho vya SMS' },
  sms_consumer_on: { en: 'SMS reminders are on', sw: 'Vikumbusho vya SMS vimewashwa' },
  sms_consumer_off: { en: 'Turn off', sw: 'Zima' },
  sms_consumer_saved: { en: 'Saved ✓', sw: 'Imehifadhiwa ✓' },
  sms_consumer_invalid: { en: 'Enter a valid phone number', sw: 'Weka nambari sahihi ya simu' },
  sms_consumer_unavailable: { en: 'SMS is not enabled on this build', sw: 'SMS haijawashwa kwenye toleo hili' },

  // --- Lifestyle & context (comprehensive risk factors) ---
  lifestyle_title: { en: 'Lifestyle & context', sw: 'Maisha na mazingira' },
  lifestyle_subtitle: {
    en: 'Optional — capture what the visit allows. Builds a fuller risk picture over time.',
    sw: 'Si lazima — jaza unavyoweza. Hujenga taswira kamili ya hatari kadiri muda unavyopita.',
  },
  rf_diet_heading: { en: 'Diet', sw: 'Lishe' },
  rf_activity_heading: { en: 'Physical activity', sw: 'Mazoezi ya mwili' },
  rf_substances_heading: { en: 'Tobacco & alcohol', sw: 'Tumbaku na pombe' },
  rf_social_heading: { en: 'Social & economic', sw: 'Kijamii na kiuchumi' },
  rf_residence_heading: { en: 'Residence & mobility', sw: 'Makazi na uhamiaji' },
  rf_fruitveg: { en: 'Eats fruit/vegetables every day?', sw: 'Anakula matunda/mboga kila siku?' },
  rf_sugary: { en: 'Sugary drinks (soda, juice)', sw: 'Vinywaji vya sukari (soda, juisi)' },
  rf_salt: { en: 'Often adds salt or eats salty food?', sw: 'Mara nyingi anaongeza chumvi au kula chakula chenye chumvi?' },
  rf_fried: { en: 'Fried / processed food', sw: 'Chakula cha kukaanga / kilichosindikwa' },
  rf_activity_q: { en: 'Active ≥30 min on most days?', sw: 'Anafanya mazoezi ≥dakika 30 siku nyingi?' },
  rf_alcohol: { en: 'Alcohol use', sw: 'Matumizi ya pombe' },
  rf_tobacco: { en: 'Tobacco use', sw: 'Matumizi ya tumbaku' },
  rf_education: { en: 'Education', sw: 'Elimu' },
  rf_income: { en: 'Income level', sw: 'Kiwango cha kipato' },
  rf_insurance: { en: 'Health insurance', sw: 'Bima ya afya' },
  rf_foodsec: { en: 'Food security', sw: 'Uhakika wa chakula' },
  rf_residence_now: { en: 'Where they live now', sw: 'Wanapoishi sasa' },
  rf_born: { en: 'Where they grew up', sw: 'Walipokulia' },
  // shared option labels
  opt_select: { en: '—', sw: '—' },
  opt_none: { en: 'None', sw: 'Hakuna' },
  opt_sometimes: { en: 'Sometimes', sw: 'Mara kwa mara' },
  opt_daily: { en: 'Daily', sw: 'Kila siku' },
  opt_rarely: { en: 'Rarely', sw: 'Mara chache' },
  opt_weekly: { en: 'Weekly', sw: 'Kila wiki' },
  opt_occasional: { en: 'Occasional', sw: 'Mara chache' },
  opt_cigarettes: { en: 'Cigarettes', sw: 'Sigara' },
  opt_smokeless: { en: 'Smokeless (chew/snuff)', sw: 'Isiyovuta (kutafuna/ugoro)' },
  opt_other: { en: 'Other', sw: 'Nyingine' },
  edu_primary: { en: 'Primary', sw: 'Msingi' },
  edu_secondary: { en: 'Secondary', sw: 'Sekondari' },
  edu_tertiary: { en: 'Tertiary', sw: 'Chuo' },
  inc_low: { en: 'Low', sw: 'Chini' },
  inc_middle: { en: 'Middle', sw: 'Wastani' },
  inc_high: { en: 'High', sw: 'Juu' },
  ins_sha: { en: 'SHA / SHIF', sw: 'SHA / SHIF' },
  ins_private: { en: 'Private', sw: 'Binafsi' },
  fs_secure: { en: 'Secure', sw: 'Uhakika' },
  fs_insecure: { en: 'Insecure', sw: 'Hakuna uhakika' },
  set_rural: { en: 'Rural', sw: 'Kijijini' },
  set_periurban: { en: 'Peri-urban', sw: 'Pembezoni mwa mji' },
  set_urban: { en: 'Urban', sw: 'Mjini' },

  // --- Adaptive guidance (AI core) ---
  guidance_title: { en: 'Personalised guidance', sw: 'Ushauri binafsi' },
  guidance_subtitle: {
    en: 'Top actions for this person, based on their answers',
    sw: 'Hatua muhimu kwa mtu huyu, kulingana na majibu yake',
  },
  g_emergency_title: { en: 'Emergency — refer now', sw: 'Dharura — peleka sasa' },
  g_emergency_msg: {
    en: 'Blood pressure is dangerously high. Take the person to a health facility immediately.',
    sw: 'Shinikizo la damu liko juu kupita kiasi. Mpeleke mtu huyu kituo cha afya mara moja.',
  },
  g_refer_today_title: { en: 'Refer today', sw: 'Peleka hospitali leo' },
  g_refer_today_msg: {
    en: 'Overall risk is high. The person should be seen at a health facility today.',
    sw: 'Hatari kwa ujumla iko juu. Mtu huyu aonwe kituo cha afya leo.',
  },
  g_bp_confirm_title: { en: 'Confirm high blood pressure', sw: 'Thibitisha shinikizo la juu' },
  g_bp_confirm_msg: {
    en: 'BP is in the high range. Refer to confirm the diagnosis and start management.',
    sw: 'Shinikizo liko juu. Peleka kuthibitisha na kuanza matibabu.',
  },
  g_glucose_title: { en: 'Get a blood-sugar test', sw: 'Pima sukari ya damu' },
  g_glucose_msg: {
    en: 'Diabetes risk is raised. Refer for a fasting blood-glucose test.',
    sw: 'Hatari ya kisukari imepanda. Peleka kupima sukari ya damu akiwa hajala.',
  },
  g_diabetes_care_title: { en: 'Diabetes care', sw: 'Utunzaji wa kisukari' },
  g_diabetes_care_msg: {
    en: 'Take medicines as prescribed, and check feet and eyes regularly to prevent complications.',
    sw: 'Tumia dawa kama ulivyoelekezwa, na kagua miguu na macho mara kwa mara kuzuia madhara.',
  },
  g_med_adherence_title: { en: 'Take BP medicine daily', sw: 'Tumia dawa ya shinikizo kila siku' },
  g_med_adherence_msg: {
    en: 'Keep taking blood-pressure medicine every day, even when feeling well. Do not stop without advice.',
    sw: 'Endelea kutumia dawa ya shinikizo kila siku, hata ukijihisi mzima. Usiache bila ushauri.',
  },
  g_smoking_title: { en: 'Stop smoking', sw: 'Acha kuvuta sigara' },
  g_smoking_msg: {
    en: 'Quitting tobacco is the single biggest step to lower heart and stroke risk. Ask about support to stop.',
    sw: 'Kuacha tumbaku ni hatua kubwa zaidi ya kupunguza hatari ya moyo na kiharusi. Uliza msaada wa kuacha.',
  },
  g_weight_title: { en: 'Reduce weight', sw: 'Punguza uzito' },
  g_weight_msg: {
    en: 'Losing even 5–10% of body weight greatly lowers diabetes and BP risk. Smaller portions and less sugar help.',
    sw: 'Kupunguza hata 5–10% ya uzito hupunguza sana hatari ya kisukari na shinikizo. Sehemu ndogo za chakula na sukari kidogo husaidia.',
  },
  g_overweight_title: { en: 'Avoid gaining weight', sw: 'Epuka kuongeza uzito' },
  g_overweight_msg: {
    en: 'Weight is a little high. Keep it from rising with healthy food and daily activity.',
    sw: 'Uzito uko juu kidogo. Uzuie usiongezeke kwa chakula bora na mazoezi ya kila siku.',
  },
  g_waist_title: { en: 'Trim the waistline', sw: 'Punguza kiuno' },
  g_waist_msg: {
    en: 'Fat around the waist raises diabetes and heart risk. Daily activity and less sugary/fatty food reduce it.',
    sw: 'Mafuta kiunoni huongeza hatari ya kisukari na moyo. Mazoezi ya kila siku na kupunguza vyakula vya sukari/mafuta husaidia.',
  },
  g_bp_recheck_title: { en: 'Recheck blood pressure', sw: 'Pima shinikizo tena' },
  g_bp_recheck_msg: {
    en: 'BP is slightly raised. Reduce salt, stay active, and recheck within 3 months.',
    sw: 'Shinikizo limepanda kidogo. Punguza chumvi, fanya mazoezi, na pima tena ndani ya miezi 3.',
  },
  g_diet_title: { en: 'Eat healthier', sw: 'Kula chakula bora' },
  g_diet_msg: {
    en: 'Less salt, sugar and fried food; more vegetables, fruit and whole grains.',
    sw: 'Chumvi, sukari na vyakula vya kukaanga kidogo; mboga, matunda na nafaka nzima zaidi.',
  },
  g_activity_title: { en: 'Be active daily', sw: 'Fanya mazoezi kila siku' },
  g_activity_msg: {
    en: 'Aim for about 30 minutes of brisk activity (e.g. walking) most days.',
    sw: 'Lenga dakika 30 za mazoezi (kama kutembea haraka) siku nyingi.',
  },
  g_alcohol_title: { en: 'Cut down on alcohol', sw: 'Punguza pombe' },
  g_alcohol_msg: {
    en: 'Regular alcohol raises blood pressure and weight. Reducing it lowers your risk.',
    sw: 'Pombe ya mara kwa mara huongeza shinikizo la damu na uzito. Kupunguza hupunguza hatari.',
  },
  g_insurance_title: { en: 'Get health cover (SHA)', sw: 'Pata bima ya afya (SHA)' },
  g_insurance_msg: {
    en: 'Ongoing NCD care has costs. Enrolling in SHA helps protect the household from medical bills.',
    sw: 'Matibabu ya magonjwa sugu yana gharama. Kujiunga na SHA husaidia kulinda familia dhidi ya gharama za matibabu.',
  },
  g_followup_title: { en: 'Next check-up', sw: 'Uchunguzi ujao' },
  g_followup_today: { en: 'Follow up today at a health facility.', sw: 'Fuatilia leo kituo cha afya.' },
  g_followup_week: { en: 'Follow up at a health facility this week.', sw: 'Fuatilia kituo cha afya wiki hii.' },
  g_followup_12m: { en: 'Re-screen in 12 months.', sw: 'Pima tena baada ya miezi 12.' },
  // --- AI guidance (LLM layer) ---
  ai_title: { en: 'AI guidance', sw: 'Ushauri wa AI' },
  ai_get: { en: 'Get richer guidance', sw: 'Pata ushauri zaidi' },
  ai_ask_placeholder: { en: 'Ask a question (optional)', sw: 'Uliza swali (si lazima)' },
  ai_loading: { en: 'Thinking…', sw: 'Inafikiri…' },
  ai_offline: {
    en: 'AI guidance needs internet. The advice above applies offline.',
    sw: 'Ushauri wa AI unahitaji intaneti. Ushauri hapo juu unatumika bila intaneti.',
  },
  ai_unavailable: {
    en: 'AI guidance is not available right now. Use the advice above.',
    sw: 'Ushauri wa AI haupatikani sasa. Tumia ushauri hapo juu.',
  },
  ai_disclaimer: {
    en: 'AI-assisted advice for the CHP — not a diagnosis. Always use clinical judgement.',
    sw: 'Ushauri wa AI kwa CHP — si utambuzi wa ugonjwa. Tumia busara ya kitaalamu.',
  },

  g_keepup_title: { en: 'Keep it up', sw: 'Endelea hivyo' },
  g_keepup_msg: {
    en: 'Risk is low — healthy habits are working. Keep eating well and staying active.',
    sw: 'Hatari iko chini — tabia bora zinafanya kazi. Endelea kula vizuri na kufanya mazoezi.',
  },

  // --- Clinical outcomes (longitudinal) ---
  outcomes_title: { en: 'Clinical outcomes', sw: 'Matokeo ya kiafya' },
  outcomes_subtitle: {
    en: 'Optional — record confirmed diagnoses, medicines, complications, or remission. Builds the picture over time.',
    sw: 'Si lazima — rekodi utambuzi uliothibitishwa, dawa, madhara, au kupona. Hujenga taswira kadiri muda unavyopita.',
  },
  oc_diag_heading: { en: 'Confirmed diagnoses', sw: 'Utambuzi uliothibitishwa' },
  oc_confirmed_dm: {
    en: 'Diagnosed with diabetes by a clinician?',
    sw: 'Amegunduliwa na kisukari na daktari?',
  },
  oc_confirmed_htn: {
    en: 'Diagnosed with hypertension by a clinician?',
    sw: 'Amegunduliwa na shinikizo la damu na daktari?',
  },
  oc_meds_heading: { en: 'Medication & adherence', sw: 'Dawa na ufuataji' },
  oc_on_dm_meds: { en: 'On diabetes medication?', sw: 'Anatumia dawa za kisukari?' },
  oc_on_bp_meds: { en: 'On blood-pressure medication?', sw: 'Anatumia dawa za shinikizo?' },
  oc_adherence: { en: 'Takes medicine as prescribed?', sw: 'Anatumia dawa kama alivyoelekezwa?' },
  adh_good: { en: 'Good', sw: 'Vizuri' },
  adh_poor: { en: 'Poor', sw: 'Hafifu' },
  oc_linkage_heading: { en: 'Linkage & control', sw: 'Kufikia huduma na udhibiti' },
  oc_linkage_hint: {
    en: 'Did a prior referral lead to facility care, and is treatment working?',
    sw: 'Je, rufaa ya awali ilimfikisha kituoni, na matibabu yanafanya kazi?',
  },
  oc_referral_completed: { en: 'Reached the referral facility?', sw: 'Alifika kituo cha rufaa?' },
  oc_dm_controlled: {
    en: 'Diabetes controlled (per clinic)?',
    sw: 'Kisukari kimedhibitiwa (kulingana na kliniki)?',
  },
  oc_comp_heading: { en: 'Complications', sw: 'Madhara' },
  oc_comp_hint: { en: 'Tap any that apply.', sw: 'Gusa yanayohusika.' },
  comp_renal: { en: 'Kidney', sw: 'Figo' },
  comp_eye: { en: 'Eyes', sw: 'Macho' },
  comp_foot: { en: 'Foot', sw: 'Mguu' },
  comp_cardiac: { en: 'Heart', sw: 'Moyo' },
  comp_stroke: { en: 'Stroke', sw: 'Kiharusi' },
  oc_remission_heading: { en: 'Remission', sw: 'Kupona' },
  oc_remission_hint: {
    en: 'Mark only if a clinician confirms the condition is in remission.',
    sw: 'Weka alama tu ikiwa daktari amethibitisha hali imepona.',
  },
  oc_dm_remission: { en: 'Diabetes in remission?', sw: 'Kisukari kimepona?' },
  oc_htn_remission: { en: 'Hypertension in remission?', sw: 'Shinikizo limepona?' },

  // --- Follow-up scheduling ---
  next_followup: { en: 'Next follow-up date', sw: 'Tarehe ya ufuatiliaji ujao' },
  followup_hint: {
    en: 'Defaults from the risk level. Change it if a different date is agreed.',
    sw: 'Imewekwa kulingana na kiwango cha hatari. Ibadilishe ikiwa tarehe nyingine imekubaliwa.',
  },
  followup_due_title: { en: 'Follow-ups due', sw: 'Ufuatiliaji unaohitajika' },
  followup_overdue: { en: 'Overdue', sw: 'Imechelewa' },
  followup_due: { en: 'Due soon', sw: 'Inakaribia' },
  followup_overdue_by: { en: 'Overdue by {n} days', sw: 'Imechelewa siku {n}' },
  followup_due_soon: { en: 'Due soon — {date}', sw: 'Inakaribia — {date}' },
  followup_due_on: { en: 'Next visit due {date}', sw: 'Ziara ijayo {date}' },

  // --- Trajectory (trends) ---
  trends_title: { en: 'Trends over time', sw: 'Mwelekeo kwa muda' },
  risk_timeline: { en: 'Risk over visits', sw: 'Hatari kwa kila ziara' },
  trend_findrisc: { en: 'Diabetes score', sw: 'Alama ya kisukari' },
  trend_bmi: { en: 'BMI', sw: 'BMI' },
  trend_sbp: { en: 'Systolic BP', sw: 'Shinikizo la juu' },
  trend_waist: { en: 'Waist (cm)', sw: 'Kiuno (cm)' },
  trend_improved: { en: 'Improving', sw: 'Inaboreka' },
  trend_worsened: { en: 'Worsening', sw: 'Inazidi' },
  trend_stable: { en: 'Stable', sw: 'Imetulia' },

  // --- Outcome badges ---
  badge_dm: { en: 'Diabetes', sw: 'Kisukari' },
  badge_htn: { en: 'Hypertension', sw: 'Shinikizo' },
  badge_remission: { en: 'Remission', sw: 'Amepona' },
  badge_complication: { en: 'Complication', sw: 'Madhara' },
  badge_linked: { en: 'In care', sw: 'Anapata huduma' },
  badge_controlled: { en: 'Controlled', sw: 'Imedhibitiwa' },
  badge_uncontrolled: { en: 'Uncontrolled', sw: 'Haijadhibitiwa' },

  // --- Care cascade (screen → refer → link → treat → control) ---
  cascade_title: { en: 'Care cascade', sw: 'Mtiririko wa huduma' },
  cascade_screened: { en: 'Screened', sw: 'Waliochunguzwa' },
  cascade_referred: { en: 'Referred', sw: 'Waliopewa rufaa' },
  cascade_linked: { en: 'In care', sw: 'Wanaopata huduma' },
  cascade_treated: { en: 'On treatment', sw: 'Wanaotibiwa' },
  cascade_controlled: { en: 'Controlled', sw: 'Waliodhibitiwa' },
  bp_control_rate: { en: 'BP control rate', sw: 'Kiwango cha udhibiti wa shinikizo' },
  care_stage_label: { en: 'Care stage', sw: 'Hatua ya huduma' },
  control_uncontrolled_banner: {
    en: 'On treatment but not yet controlled — review and support.',
    sw: 'Anatibiwa lakini bado haijadhibitiwa — kagua na umsaidie.',
  },
  result_bp_controlled: { en: 'BP controlled', sw: 'Shinikizo limedhibitiwa' },
  result_bp_uncontrolled: { en: 'BP not controlled', sw: 'Shinikizo halijadhibitiwa' },
  dash_confirm_linkage: { en: 'Confirm reached clinic', sw: 'Thibitisha alifika kliniki' },
  dash_uncontrolled: { en: 'Uncontrolled — review', sw: 'Haijadhibitiwa — kagua' },

  // --- Per-condition risk (shared 5-band scale) ---
  risk_lenses_title: { en: 'Risk by condition', sw: 'Hatari kwa kila hali' },
  risk_lenses_subtitle: {
    en: 'A separate level for each — so borderline risk is never missed.',
    sw: 'Kiwango tofauti kwa kila moja — ili hatari ya mpakani isikoswe.',
  },
  band_low: { en: 'Low', sw: 'Chini' },
  band_borderline: { en: 'Borderline', sw: 'Mpakani' },
  band_raised: { en: 'Raised', sw: 'Imepanda' },
  band_high: { en: 'High', sw: 'Juu' },
  band_very_high: { en: 'Very high', sw: 'Juu sana' },
  mode_maintain: { en: 'Maintain', sw: 'Dumisha' },
  mode_improve: { en: 'Improve', sw: 'Boresha' },
  mode_seek_care: { en: 'Seek care', sw: 'Tafuta matibabu' },
  cond_diabetes: { en: 'Diabetes risk', sw: 'Hatari ya kisukari' },
  cond_bp: { en: 'Blood pressure', sw: 'Shinikizo la damu' },
  cond_cvd: { en: 'Heart & stroke (10-yr)', sw: 'Moyo na kiharusi (miaka 10)' },

  // Diabetes (risk of developing T2DM) — explanation + what to do, per band.
  rl_diabetes_low_explain: {
    en: 'Low chance of developing diabetes in the coming years.',
    sw: 'Nafasi ndogo ya kupata kisukari katika miaka ijayo.',
  },
  rl_diabetes_low_do: {
    en: 'Keep a healthy weight, stay active, and eat well to stay low-risk.',
    sw: 'Dumisha uzito mzuri, fanya mazoezi, na kula vizuri ili kubaki na hatari ndogo.',
  },
  rl_diabetes_borderline_explain: {
    en: 'Slightly raised — on the path toward diabetes if nothing changes.',
    sw: 'Imepanda kidogo — njiani kuelekea kisukari kama hakuna kinachobadilika.',
  },
  rl_diabetes_borderline_do: {
    en: 'Cut sugary drinks and refined starch, move 30 min daily, and lose a little weight.',
    sw: 'Punguza vinywaji vya sukari na wanga uliosafishwa, tembea dakika 30 kila siku, na punguza uzito kidogo.',
  },
  rl_diabetes_raised_explain: {
    en: 'Moderate chance of developing diabetes.',
    sw: 'Nafasi ya wastani ya kupata kisukari.',
  },
  rl_diabetes_raised_do: {
    en: 'Make firm diet and activity changes now, and get a blood-sugar test to check.',
    sw: 'Fanya mabadiliko thabiti ya lishe na mazoezi sasa, na pima sukari ya damu.',
  },
  rl_diabetes_high_explain: {
    en: 'High chance of developing diabetes.',
    sw: 'Nafasi kubwa ya kupata kisukari.',
  },
  rl_diabetes_high_do: {
    en: 'Get a fasting blood-sugar test soon, and start serious weight, diet and activity change.',
    sw: 'Pima sukari ya damu (bila kula) hivi karibuni, na anza mabadiliko makubwa ya uzito, lishe na mazoezi.',
  },

  // Blood pressure (HTN) — explanation + what to do, per band.
  rl_bp_low_explain: {
    en: 'Blood pressure is in the normal range.',
    sw: 'Shinikizo la damu liko katika kiwango cha kawaida.',
  },
  rl_bp_low_do: {
    en: 'Keep salt low and stay active to keep it there.',
    sw: 'Punguza chumvi na fanya mazoezi ili libaki hapo.',
  },
  rl_bp_borderline_explain: {
    en: 'Slightly elevated — not yet hypertension, but worth watching.',
    sw: 'Imepanda kidogo — bado si shinikizo la juu, lakini inafaa kufuatiliwa.',
  },
  rl_bp_borderline_do: {
    en: 'Reduce salt and processed food, stay active, and recheck in a few months.',
    sw: 'Punguza chumvi na vyakula vilivyosindikwa, fanya mazoezi, na pima tena baada ya miezi michache.',
  },
  rl_bp_raised_explain: {
    en: 'Stage 1 raised blood pressure.',
    sw: 'Shinikizo la damu hatua ya 1.',
  },
  rl_bp_raised_do: {
    en: 'Lifestyle changes now (salt, weight, activity); recheck within weeks on another day.',
    sw: 'Mabadiliko ya maisha sasa (chumvi, uzito, mazoezi); pima tena ndani ya wiki siku nyingine.',
  },
  rl_bp_high_explain: {
    en: 'Stage 2 high blood pressure.',
    sw: 'Shinikizo la damu hatua ya 2.',
  },
  rl_bp_high_do: {
    en: 'Go to a health facility to confirm and start treatment; take any prescribed medicine daily.',
    sw: 'Nenda kituo cha afya kuthibitisha na kuanza matibabu; tumia dawa ulizoandikiwa kila siku.',
  },
  rl_bp_very_high_explain: {
    en: 'Dangerously high blood pressure (crisis).',
    sw: 'Shinikizo la damu juu kupita kiasi (dharura).',
  },
  rl_bp_very_high_do: {
    en: 'Go to a health facility today — this needs urgent attention.',
    sw: 'Nenda kituo cha afya leo — hii inahitaji uangalizi wa haraka.',
  },

  // CVD (10-year heart attack / stroke) — explanation + what to do, per band.
  rl_cvd_low_explain: {
    en: 'Low 10-year risk of a heart attack or stroke (under 10%).',
    sw: 'Hatari ndogo ya mshtuko wa moyo au kiharusi katika miaka 10 (chini ya 10%).',
  },
  rl_cvd_low_do: {
    en: 'Maintain healthy habits — no tobacco, active, healthy diet.',
    sw: 'Dumisha tabia bora — bila tumbaku, mazoezi, lishe bora.',
  },
  rl_cvd_borderline_explain: {
    en: 'Borderline 10-year heart/stroke risk (10–20%).',
    sw: 'Hatari ya mpakani ya moyo/kiharusi katika miaka 10 (10–20%).',
  },
  rl_cvd_borderline_do: {
    en: 'Stop tobacco, cut salt and unhealthy fats, and stay active to bring it down.',
    sw: 'Acha tumbaku, punguza chumvi na mafuta mabaya, na fanya mazoezi ili kuipunguza.',
  },
  rl_cvd_raised_explain: {
    en: 'Raised 10-year heart/stroke risk (20–30%).',
    sw: 'Hatari iliyopanda ya moyo/kiharusi katika miaka 10 (20–30%).',
  },
  rl_cvd_raised_do: {
    en: 'Address every risk factor now (tobacco, BP, weight) and see a clinician for review.',
    sw: 'Shughulikia kila kichocheo sasa (tumbaku, shinikizo, uzito) na muone daktari kwa ukaguzi.',
  },
  rl_cvd_high_explain: {
    en: 'High 10-year heart/stroke risk (30–40%).',
    sw: 'Hatari kubwa ya moyo/kiharusi katika miaka 10 (30–40%).',
  },
  rl_cvd_high_do: {
    en: 'See a clinician soon — this needs medical management plus lifestyle change.',
    sw: 'Muone daktari hivi karibuni — hii inahitaji matibabu pamoja na mabadiliko ya maisha.',
  },
  rl_cvd_very_high_explain: {
    en: 'Very high 10-year heart/stroke risk (40% or more).',
    sw: 'Hatari kubwa sana ya moyo/kiharusi katika miaka 10 (40% au zaidi).',
  },
  rl_cvd_very_high_do: {
    en: 'Urgent clinical review — start treatment and intensive risk-factor control.',
    sw: 'Ukaguzi wa haraka wa daktari — anza matibabu na udhibiti mkali wa vichocheo.',
  },

  // --- Public self-screening ---
  self_cta_title: { en: 'Check your own risk', sw: 'Pima hatari yako mwenyewe' },
  self_cta_sub: { en: 'Free self-screening — no account needed', sw: 'Uchunguzi wa bure — bila akaunti' },
  self_home_title: { en: 'My health check', sw: 'Uchunguzi wangu wa afya' },
  self_hero_title: { en: 'Know your diabetes & heart risk', sw: 'Jua hatari yako ya kisukari na moyo' },
  self_hero_text: {
    en: 'A 2-minute self-check using the same validated tools health workers use. Your answers stay on your phone.',
    sw: 'Uchunguzi wa dakika 2 ukitumia vifaa vilevile vilivyothibitishwa vinavyotumiwa na wahudumu wa afya. Majibu yako hubaki kwenye simu yako.',
  },
  self_start: { en: 'Start my health check', sw: 'Anza uchunguzi wangu' },
  self_history: { en: 'My past checks', sw: 'Uchunguzi wangu wa awali' },
  self_no_history: { en: 'No checks yet — start your first above.', sw: 'Hakuna uchunguzi bado — anza wa kwanza hapo juu.' },
  self_chp_login: { en: 'Health worker? Sign in', sw: 'Mhudumu wa afya? Ingia' },

  self_screen_title: { en: 'My health check', sw: 'Uchunguzi wangu wa afya' },
  self_screen_intro: {
    en: 'Answer what you can. Weight, height, age and sex are needed; the rest improves accuracy.',
    sw: 'Jibu unavyoweza. Uzito, urefu, umri na jinsia vinahitajika; mengine huboresha usahihi.',
  },
  self_optional: { en: 'optional', sw: 'si lazima' },
  self_know_bp: { en: 'Do you know your blood pressure?', sw: 'Je, unajua shinikizo lako la damu?' },
  self_see_result: { en: 'See my result', sw: 'Ona matokeo yangu' },
  self_privacy_note: {
    en: 'Your answers are stored only on this device and never uploaded.',
    sw: 'Majibu yako huhifadhiwa kwenye kifaa hiki pekee na hayapakiwi.',
  },

  self_result_title: { en: 'My result', sw: 'Matokeo yangu' },
  self_result_for: { en: 'Based on what you entered (age {age})', sw: 'Kwa kuzingatia uliyoweka (umri {age})' },
  self_head_low: { en: "You're doing well", sw: 'Unaendelea vizuri' },
  self_head_borderline: { en: 'Worth watching', sw: 'Inafaa kufuatiliwa' },
  self_head_raised: { en: 'Time to take action', sw: 'Wakati wa kuchukua hatua' },
  self_head_high: { en: 'Please see a clinician', sw: 'Tafadhali muone daktari' },
  self_head_very_high: { en: 'Get medical care now', sw: 'Pata matibabu sasa' },
  self_actions_title: { en: 'What you can do', sw: 'Unachoweza kufanya' },
  self_actions_subtitle: {
    en: 'Practical steps to keep your risk low or bring it down.',
    sw: 'Hatua za vitendo za kudumisha, kuboresha au kupunguza hatari yako.',
  },
  self_recheck_title: { en: 'Check again', sw: 'Pima tena' },
  self_recheck_on: { en: 'Plan your next check around {date}.', sw: 'Panga uchunguzi wako ujao karibu na {date}.' },
  self_recheck_overdue: { en: "It's time to check again.", sw: 'Ni wakati wa kupima tena.' },
  self_reminder_enable: { en: '🔔 Remind me', sw: '🔔 Nikumbushe' },
  self_reminder_on: { en: 'Reminder is on for this device.', sw: 'Ukumbusho umewashwa kwa kifaa hiki.' },
  self_reminder_set_title: { en: 'Reminder set', sw: 'Ukumbusho umewekwa' },
  self_reminder_set_body: { en: 'We will remind you around {date}.', sw: 'Tutakukumbusha karibu na {date}.' },
  self_disclaimer: {
    en: 'This is a screening guide, not a diagnosis. See a health worker for confirmation.',
    sw: 'Huu ni mwongozo wa uchunguzi, si utambuzi. Muone mhudumu wa afya kwa uthibitisho.',
  },
  self_screen_again: { en: 'Do a new check', sw: 'Fanya uchunguzi mpya' },
  self_view_history: { en: 'View my history', sw: 'Ona historia yangu' },
  self_learn_title: { en: 'Learn more', sw: 'Jifunze zaidi' },
  self_ask_coach: { en: 'Ask the health coach', sw: 'Uliza kocha wa afya' },

  // --- Public accounts ---
  self_acct_title: { en: 'My account', sw: 'Akaunti yangu' },
  self_acct_cta: {
    en: 'Create an account to save & sync your results',
    sw: 'Fungua akaunti kuhifadhi na kusawazisha matokeo yako',
  },
  self_acct_synced_as: { en: 'Signed in as {email}', sw: 'Umeingia kama {email}' },
  self_acct_intro: {
    en: 'Save your checks, see them on any device, and get re-screen reminders. Your data stays private to you.',
    sw: 'Hifadhi uchunguzi wako, uone kwenye kifaa chochote, na upate ukumbusho wa kupima tena. Data yako hubaki yako binafsi.',
  },
  self_acct_email: { en: 'Email', sw: 'Barua pepe' },
  self_acct_password: { en: 'Password', sw: 'Nenosiri' },
  self_acct_create: { en: 'Create account', sw: 'Fungua akaunti' },
  self_acct_signin: { en: 'Sign in', sw: 'Ingia' },
  self_acct_new: { en: 'New here? Create an account', sw: 'Mgeni? Fungua akaunti' },
  self_acct_have: { en: 'Have an account? Sign in', sw: 'Una akaunti? Ingia' },
  self_acct_signed_in: { en: 'Signed in', sw: 'Umeingia' },
  self_acct_synced: {
    en: 'Your checks are backed up and synced to this account.',
    sw: 'Uchunguzi wako umehifadhiwa na kusawazishwa kwa akaunti hii.',
  },
  self_acct_confirm: {
    en: 'Almost done — check your email to confirm your account, then sign in.',
    sw: 'Karibu kumaliza — angalia barua pepe yako kuthibitisha akaunti, kisha uingie.',
  },
  self_acct_failed: { en: 'Could not sign in. Check your email and password.', sw: 'Imeshindikana kuingia. Angalia barua pepe na nenosiri.' },
  self_acct_unavailable: {
    en: 'Accounts are not enabled on this build — your checks are still saved on this device.',
    sw: 'Akaunti hazijawashwa kwenye toleo hili — uchunguzi wako bado umehifadhiwa kwenye kifaa hiki.',
  },

  // --- Public education library ---
  library_title: { en: 'Health library', sw: 'Maktaba ya afya' },
  library_subtitle: {
    en: 'Simple, evidence-based guides on diabetes, blood pressure, and healthy living.',
    sw: 'Miongozo rahisi yenye ushahidi kuhusu kisukari, shinikizo la damu, na maisha bora.',
  },
  library_card_sub: { en: 'Guides & tips', sw: 'Miongozo na vidokezo' },

  // --- Public AI coach ---
  coach_title: { en: 'Health coach', sw: 'Kocha wa afya' },
  coach_card_sub: { en: 'Ask anything', sw: 'Uliza chochote' },
  coach_intro: {
    en: 'I can help you lower your risk of diabetes and high blood pressure, and live well with them, through practical steps. I am not a doctor — for diagnosis and medicine, see a health worker.',
    sw: 'Naweza kukusaidia kupunguza hatari ya kisukari na shinikizo la damu, na kuishi vyema navyo, kwa hatua za vitendo. Mimi si daktari — kwa utambuzi na dawa, muone mhudumu wa afya.',
  },
  coach_try: { en: 'Try asking', sw: 'Jaribu kuuliza' },
  coach_q_lower_sugar: { en: 'How can I lower my blood sugar?', sw: 'Naweza kupunguzaje sukari yangu ya damu?' },
  coach_q_lower_bp: { en: 'How do I lower my blood pressure?', sw: 'Naweza kupunguzaje shinikizo langu la damu?' },
  coach_q_prediabetes: { en: 'What can I do about prediabetes?', sw: 'Nifanye nini kuhusu dalili za awali za kisukari?' },
  coach_q_exercise: { en: 'What exercise is best for me?', sw: 'Mazoezi gani ni bora kwangu?' },
  coach_placeholder: { en: 'Type your question…', sw: 'Andika swali lako…' },
  coach_send: { en: 'Send', sw: 'Tuma' },
  coach_thinking: { en: 'Coach is thinking…', sw: 'Kocha anafikiri…' },
  coach_disclaimer: {
    en: 'General guidance, not a diagnosis. In an emergency, go to the nearest facility.',
    sw: 'Mwongozo wa jumla, si utambuzi. Wakati wa dharura, nenda kituo cha karibu.',
  },
  coach_emergency: {
    en: 'This could be an emergency. Please go to the nearest health facility or call for help right now. Do not wait.',
    sw: 'Hii inaweza kuwa dharura. Tafadhali nenda kituo cha afya cha karibu au omba msaada sasa hivi. Usisubiri.',
  },
  coach_offline_help: {
    en: 'I cannot reach the coach right now. Meanwhile: cut salt, sugar and fried food, walk 30 minutes most days, avoid tobacco, and check the Health library for step-by-step guides. See a health worker if you feel unwell.',
    sw: 'Siwezi kumfikia kocha sasa. Wakati huu: punguza chumvi, sukari na vyakula vya kukaanga, tembea dakika 30 siku nyingi, epuka tumbaku, na angalia Maktaba ya afya kwa miongozo. Muone mhudumu wa afya ukijihisi vibaya.',
  },

  // --- Supervisor cohort ---
  sup_cohort: { en: 'Cohort (followed over time)', sw: 'Kundi (linalofuatiliwa)' },
  sup_followed: { en: 'Followed (2+ visits)', sw: 'Waliofuatiliwa (ziara 2+)' },
  sup_due: { en: 'Follow-ups overdue', sw: 'Ufuatiliaji uliochelewa' },
  sup_improved: { en: 'Risk improved', sw: 'Hatari imeboreka' },
  sup_worsened: { en: 'Risk worsened', sw: 'Hatari imeongezeka' },
  sup_remission: { en: 'In remission', sw: 'Wamepona' },
  sup_complications: { en: 'With complications', sw: 'Wenye madhara' },
} as const satisfies Record<string, Entry>

export type StringKey = keyof typeof STRINGS
