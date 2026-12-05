# private/

Strategy material kept **out of the public website** so the research plan isn't visible before it's funded.

- `funding-strategy.md`: the work packages, the STEPS studies, the research programme, the evidence ladder (trial roadmap), and the public-site items that pointed at the research gap, copied verbatim (English and Kiswahili).
- `landscape-and-funders.md`: similar organisations, design references and funding leads.
- `fundability-review.md`: whole-team review of what large funders (including Gates) look for, the gaps, the product roadmap and a 12-month path.
- `site-snapshot-2026-12-05/`: exact copies of the site content files as they were before the strategy was removed. They're saved as `.txt` so they're never compiled.

Nothing in this folder is imported by the app or served by Vercel. `src/test/__tests__/private.boundary.test.ts` fails if anything under `src/` imports from here, or if the public bundle contains the protected phrases.

This folder is only as private as the GitHub repository. Keep the repository private.
