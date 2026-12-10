---
name: pwa-development
description: "Build the installable PWA: web app manifest, service worker caching rules, offline shell and last data release, and iOS and Android install paths. Apply when touching the manifest, service worker, caching, install UI or offline behaviour."
---

# PWA development

## Purpose
Make the Observatory installable and usable offline for public pages (map, evidence library, methods) while never caching
authenticated or agent responses. Rules come from system-architecture.md §3, deployment-architecture.md §4 and ADR-0008.

## When to use
- Editing `public/manifest.webmanifest`, `public/icons/` or `public/sw.js` (proposed layout, system-architecture.md §5).
- Adding offline support for a new route or data release format.
- Building install prompts or the iOS "Add to Home Screen" instructions.

## Inputs
- Current release layout `data/releases/<version>/` and `app_settings.current_data_release`.
- The list of authenticated routes and APIs (`/agents`, `/api/*`, Supabase Auth and REST endpoints).
- ADR-0008 install requirements. Note: `public/sw.js` is on the in-app agents' deny-list; only a human-reviewed PR changes it.

## Procedure
1. Manifest: include `name` (and `short_name`), `start_url`, `display`, and icons of at least 192x192 and 512x512; serve over
   HTTPS. Link it from every page.
2. Service worker scope and strategy:
   - Precache the app shell (HTML, JS, CSS, fonts, icons), versioned per build so old caches are deleted on activate.
   - Cache the current data release files (tract geometry, metrics, manifest) keyed by release version.
   - Network-first for API calls, falling back only to public, unauthenticated content.
3. Never cache authenticated responses: skip any request that carries an `Authorization` header or cookie, any `/api/*`
   response containing agent output, `/agents`, and Supabase Auth/REST calls. Do not cache tokens in Cache Storage.
4. Offline UX: show the cached release with its version and date ("data as of ..."), mark the view as offline, and disable
   actions that need the network. Never present stale forecast or alert data as current.
5. Install: use `beforeinstallprompt` only as an enhancement (not all browsers fire it). iOS and iPadOS have no prompt; show
   in-app instructions for Share then Add to Home Screen. Android may install as a WebAPK or a shortcut.
6. Updates: when a new service worker is waiting, tell the user and reload on consent; do not mix shell versions.
7. Respect the CSP and headers in deployment-architecture.md §4 (`connect-src` limited to the Supabase project).

## Quality bar
- Lighthouse-style installability holds in Chromium; WebKit run in CI approximates iOS Safari but does not replace a device.
- After sign-out, nothing private is readable from Cache Storage or offline pages.
- Offline pages meet the same WCAG 2.2 AA bar as online pages.

## Common failure modes
- Cache-first on `/api/*`, serving one user's agent output or a stale job status.
- Precaching large release files beyond what the device needs; cache only the current release.
- Forgetting to delete old caches, so users keep an outdated app shell after a deploy.
- Relying on `beforeinstallprompt` on iOS.
- Icons missing a 512x512 size, failing Chromium install.

## Validate
- Manifest validation test (fields and icon sizes) required by ADR-0008.
- Playwright tests on Chromium and WebKit: offline reload shows shell and release; authenticated requests are absent from
  Cache Storage after login and logout.
- Manual check on a real iOS and Android device before release; report it as not done if no device was used.

## Knowledge
- docs/architecture/system-architecture.md, docs/architecture/deployment-architecture.md §4
- docs/architecture/decisions/ADR-0008-testing-and-accessibility-gate.md, ADR-0003-map-stack-maplibre-static-tiles.md
- docs/architecture/platform-limits.md §5
- knowledge/pwa-mobile-engineer/ (step 8)
- https://web.dev/articles/add-manifest
- https://web.dev/learn/pwa/installation
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
