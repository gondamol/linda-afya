// Guideline sources behind every danger-sign rule. Each rule in
// dangerSigns.ts names the source ids it relies on; the referral note and the
// docs print these citations. Page numbers are the printed page numbers of the
// edition named. Quotes were checked against the PDFs in December 2026; see
// docs/danger-signs.md for the quoted text and the open TODOs.

export interface GuidelineSource {
  id: string
  title: string
  year: number
  url: string
}

export const SOURCES = {
  'KE-DM-2018': {
    id: 'KE-DM-2018',
    title: 'Kenya National Clinical Guidelines for the Management of Diabetes Mellitus, 2nd ed.',
    year: 2018,
    url: 'https://arua-ncd.org/wp-content/uploads/2022/10/Kenya-National-Clinical-Guidelines-for-the-Management-of-Diabetes-2nd-Editiion-2018-1.pdf',
  },
  'KE-CVD-2018': {
    id: 'KE-CVD-2018',
    title: 'Kenya National Guidelines for Cardiovascular Diseases Management',
    year: 2018,
    url: 'https://medbox.org/dl/663dc416f980b24635416738',
  },
  'KE-OB-2026': {
    id: 'KE-OB-2026',
    title: 'Kenya Ministry of Health, Basic Obstetric Protocols, 1st ed.',
    year: 2026,
    url: 'https://www.health.go.ke/sites/default/files/2026-02/Basic%20Obstetric%20Protocols%202026_shareable_DO%20NOT%20USE%20FOR%20PRINT.pdf',
  },
  'WHO-PEN-2020': {
    id: 'WHO-PEN-2020',
    title: 'WHO Package of Essential Noncommunicable (PEN) Disease Interventions for Primary Health Care',
    year: 2020,
    url: 'https://iris.who.int/handle/10665/334186',
  },
  'WHO-HEARTS-D-2020': {
    id: 'WHO-HEARTS-D-2020',
    title: 'WHO HEARTS-D: diagnosis and management of type 2 diabetes (WHO/UCN/NCD/20.1)',
    year: 2020,
    url: 'https://medbox.org/index.php/dl/5eb020dac6594510972d8e12',
  },
  'WHO-HEARTS-P-2018': {
    id: 'WHO-HEARTS-P-2018',
    title: 'WHO HEARTS technical package: evidence-based treatment protocols (WHO/NMH/NVI/18.2)',
    year: 2018,
    url: 'https://iris.who.int/handle/10665/260421',
  },
  'WHO-MCPC-2017': {
    id: 'WHO-MCPC-2017',
    title: 'WHO Managing Complications in Pregnancy and Childbirth, 2nd ed.',
    year: 2017,
    url: 'https://iris.who.int/handle/10665/255760',
  },
} as const satisfies Record<string, GuidelineSource>

export type SourceId = keyof typeof SOURCES

/** "Title (year)" for a source id; unknown ids are returned unchanged. */
export function sourceCitation(id: string): string {
  const s = (SOURCES as Record<string, GuidelineSource>)[id]
  return s ? `${s.title} (${s.year})` : id
}
