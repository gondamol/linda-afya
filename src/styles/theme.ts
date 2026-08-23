export const THEME = {
  colors: {
    bgDark: 'bg-slate-950',
    cardDark: 'bg-slate-900/90',
    borderDark: 'border-slate-800',
    borderEmerald: 'border-emerald-500/30',
    brandEmerald: 'emerald-500',
    accentTeal: 'teal-400',
    risk: {
      low: {
        bg: 'bg-emerald-500/15',
        border: 'border-emerald-500/40',
        text: 'text-emerald-400',
        badge: 'bg-emerald-950 text-emerald-300 border-emerald-700/50',
      },
      borderline: {
        bg: 'bg-yellow-500/15',
        border: 'border-yellow-500/40',
        text: 'text-yellow-400',
        badge: 'bg-yellow-950 text-yellow-300 border-yellow-700/50',
      },
      raised: {
        bg: 'bg-amber-500/15',
        border: 'border-amber-500/40',
        text: 'text-amber-400',
        badge: 'bg-amber-950 text-amber-300 border-amber-700/50',
      },
      high: {
        bg: 'bg-rose-500/15',
        border: 'border-rose-500/40',
        text: 'text-rose-400',
        badge: 'bg-rose-950 text-rose-300 border-rose-700/50',
      },
      very_high: {
        bg: 'bg-red-500/20',
        border: 'border-red-500/50',
        text: 'text-red-400',
        badge: 'bg-red-950 text-red-300 border-red-700/60',
      },
    },
  },
  touch: {
    minTarget: 'min-h-[44px] min-w-[44px]',
  },
} as const
