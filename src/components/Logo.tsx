/** Linda Afya mark — a shield (protect, "linda") holding a heartbeat pulse
 *  (health, early detection). Uses currentColor so it adapts to its context
 *  (white on the green header, brand-green in the footer). No external asset. */
export function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.4 L19.4 5.4 V11.4 C19.4 16 16 19.6 12 21.6 C8 19.6 4.6 16 4.6 11.4 V5.4 Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M7.2 12 H9.6 L10.7 9.2 L12.7 14.8 L13.8 12 H16.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** A larger decorative hero graphic — soft layered hills + a glowing sun + a
 *  drawn-in horizon pulse line, evoking the Lake Victoria region and early
 *  detection. Inline SVG (no photo), rendered low-opacity behind the hero text.
 *  The pulse line animates once on mount (and is static under reduced motion). */
export function HeroArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 200" fill="none" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity="0.28" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Sun: a soft glow with a crisper core. */}
      <circle cx="322" cy="60" r="58" fill="url(#sun)" />
      <circle cx="322" cy="60" r="30" fill="white" fillOpacity="0.14" />
      {/* Three layered hills receding to the horizon. */}
      <path d="M0 138 Q80 104 168 132 T400 120 V200 H0 Z" fill="white" fillOpacity="0.09" />
      <path d="M0 158 Q120 130 236 154 T400 146 V200 H0 Z" fill="white" fillOpacity="0.06" />
      <path d="M0 178 Q150 156 270 172 T400 168 V200 H0 Z" fill="white" fillOpacity="0.04" />
      {/* Heartbeat / horizon pulse — draws itself in. ~360px path length. */}
      <path
        className="hero-pulse"
        style={{ ['--pulse-len' as string]: 360 }}
        d="M0 96 H116 L134 62 L150 124 L170 84 L186 96 H400"
        stroke="white"
        strokeOpacity="0.55"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
