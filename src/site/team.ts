// Team, partners and published track record for the funder-facing Linda Afya
// site. Bilingual data (like docs.ts / content.ts), rendered by the Team page
// (/team). Funders fund people: this module makes the team's real provenance
// visible — a JOOUST × University of Antwerp NCD research group, VLIR-UOS-backed,
// already publishing on NCD primary care in Kisumu/Seme.
//
// FACT DISCIPLINE: the three leads below (Ogol, Amollo, Omondi) are verified
// co-authors on the listed peer-reviewed papers. The two members flagged
// `confirmed: false` (Owino, Omuom) could not be verified from public sources —
// their role/bio text is a PLACEHOLDER and must be supplied before publishing.

import type { Bilingual } from '../learn/content'

export interface TeamMember {
  /** Display name, as it should appear publicly. */
  name: string
  /** Initials for the avatar monogram. */
  initials: string
  /** Function on the programme (short, role-led). */
  role: Bilingual
  /** Institutional affiliation line. */
  affiliation: Bilingual
  /** One- to two-sentence funder-grade bio. */
  bio: Bilingual
  /** Whether the bio is verified from public sources. Unverified members render
   *  in a lighter "wider team" treatment with a confirm note. */
  confirmed: boolean
}

/** Programme leadership — verified from peer-reviewed publications. */
export const LEADS: TeamMember[] = [
  {
    name: 'Ogol Japheth Ouma',
    initials: 'JO',
    role: {
      en: 'Health-systems research lead',
      sw: 'Kiongozi wa utafiti wa mifumo ya afya',
    },
    affiliation: {
      en: 'Family Medicine & Population Health, University of Antwerp · School of Health Sciences, JOOUST',
      sw: 'Tiba ya Familia na Afya ya Watu, Chuo Kikuu cha Antwerp · Shule ya Sayansi ya Afya, JOOUST',
    },
    bio: {
      en: 'Leads the implementation-research agenda on community NCD care. Lead author of the team’s peer-reviewed studies on the capacity, training and financing of diabetes and hypertension care in Kisumu County — the field evidence this platform is built to act on.',
      sw: 'Anaongoza ajenda ya utafiti wa utekelezaji wa huduma za magonjwa sugu za jamii. Mwandishi mkuu wa tafiti zilizopitiwa za uwezo, mafunzo na ufadhili wa huduma za kisukari na shinikizo la damu Kaunti ya Kisumu — ushahidi wa nyanjani ambao jukwaa hili limejengwa kuufanyia kazi.',
    },
    confirmed: true,
  },
  {
    name: 'Nichodemus Werre Amollo',
    initials: 'NA',
    role: {
      en: 'Platform & data-science lead',
      sw: 'Kiongozi wa jukwaa na sayansi ya data',
    },
    affiliation: {
      en: 'Research Data Manager, Georgetown University gui²de (East Africa) · Biostatistics & Epidemiology, JOOUST',
      sw: 'Meneja wa Data za Utafiti, Chuo Kikuu cha Georgetown gui²de (Afrika Mashariki) · Takwimu za Afya na Epidemiolojia, JOOUST',
    },
    bio: {
      en: 'Designs and builds the offline-first platform and its data engine. A health-data scientist who has managed data for multi-country trials across East Africa, with deep experience in low-connectivity survey systems, DHIS2/FHIR pipelines, and study monitoring.',
      sw: 'Anabuni na kujenga jukwaa linalofanya kazi bila intaneti na injini yake ya data. Mwanasayansi wa data za afya aliyesimamia data za majaribio ya nchi nyingi Afrika Mashariki, mwenye uzoefu wa kina wa mifumo ya tafiti ya maeneo yenye mtandao hafifu, njia za DHIS2/FHIR, na ufuatiliaji wa tafiti.',
    },
    confirmed: true,
  },
  {
    name: 'Dr Dickens Omondi Aduda',
    initials: 'DO',
    role: {
      en: 'Senior scientific lead',
      sw: 'Kiongozi mwandamizi wa kisayansi',
    },
    affiliation: {
      en: 'Senior Lecturer, Biomedical Sciences, School of Health Sciences, JOOUST',
      sw: 'Mhadhiri Mwandamizi, Sayansi ya Tiba, Shule ya Sayansi ya Afya, JOOUST',
    },
    bio: {
      en: 'Provides senior scientific and ethics oversight. A biomedical scientist and senior lecturer with a broad peer-reviewed record across epidemiology, public health and research ethics, anchoring the programme’s methodological rigour and study governance.',
      sw: 'Anatoa usimamizi mwandamizi wa kisayansi na maadili. Mwanasayansi wa tiba na mhadhiri mwandamizi mwenye rekodi pana ya machapisho yaliyopitiwa katika epidemiolojia, afya ya umma na maadili ya utafiti, akiimarisha uthabiti wa kimbinu na usimamizi wa tafiti.',
    },
    confirmed: true,
  },
]

/** Wider team — names supplied by the founder; public profiles not yet
 *  verified, so role/bio are placeholders to be confirmed before publishing. */
export const WIDER_TEAM: TeamMember[] = [
  {
    name: 'Erick Owino',
    initials: 'EO',
    role: { en: 'Field & community implementation', sw: 'Utekelezaji wa nyanjani na jamii' },
    affiliation: { en: 'Western Kenya', sw: 'Magharibi mwa Kenya' },
    bio: {
      en: 'Role and biography to be confirmed.',
      sw: 'Wajibu na wasifu vitathibitishwa.',
    },
    confirmed: false,
  },
  {
    name: 'Ibrahim Omuom',
    initials: 'IO',
    role: { en: 'Field & community implementation', sw: 'Utekelezaji wa nyanjani na jamii' },
    affiliation: { en: 'Western Kenya', sw: 'Magharibi mwa Kenya' },
    bio: {
      en: 'Role and biography to be confirmed.',
      sw: 'Wajibu na wasifu vitathibitishwa.',
    },
    confirmed: false,
  },
]

export interface Partner {
  name: string
  role: Bilingual
}

/** Institutions the programme already works with — each is a trust signal that
 *  others have vetted and backed this team. */
export const PARTNERS: Partner[] = [
  {
    name: 'JOOUST',
    role: {
      en: 'Jaramogi Oginga Odinga University of Science & Technology — academic home and field base in Siaya',
      sw: 'Chuo Kikuu cha Sayansi na Teknolojia cha Jaramogi Oginga Odinga — makao ya kitaaluma na kituo cha nyanjani Siaya',
    },
  },
  {
    name: 'University of Antwerp',
    role: {
      en: 'Family Medicine & Population Health — research partnership and doctoral training',
      sw: 'Tiba ya Familia na Afya ya Watu — ushirikiano wa utafiti na mafunzo ya udaktari',
    },
  },
  {
    name: 'VLIR-UOS',
    role: {
      en: 'Belgian university development cooperation — funded the foundational NCD research',
      sw: 'Ushirikiano wa maendeleo wa vyuo vikuu vya Ubelgiji — ulifadhili utafiti wa msingi wa magonjwa sugu',
    },
  },
  {
    name: 'Georgetown University gui²de',
    role: {
      en: 'Global health data science and trial data management across East Africa',
      sw: 'Sayansi ya data za afya duniani na usimamizi wa data za majaribio Afrika Mashariki',
    },
  },
  {
    name: 'County health teams',
    role: {
      en: 'Kisumu (Seme) & Siaya County health management teams — the delivery partners on the ground',
      sw: 'Timu za usimamizi wa afya za Kaunti za Kisumu (Seme) na Siaya — washirika wa utoaji huduma',
    },
  },
  {
    name: 'Kenya CHP / eCHIS',
    role: {
      en: 'The national community health workforce and its digital information system — our delivery rails',
      sw: 'Nguvu kazi ya afya ya jamii ya kitaifa na mfumo wake wa kidijitali — njia zetu za utoaji',
    },
  },
]

export interface Publication {
  title: Bilingual
  venue: string
  year: string
  /** DOI (preferred) or full URL. */
  id: string
}

/** Peer-reviewed track record: the team documented the NCD care gaps in
 *  Kisumu/Seme — the platform is the next step that acts on those findings. */
export const PUBLICATIONS: Publication[] = [
  {
    title: {
      en: 'Assessing the capacity of primary health-care facilities to manage non-communicable diseases, Kisumu County, Kenya',
      sw: 'Kutathmini uwezo wa vituo vya afya vya msingi kushughulikia magonjwa sugu, Kaunti ya Kisumu, Kenya',
    },
    venue: 'BMC Health Services Research',
    year: '2025',
    id: '10.1186/s12913-025-13390-5',
  },
  {
    title: {
      en: 'Evaluation of a training intervention for primary health-care workers on NCD care, Kisumu County',
      sw: 'Tathmini ya afua ya mafunzo kwa wahudumu wa afya wa msingi kuhusu huduma za magonjwa sugu, Kaunti ya Kisumu',
    },
    venue: 'BMC Health Services Research',
    year: '2026',
    id: '10.1186/s12913-026-14375-8',
  },
  {
    title: {
      en: 'Addressing priority gaps in access and quality of NCD services in rural Kenya',
      sw: 'Kushughulikia mapengo ya kipaumbele katika upatikanaji na ubora wa huduma za magonjwa sugu vijijini Kenya',
    },
    venue: 'BMC Primary Care',
    year: '2026',
    id: '10.1186/s12875-026-03295-5',
  },
  {
    title: {
      en: 'Financial determinants of effective hypertension and diabetes care in rural primary health-care facilities, Kisumu',
      sw: 'Visababishi vya kifedha vya huduma bora za shinikizo la damu na kisukari katika vituo vya afya vya msingi vijijini, Kisumu',
    },
    venue: 'BMC Primary Care',
    year: '2025',
    id: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC13094046/',
  },
]
