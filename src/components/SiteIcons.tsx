/** Cohesive line-icon set for the public Linda Afya site, replacing decorative
 *  emoji (which render inconsistently across devices and carry no accessible
 *  meaning). All icons share one stroke language: 24×24 grid, 1.7px stroke,
 *  round caps/joins, `currentColor` so they inherit the brand-green ink of
 *  their container. Decorative by default (aria-hidden) — the adjacent heading
 *  carries the meaning. */

type IconProps = { className?: string }

const base = (children: React.ReactNode, className = 'h-6 w-6') => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
)

/** Search — the silent, mostly-undetected epidemic. */
const Search = ({ className }: IconProps) =>
  base(
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20.5 20.5-4-4" />
    </>,
    className,
  )

/** Map pin — why Siaya & Kisumu. */
const Pin = ({ className }: IconProps) =>
  base(
    <>
      <path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.2" />
    </>,
    className,
  )

/** Clipboard-check — how it works: screen a household. */
const Screen = ({ className }: IconProps) =>
  base(
    <>
      <path d="M9 4.5h6v2.5H9z" />
      <path d="M9 5.5H6.5v14h11v-14H15" />
      <path d="m9.3 13.2 2 2 3.4-3.8" />
    </>,
    className,
  )

/** Funnel — the care cascade, from screening to control. */
const Cascade = ({ className }: IconProps) =>
  base(<path d="M4 5.5h16l-6 7v5.5l-4 2v-7.5z" />, className)

/** Lightbulb — what makes it different. */
const Idea = ({ className }: IconProps) =>
  base(
    <>
      <path d="M12 3a6 6 0 0 0-3.8 10.6c.6.5 1 1.2 1 2v.4h5.6v-.4c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
      <path d="M9.5 19.5h5" />
      <path d="M10.5 21.5h3" />
    </>,
    className,
  )

/** Trend-up — built to scale. */
const Scale = ({ className }: IconProps) =>
  base(
    <>
      <path d="M3 17 9.5 10.5l3.5 3.5L21 6" />
      <path d="M16 6h5v5" />
    </>,
    className,
  )

/** Flask — the research programme. */
const Flask = ({ className }: IconProps) =>
  base(
    <>
      <path d="M9 3.5h6" />
      <path d="M10 3.5v5.6l-4.6 8.3A2 2 0 0 0 7.2 20.5h9.6a2 2 0 0 0 1.8-3.1L14 9.1V3.5" />
      <path d="M7.6 15h8.8" />
    </>,
    className,
  )

/** Document — the evidence base. */
const Evidence = ({ className }: IconProps) =>
  base(
    <>
      <path d="M7 3.5h7l5 5v12H7z" />
      <path d="M14 3.5v5h5" />
      <path d="M9.5 13h6" />
      <path d="M9.5 16.5h5" />
    </>,
    className,
  )

/** Globe — overview / what this is. */
const Globe = ({ className }: IconProps) =>
  base(
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.6 2.4 2.6 14.6 0 17c-2.6-2.4-2.6-14.6 0-17Z" />
    </>,
    className,
  )

/** Ruler — the measurement instruments. */
const Ruler = ({ className }: IconProps) =>
  base(
    <>
      <rect x="3.5" y="8" width="17" height="8" rx="1.5" />
      <path d="M7.5 8v2.8M11.5 8v3.6M15.5 8v2.8" />
    </>,
    className,
  )

/** Lock — privacy & data governance. */
const Lock = ({ className }: IconProps) =>
  base(
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.5v2.5" />
    </>,
    className,
  )

/** Chain link — interoperability (FHIR / DHIS2). */
const LinkIcon = ({ className }: IconProps) =>
  base(
    <>
      <path d="M10.5 13.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5L11.8 7.2" />
      <path d="M13.5 10.5a3.5 3.5 0 0 0-5 0L6 13a3.5 3.5 0 0 0 5 5l1.2-1.2" />
    </>,
    className,
  )

/** Bell — re-screen reminders. */
const Bell = ({ className }: IconProps) =>
  base(
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2.2H4.4z" />
      <path d="M10 19.5a2 2 0 0 0 4 0" />
    </>,
    className,
  )

/** Cloud-upload — deployment (ship it to the cloud). */
const Deploy = ({ className }: IconProps) =>
  base(
    <>
      <path d="M8 13.5a3 3 0 0 1-.3-5.98 4.5 4.5 0 0 1 8.6-.5A3.25 3.25 0 0 1 16 13.5Z" />
      <path d="M12 20.5v-7" />
      <path d="m9.2 16 2.8-2.8 2.8 2.8" />
    </>,
    className,
  )

/** Angle brackets — open source. */
const Code = ({ className }: IconProps) =>
  base(
    <>
      <path d="M9 7.5 4.5 12 9 16.5" />
      <path d="M15 7.5 19.5 12 15 16.5" />
    </>,
    className,
  )

/** Bar chart — community insights. */
const Chart = ({ className }: IconProps) =>
  base(
    <>
      <path d="M4 4v16h16" />
      <rect x="7" y="11" width="2.8" height="6" />
      <rect x="11.6" y="7.5" width="2.8" height="9.5" />
      <rect x="16.2" y="13.5" width="2.8" height="3.5" />
    </>,
    className,
  )

/** People — the team behind the programme. */
const People = ({ className }: IconProps) =>
  base(
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19.5a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.2a3 3 0 0 1 0 5.6" />
      <path d="M17.5 14.2a5.5 5.5 0 0 1 3 5.3" />
    </>,
    className,
  )

/** Branching nodes — the theory of change / causal pathways. */
const Flow = ({ className }: IconProps) =>
  base(
    <>
      <circle cx="5" cy="12" r="2.2" />
      <circle cx="18.5" cy="6" r="2.2" />
      <circle cx="18.5" cy="18" r="2.2" />
      <path d="M7.2 11 16.4 6.8M7.2 13l9.2 4.2" />
    </>,
    className,
  )

/** Steps — the staged evidence ladder up to trials. */
const Steps = ({ className }: IconProps) =>
  base(
    <>
      <path d="M4 19.5h4v-4h4v-4h4v-4h4" />
      <path d="M4 19.5v-4h4" />
    </>,
    className,
  )

const REGISTRY = {
  problem: Search,
  team: People,
  approach: Flow,
  trial: Steps,
  'why-siaya': Pin,
  how: Screen,
  cascade: Cascade,
  innovation: Idea,
  scale: Scale,
  research: Flask,
  evidence: Evidence,
  // Docs topics + insights
  overview: Globe,
  'how-it-works': Screen,
  instruments: Ruler,
  'care-cascade': Cascade,
  privacy: Lock,
  interoperability: LinkIcon,
  reminders: Bell,
  deploy: Deploy,
  'open-source': Code,
  insights: Chart,
} as const

export type SiteIconName = keyof typeof REGISTRY

/** Render a site icon by key. Falls back to the search glyph for unknown keys
 *  so a new section never ships a blank well. */
export function SiteIcon({ name, className }: { name: string; className?: string }) {
  const Cmp = REGISTRY[name as SiteIconName] ?? Search
  return <Cmp className={className} />
}
