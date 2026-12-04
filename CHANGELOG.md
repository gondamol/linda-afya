# Changelog

All notable changes to Linda Afya are recorded here. Dates are ISO 8601.

## Unreleased

### Rename to Linda Afya and merge of afya-risk

- **Renamed PimaVital to Linda Afya** in every user-facing place: UI strings (sw/en), page title and meta tags, PWA manifest and shortcuts, coach name and system prompt, share text, push-notification title and recall SMS. All of these read from `src/brand.ts`.
- **Fresh start for internal identifiers:** the IndexedDB name, localStorage keys, FHIR identifier systems, CHP login e-mail domain and default study-id prefix (`LA-`) now use the `linda-afya` namespace (`src/lib/storageKeys.ts`). No migration: the app had no real users yet, so data saved under the old names is not carried over.
- **New address:** https://lindaafya.vercel.app. The old `pimavital-android-app.vercel.app` redirects there.
- The header badge "APK v2.4" (there is no APK) now reads "Beta".
- **New app icon:** an original shield-and-pulse mark with SVG sources in `assets/brand/`, generated 192/512 PNGs, a dedicated maskable icon, an apple-touch icon and a new favicon (`npm run icons`).
- **Ported the public programme site from afya-risk** (`/about`, `/approach`, `/science`, `/team`, `/insights`, `/docs`). Every headline statistic now has its own citation and link.
- **Anonymised fixtures:** test and demo-seed data now use `Member 00101`-style names and `+2547000001xx` phone numbers.
- Added the MIT license carried over from afya-risk.
