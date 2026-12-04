// Single source of truth for the product's brand. A future rename should be a
// change to this file only: UI strings, the PWA manifest (vite.config.ts),
// share text, SMS and push-notification text all read from here.
//
// Keep this module dependency-free: it is imported by the browser bundle, by
// vite.config.ts (Node, at build time) and by the serverless functions in api/.
//
// Internal identifiers are deliberately NOT derived from this file. The Dexie
// database name ('afya-risk'), localStorage keys ('afya-*') and Supabase
// table names stay fixed so existing installs keep their data after a rename.

export const BRAND = {
  /** Full product name, shown in headers, titles and share text. */
  name: 'Linda Afya',
  /** Home-screen label (PWA short_name); keep ≤ 12 characters. */
  shortName: 'Linda Afya',
  /** Name of the AI health coach, per language. */
  coachName: { en: 'Linda Afya Coach', sw: 'Kocha wa Linda Afya' },
  tagline: {
    en: 'Protect health. Detect early. Thrive.',
    sw: 'Linda afya. Gundua mapema. Stawi.',
  },
  /** One-line description for <meta name="description"> and the manifest. */
  description:
    'Offline-first screening, education and referral for diabetes and high blood pressure in Kenya, for the public and Community Health Promoters.',
  /** Public production URL, used in share text. */
  url: 'https://pimavital-android-app.vercel.app',
  repoUrl: 'https://github.com/gondamol/linda-afya',
  /** Public contact address for partners and funders (site calls-to-action). */
  contactEmail: 'info@gpakgirls.org',
  colors: {
    /** Manifest theme_color and <meta name="theme-color">. */
    theme: '#0d7d56',
    /** Manifest background_color (splash screen). */
    background: '#064e3b',
  },
} as const

export type Brand = typeof BRAND
