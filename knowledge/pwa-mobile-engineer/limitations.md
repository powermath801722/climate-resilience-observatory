# Limitations: pwa-mobile-engineer

Last updated 2026-12-10.

## Evidence

- Installability facts are from MDN (modified 2026-10-06) and web.dev (manifest article; installation page last updated
  2024-09-20). Browser behaviour changes faster than these pages; re-check before release.
- No Apple developer page on home-screen web apps was read; iOS facts come from MDN and web.dev only.
- Storage quotas and eviction (especially for iOS home-screen apps) were not researched; offline persistence cannot be
  promised.
- Whether a service worker can see `Cookie` on requests was not verified; the example treats it as a non-guard.
- Caching HTTP Range (206) responses for PMTiles was not researched.

## Data

- Release sizes are unknown until the pipeline runs; precaching a large release on phones may be inappropriate.

## Tools

- Examples are pure-logic Node scripts; no service worker ran in a browser and no device test was done.
- Playwright WebKit approximates Safari but is not iOS.
- `public/sw.js` changes require a human-reviewed PR (pwa-development skill); in-app agents may not touch it.
