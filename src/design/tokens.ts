// Design tokens: the single source of truth for colour. src/index.css defines
// the same values as CSS variables (light on :root, dark on .dark), Tailwind
// maps semantic class names to those variables (tailwind.config.js), and
// src/design/__tests__/tokens.test.ts checks that the CSS matches this file
// and that every text/background pair meets WCAG 2.1 AA.
//
// Palette from the design brief. Where a brief colour fails contrast as TEXT
// it is kept for fills (dots, bars, badges with dark text) and a darker or
// lighter "ink" variant is used for text:
//   - accent amber #F59E0B is 2.15:1 on white → CTA text is dark (on-accent),
//     amber text uses warn-ink.
//   - risk moderate #CA8A04 is 2.9:1 on white, under the 3:1 needed even for a
//     non-text indicator, so the moderate FILL is darkened to #A16207.
//   - risk high #EA580C is < 4.5:1 on white → darker ink for text, dark text
//     on the fill.
//   - on dark backgrounds the teal/blue are too dark for text → lighter inks,
//     and the urgent fill is #DC2626 (the brief's #B91C1C is 2.6:1 on the
//     dark surface).

export type Hex = `#${string}`

export interface Palette {
  /** Page background. */
  canvas: Hex
  /** Cards, sheets, inputs. */
  surface: Hex
  /** Tiles and chips nested inside a surface. */
  raised: Hex
  /** Body text. */
  ink: Hex
  /** Secondary text. */
  muted: Hex
  /** Decorative borders and dividers. */
  line: Hex
  /** Borders of inputs and other controls (3:1, WCAG 1.4.11). */
  control: Hex
  /** Primary fill (buttons, active nav). Text on it is white. */
  primary: Hex
  primaryHover: Hex
  /** Primary as text / links / icons on canvas or surface. */
  primaryInk: Hex
  /** Tinted background for primary-coloured chips and icon tiles. */
  primarySoft: Hex
  secondary: Hex
  secondaryInk: Hex
  /** Warm amber: main call-to-action only. Text on it is on-accent. */
  accent: Hex
  accentHover: Hex
  onAccent: Hex
  /** Tinted background for notices. */
  accentSoft: Hex
  /** Amber-family text (notices, kickers). */
  warnInk: Hex
  /** Risk scale fills. Always paired with a label and an icon. */
  riskLow: Hex
  riskModerate: Hex
  riskHigh: Hex
  riskUrgent: Hex
  /** Risk colours as text. */
  riskLowInk: Hex
  riskModerateInk: Hex
  riskHighInk: Hex
  riskUrgentInk: Hex
  /** Text on each risk fill. */
  onRiskLow: Hex
  onRiskModerate: Hex
  onRiskHigh: Hex
  onRiskUrgent: Hex
}

export const LIGHT: Palette = {
  canvas: '#F8FAFC',
  surface: '#FFFFFF',
  raised: '#F1F5F9',
  ink: '#0F172A',
  muted: '#475569',
  line: '#E2E8F0',
  control: '#64748B',
  primary: '#0F766E',
  primaryHover: '#115E59',
  primaryInk: '#0F766E',
  primarySoft: '#F0FDFA',
  secondary: '#1D4ED8',
  secondaryInk: '#1D4ED8',
  accent: '#F59E0B',
  accentHover: '#D97706',
  onAccent: '#0F172A',
  accentSoft: '#FFFBEB',
  warnInk: '#92400E',
  riskLow: '#15803D',
  riskModerate: '#A16207',
  riskHigh: '#EA580C',
  riskUrgent: '#B91C1C',
  riskLowInk: '#15803D',
  riskModerateInk: '#854D0E',
  riskHighInk: '#C2410C',
  riskUrgentInk: '#B91C1C',
  onRiskLow: '#FFFFFF',
  onRiskModerate: '#FFFFFF',
  onRiskHigh: '#0F172A',
  onRiskUrgent: '#FFFFFF',
}

export const DARK: Palette = {
  canvas: '#0B1220',
  surface: '#111827',
  raised: '#1F2937',
  ink: '#E5E7EB',
  muted: '#9CA3AF',
  line: '#1F2937',
  control: '#6B7280',
  primary: '#0F766E',
  primaryHover: '#115E59',
  primaryInk: '#2DD4BF',
  primarySoft: '#0F2F2E',
  secondary: '#1D4ED8',
  secondaryInk: '#60A5FA',
  accent: '#F59E0B',
  accentHover: '#FBBF24',
  onAccent: '#0F172A',
  accentSoft: '#2A1A05',
  warnInk: '#FCD34D',
  riskLow: '#15803D',
  riskModerate: '#A16207',
  riskHigh: '#EA580C',
  riskUrgent: '#DC2626',
  riskLowInk: '#4ADE80',
  riskModerateInk: '#FACC15',
  riskHighInk: '#FB923C',
  riskUrgentInk: '#F87171',
  onRiskLow: '#FFFFFF',
  onRiskModerate: '#FFFFFF',
  onRiskHigh: '#0F172A',
  onRiskUrgent: '#FFFFFF',
}

/** CSS variable name for a token, e.g. primaryInk → --c-primary-ink. */
export const cssVar = (key: keyof Palette) => `--c-${key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}`

/** "#0F766E" → "15 118 110" (the CSS variable format Tailwind's <alpha-value> needs). */
export function hexToChannels(hex: Hex): string {
  const n = parseInt(hex.slice(1), 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}

function luminance(hex: Hex): number {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2.1 contrast ratio between two colours (1–21). */
export function contrast(a: Hex, b: Hex): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** [text, background, minimum ratio] pairs the UI uses, per theme.
 *  4.5 = body text (WCAG 1.4.3); 3 = non-text indicators (WCAG 1.4.11). */
export const REQUIRED_PAIRS: [keyof Palette | 'white', keyof Palette, number][] = [
  ...(['ink', 'muted', 'primaryInk', 'secondaryInk', 'warnInk', 'riskLowInk', 'riskModerateInk', 'riskHighInk', 'riskUrgentInk'] as const).flatMap(
    (fg) =>
      [
        [fg, 'canvas', 4.5],
        [fg, 'surface', 4.5],
        [fg, 'raised', 4.5],
      ] as [keyof Palette, keyof Palette, number][],
  ),
  ['primaryInk', 'primarySoft', 4.5],
  ['ink', 'primarySoft', 4.5],
  ['muted', 'primarySoft', 4.5],
  ['muted', 'accentSoft', 4.5],
  ['warnInk', 'accentSoft', 4.5],
  ['ink', 'accentSoft', 4.5],
  ['onAccent', 'accent', 4.5],
  ['onAccent', 'accentHover', 4.5],
  ['white', 'primary', 4.5],
  ['white', 'primaryHover', 4.5],
  ['white', 'secondary', 4.5],
  ['onRiskLow', 'riskLow', 4.5],
  ['onRiskModerate', 'riskModerate', 4.5],
  ['onRiskHigh', 'riskHigh', 4.5],
  ['onRiskUrgent', 'riskUrgent', 4.5],
  ['riskLow', 'surface', 3],
  ['riskModerate', 'surface', 3],
  ['riskHigh', 'surface', 3],
  ['riskUrgent', 'surface', 3],
  ['primary', 'surface', 3],
  ['control', 'surface', 3],
  ['control', 'canvas', 3],
]

/** White text on the primary and secondary fills, in both themes. */
export const WHITE: Hex = '#FFFFFF'
