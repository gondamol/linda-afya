/** @type {import('tailwindcss').Config} */

// Semantic colours read CSS variables (src/index.css), so one class works in
// light and dark mode. Values live in src/design/tokens.ts.
const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // Dark mode follows the `dark` class on <html>, set by src/theme (phone
  // setting by default, user toggle overrides).
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: v('canvas'),
        surface: v('surface'),
        raised: v('raised'),
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
        control: v('control'),
        primary: {
          DEFAULT: v('primary'),
          hover: v('primary-hover'),
          ink: v('primary-ink'),
          soft: v('primary-soft'),
        },
        secondary: {
          DEFAULT: v('secondary'),
          ink: v('secondary-ink'),
        },
        accent: {
          DEFAULT: v('accent'),
          hover: v('accent-hover'),
          on: v('on-accent'),
          soft: v('accent-soft'),
          // Legacy alias used by screens not yet refreshed (PR 3b/3c).
          dark: v('accent-hover'),
        },
        warn: { ink: v('warn-ink') },
        risk: {
          low: v('risk-low'),
          moderate: v('risk-moderate'),
          high: v('risk-high'),
          urgent: v('risk-urgent'),
          'low-ink': v('risk-low-ink'),
          'moderate-ink': v('risk-moderate-ink'),
          'high-ink': v('risk-high-ink'),
          'urgent-ink': v('risk-urgent-ink'),
          'on-low': v('on-risk-low'),
          'on-moderate': v('on-risk-moderate'),
          'on-high': v('on-risk-high'),
          'on-urgent': v('on-risk-urgent'),
          // Legacy WHO/ISH names, mapped onto the new scale so screens not yet
          // refreshed pick up the new colours.
          green: v('risk-low'),
          yellow: v('risk-moderate'),
          orange: v('risk-high'),
          red: v('risk-urgent'),
          deepred: v('risk-urgent'),
        },
        // Legacy alias: the old brand green becomes the primary teal everywhere.
        brand: {
          DEFAULT: v('primary'),
          dark: v('primary-hover'),
        },
      },
      minHeight: { tap: '44px' },
      minWidth: { tap: '44px' },
    },
  },
  plugins: [],
}
