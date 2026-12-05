// Small animated illustrations for the lessons. Plain SVG + CSS keyframes
// (src/index.css, "la-" classes): no images to download, they work offline,
// follow the light/dark theme, and stop moving when the phone asks for
// reduced motion. Each is decorative (aria-hidden): the lesson text carries
// the meaning.

import type { ReactElement } from 'react'

import type { SceneId } from './scenes'

const Heart = () => (
  <>
    <path
      className="la-beat fill-risk-urgent"
      d="M100 104 C 60 78 52 58 64 44 C 74 33 92 36 100 50 C 108 36 126 33 136 44 C 148 58 140 78 100 104 Z"
    />
    <path className="la-draw stroke-primary" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M20 120 H70 L80 104 L92 132 L104 112 L112 120 H180" />
  </>
)

const Silent = () => (
  <>
    <path className="fill-risk-urgent opacity-40" d="M96 110 C 56 84 48 64 60 50 C 70 39 88 42 96 56 C 104 42 122 39 132 50 C 144 64 136 84 96 110 Z" />
    <text className="la-zz fill-muted" x="140" y="44" fontSize="18" fontWeight="700">z</text>
    <text className="la-zz la-delay-1 fill-muted" x="152" y="32" fontSize="22" fontWeight="700">z</text>
    <text className="la-zz la-delay-2 fill-muted" x="166" y="20" fontSize="26" fontWeight="700">Z</text>
  </>
)

const Shield = () => (
  <>
    <path className="la-pop fill-primary-soft stroke-primary" strokeWidth="3" d="M100 18 L150 36 V70 C150 100 128 118 100 128 C72 118 50 100 50 70 V36 Z" />
    <path className="la-draw stroke-primary" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" d="M78 72 L94 88 L124 56" />
  </>
)

const Five = () => {
  const xs = [28, 64, 100, 136, 172]
  const tone = ['fill-primary', 'fill-secondary', 'fill-accent', 'fill-risk-high', 'fill-primary']
  return (
    <>
      {xs.map((x, i) => (
        <g key={x} className={`la-pop la-delay-${i}`}>
          <circle cx={x} cy="70" r="16" className={tone[i]} />
          <circle cx={x} cy="70" r="6" className="fill-surface" />
        </g>
      ))}
      <path className="la-draw stroke-line" fill="none" strokeWidth="2" strokeDasharray="4 4" d="M28 104 H172" />
    </>
  )
}

/** Upper half-circle arc around (100, cy), from fraction a0 to a1 (0 = left, 1 = right). */
const arc = (r: number, a0: number, a1: number, cy = 116) => {
  const p = (a: number) => [100 + r * Math.cos(Math.PI * (1 - a)), cy - r * Math.sin(Math.PI * (1 - a))]
  const [x0, y0] = p(a0)
  const [x1, y1] = p(a1)
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`
}

const Meter = () => (
  <>
    <path d={arc(70, 0, 0.38)} className="stroke-risk-low" strokeWidth="14" fill="none" />
    <path d={arc(70, 0.4, 0.68)} className="stroke-risk-moderate" strokeWidth="14" fill="none" />
    <path d={arc(70, 0.7, 1)} className="stroke-risk-urgent" strokeWidth="14" fill="none" />
    <g className="la-needle" style={{ transformOrigin: '100px 116px' }}>
      <path d="M100 116 L100 56" className="stroke-ink" strokeWidth="4" strokeLinecap="round" />
    </g>
    <circle cx="100" cy="116" r="7" className="fill-ink" />
  </>
)

const Chart = () => {
  const tones = ['fill-risk-low', 'fill-risk-low', 'fill-risk-moderate', 'fill-risk-low', 'fill-risk-moderate', 'fill-risk-high', 'fill-risk-moderate', 'fill-risk-high', 'fill-risk-urgent']
  return (
    <>
      {tones.map((t, i) => (
        <rect key={i} x={46 + (i % 3) * 38} y={18 + Math.floor(i / 3) * 36} width="32" height="30" rx="6" className={`la-pop la-delay-${i % 5} ${t}`} />
      ))}
    </>
  )
}

const Scale = () => (
  <>
    <rect x="44" y="40" width="112" height="84" rx="18" className="fill-surface stroke-line" strokeWidth="3" />
    <path d={arc(34, 0.05, 0.95, 86)} className="stroke-line" strokeWidth="6" fill="none" />
    <g className="la-wobble" style={{ transformOrigin: '100px 86px' }}>
      <path d="M100 86 L100 58" className="stroke-primary" strokeWidth="4" strokeLinecap="round" />
    </g>
    <circle cx="100" cy="86" r="5" className="fill-primary" />
  </>
)

const Tape = () => (
  <>
    <ellipse cx="100" cy="74" rx="44" ry="52" className="fill-raised" />
    <ellipse cx="100" cy="80" rx="48" ry="12" fill="none" className="la-draw stroke-accent" strokeWidth="8" />
    <path d="M60 80 h8 M76 82 h0 M92 84 v6 M108 84 v6 M124 82 v4" className="stroke-ink" strokeWidth="2" />
  </>
)

const Gauge = () => (
  <>
    <circle cx="100" cy="72" r="50" className="fill-surface stroke-line" strokeWidth="4" />
    <path d={arc(40, 0.08, 0.6, 72)} className="stroke-risk-low" strokeWidth="6" fill="none" />
    <path d={arc(40, 0.62, 0.92, 72)} className="stroke-risk-urgent" strokeWidth="6" fill="none" />
    <g className="la-wobble" style={{ transformOrigin: '100px 72px' }}>
      <path d="M100 72 L100 38" className="stroke-ink" strokeWidth="4" strokeLinecap="round" />
    </g>
    <circle cx="100" cy="72" r="6" className="fill-ink" />
    <path d="M100 122 V134" className="stroke-line" strokeWidth="6" strokeLinecap="round" />
  </>
)

const Plate = () => (
  <>
    <circle cx="100" cy="72" r="56" className="fill-surface stroke-line" strokeWidth="4" />
    <path d="M100 72 L100 20 A 52 52 0 0 1 100 124 Z" className="la-grow fill-risk-low" style={{ transformOrigin: '100px 72px' }} />
    <path d="M100 72 L100 124 A 52 52 0 0 1 48 72 Z" className="la-grow la-delay-2 fill-accent" style={{ transformOrigin: '100px 72px' }} />
    <path d="M100 72 L48 72 A 52 52 0 0 1 100 20 Z" className="la-grow la-delay-3 fill-secondary" style={{ transformOrigin: '100px 72px' }} />
  </>
)

const Walker = () => (
  <>
    <path className="la-road stroke-line" strokeWidth="4" strokeDasharray="10 8" d="M0 126 H200" />
    <g className="la-stride">
      <circle cx="100" cy="34" r="10" className="fill-primary" />
      <path d="M100 46 L100 84 M100 56 L84 72 M100 56 L116 70 M100 84 L86 116 M100 84 L114 116" className="stroke-primary" strokeWidth="7" strokeLinecap="round" fill="none" />
    </g>
  </>
)

const Talk = () => (
  <>
    <g className="la-pop">
      <rect x="24" y="22" width="96" height="46" rx="16" className="fill-primary-soft stroke-primary" strokeWidth="2" />
      <path d="M44 66 L40 82 L60 68" className="fill-primary-soft stroke-primary" strokeWidth="2" />
      <path d="M40 40 H104 M40 52 H86" className="stroke-primary" strokeWidth="4" strokeLinecap="round" />
    </g>
    <g className="la-pop la-delay-3">
      <rect x="80" y="74" width="96" height="44" rx="16" className="fill-accent-soft stroke-accent" strokeWidth="2" />
      <path d="M156 116 L162 130 L142 118" className="fill-accent-soft stroke-accent" strokeWidth="2" />
      <path d="M96 92 H160 M96 104 H140" className="stroke-accent" strokeWidth="4" strokeLinecap="round" />
    </g>
  </>
)


const Salt = () => (
  <>
    <g className="la-shake" style={{ transformOrigin: '100px 60px' }}>
      <path d="M78 40 h44 l-6 66 h-32 Z" className="fill-surface stroke-line" strokeWidth="3" />
      <rect x="80" y="28" width="40" height="14" rx="5" className="fill-raised stroke-line" strokeWidth="3" />
      <circle cx="92" cy="35" r="2" className="fill-muted" />
      <circle cx="100" cy="35" r="2" className="fill-muted" />
      <circle cx="108" cy="35" r="2" className="fill-muted" />
    </g>
    {[60, 74, 128, 142].map((x, i) => (
      <circle key={x} cx={x} cy={22} r="3" className={`la-fall la-delay-${i + 1} fill-muted`} />
    ))}
    <path d="M40 126 H160" className="stroke-line" strokeWidth="4" strokeLinecap="round" />
  </>
)

const SmokeFree = () => (
  <>
    <rect x="44" y="64" width="96" height="16" rx="4" className="fill-surface stroke-line" strokeWidth="3" />
    <rect x="140" y="64" width="16" height="16" rx="3" className="fill-accent" />
    <path className="la-zz fill-none stroke-muted" strokeWidth="3" strokeLinecap="round" d="M150 56 C 144 46 158 40 150 28" />
    <circle cx="100" cy="72" r="54" fill="none" className="la-pop stroke-risk-urgent" strokeWidth="8" />
    <path d="M62 34 L138 110" className="la-draw stroke-risk-urgent" strokeWidth="8" strokeLinecap="round" />
  </>
)

const Breathe = () => (
  <>
    <circle cx="100" cy="70" r="50" className="fill-primary-soft" />
    <circle cx="100" cy="70" r="30" className="la-breathe fill-primary" style={{ transformOrigin: '100px 70px' }} />
    <path d="M60 128 C 80 118 120 118 140 128" className="stroke-line" strokeWidth="4" fill="none" strokeLinecap="round" />
  </>
)

const Cup = () => (
  <>
    <path d="M62 50 h66 l-8 70 h-50 Z" className="fill-surface stroke-line" strokeWidth="3" />
    <path d="M128 64 c16 0 16 26 0 26" className="stroke-line" strokeWidth="3" fill="none" />
    <path d="M66 70 h58 l-5 48 h-48 Z" className="fill-risk-low opacity-60" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={70 + i * 20} y="18" width="14" height="14" rx="3" className={`la-out la-delay-${i + 1} fill-surface stroke-line`} strokeWidth="2" />
    ))}
  </>
)

const Calendar = () => (
  <>
    <rect x="40" y="26" width="120" height="98" rx="12" className="fill-surface stroke-line" strokeWidth="3" />
    <rect x="40" y="26" width="120" height="22" rx="10" className="fill-primary" />
    {Array.from({ length: 6 }, (_, i) => (
      <path
        key={i}
        d={`M${58 + (i % 3) * 32} ${72 + Math.floor(i / 3) * 30} l6 6 l12 -12`}
        className={`la-draw la-delay-${(i % 4) + 1} stroke-primary`}
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ))}
  </>
)

const Foot = () => (
  <>
    <path d="M86 20 C 70 20 64 50 66 80 C 68 110 80 126 100 126 C 120 126 128 110 124 92 C 120 74 112 60 112 40 C 112 26 102 20 86 20 Z" className="fill-raised stroke-line" strokeWidth="3" />
    {[[78, 14], [92, 10], [106, 12], [118, 18]].map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="6" className="fill-raised stroke-line" strokeWidth="2" />
    ))}
    <g className="la-scan">
      <circle cx="132" cy="96" r="18" fill="none" className="stroke-primary" strokeWidth="5" />
      <path d="M145 109 L160 124" className="stroke-primary" strokeWidth="6" strokeLinecap="round" />
    </g>
  </>
)

const SCENES: Record<SceneId, () => ReactElement> = {
  heart: Heart,
  silent: Silent,
  shield: Shield,
  five: Five,
  meter: Meter,
  chart: Chart,
  scale: Scale,
  tape: Tape,
  gauge: Gauge,
  plate: Plate,
  walker: Walker,
  talk: Talk,
  salt: Salt,
  smokefree: SmokeFree,
  breathe: Breathe,
  cup: Cup,
  calendar: Calendar,
  foot: Foot,
}

export function LessonScene({ scene, className = '' }: { scene: SceneId; className?: string }) {
  const Scene = SCENES[scene]
  return (
    <svg viewBox="0 0 200 140" aria-hidden="true" focusable="false" className={className}>
      <Scene />
    </svg>
  )
}
