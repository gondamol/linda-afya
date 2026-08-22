import type { Bilingual } from '../learn/content'

/**
 * Our own STEPS 2015 secondary-analysis outputs for the public /science page.
 *
 * The /science page is public. The one rule: we only cite work that actually
 * exists — a preprint or peer-reviewed paper. We never cite a manuscript we
 * have not yet written and released. So until a study is out, FINDINGS stays
 * empty and the page shows a citation-free "research underway" note.
 *
 * As each paper is preprinted/published:
 *   1. Add a StudyFinding (title, headline stats, and its real preprint/DOI).
 *   2. Set STEPS_FINDINGS_PUBLISHED = true to switch from the note to the cards.
 *   3. (Optional) drop its figure into /public and reference it on the card.
 * Numbers live in research/artifacts/; the plan is research/docs/ANALYSIS_PLAN.md.
 */
export const STEPS_FINDINGS_PUBLISHED = false

/** Citation-free statement of activity, shown while no study is out yet. */
export const FINDINGS_TEASER: Bilingual = {
  en: 'With data-use and publication approval, we are conducting secondary analyses of Kenya’s 2015 national STEPS survey to sharpen how the programme screens and who it prioritises. Peer-reviewed findings will be published here on release.',
  sw: 'Kwa idhini ya matumizi ya data na uchapishaji, tunafanya uchambuzi wa ziada wa utafiti wa kitaifa wa STEPS wa Kenya wa 2015 ili kuboresha jinsi mpango unavyochunguza na kuwapa kipaumbele wenye hatari zaidi. Matokeo yaliyopitiwa na wenzao yatachapishwa hapa yatakapotolewa.',
}

export interface StudyFinding {
  /** Short public title of the manuscript. */
  title: Bilingual
  /** The question it answers, in plain language. */
  question: Bilingual
  /** Headline numbers (kept qualitative-safe until published). */
  keyStats: { value: string; label: Bilingual }[]
  /** e.g. "Preprint · 2026" / "Under review". */
  status: Bilingual
  /** DOI or URL of the preprint/paper (enables the "Read" link). */
  href?: string
  /** Optional figure in /public, e.g. "/science/fig1.png". */
  figure?: string
}

/**
 * Empty until a study is actually released (we cite nothing unpublished).
 * Add an entry as each paper is preprinted/published. Example shape:
 *
 *   {
 *     title: { en: 'Lean cardiometabolic phenotype…', sw: '…' },
 *     question: { en: 'At what body weight do Kenyans actually…', sw: '…' },
 *     keyStats: [{ value: '77%', label: { en: 'of diabetes below the obese threshold', sw: '…' } }],
 *     status: { en: 'Preprint · 2026', sw: 'Preprint · 2026' },
 *     href: 'https://doi.org/…',
 *   }
 */
export const FINDINGS: StudyFinding[] = []
