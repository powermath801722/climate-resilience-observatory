---
title: How we decide and test what the service worker caches
agent: pwa-mobile-engineer
sources:
  - {url: "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching", retrieved: "2026-12-10", institution: "MDN"}
  - repo: docs/architecture/deployment-architecture.md section 4; docs/architecture/research-pipeline.md section 5
  - repo: docs/architecture/decisions/ADR-0008-testing-and-accessibility-gate.md
summary: The Observatory's route table for the service worker, the order rules are evaluated in, and the tests that prove authenticated data never lands in Cache Storage.
related: [knowledge/pwa-mobile-engineer/examples/cache_policy.mjs, knowledge/pwa-mobile-engineer/docs/03-service-worker-caching-strategies.md]
---

# Observatory caching policy

## Rule order (first match wins; exclusions first)

1. Non-GET → network only.
2. Credentials visible on the request (`Authorization`) → network only, never store.
3. Supabase origin (Auth, REST, Storage signed URLs) → network only.
4. Third-party origins → not handled by our SW.
5. `/agents*`, `/admin*` → network only.
6. Range requests → network only (until 206 caching is researched).
7. `/api/*` → network only. Server-side caching for public live data (forecast, alerts) lives in the Netlify function.
8. `/data/releases/<version>/*` → cache first in `release-<version>` (immutable).
9. `/data/releases/CURRENT` → network first; cached copy only to find the last release offline.
10. Precached shell → cache first in `shell-<build>`.
11. Anything else → network first, **not stored** (do not let the cache grow with unknown URLs).

## Release caching

- Cache only the **current** release plus the one being replaced until the new one is fully stored (pwa-development
  skill: "cache only the current release"). Delete older `release-*` caches in `activate` or after a successful swap.
- Store the release `manifest.json` with the files: it supplies the version and build date for the offline label.

## Tests to run (ADR-0008) and how to report them

| Test | Tool | Pass condition |
|---|---|---|
| Routing unit tests | Node test runner on the pure `decide()` | all cases pass, invariant "credentialed never stored" holds |
| Offline reload | Playwright, Chromium and WebKit, `context.setOffline(true)` | shell loads; map or table shows the cached release with label |
| Sign-out leak test | Playwright | after login, agent use and logout, Cache Storage contains no `/api/*`, `/agents`, Supabase entries |
| Update flow | Playwright | waiting SW announced; reload on consent; old caches deleted |
| Real devices | iPhone (Safari), Android (Chrome, Firefox) | recorded as done or **not done**, never assumed |

Report which ran, with output; label anything mocked as mocked.

## Limitations

- WebKit in Playwright is not iOS Safari; home-screen app behaviour needs a device.

## How this applies to the Observatory

The route table is the specification for `public/sw.js`; changes to it go through a human-reviewed PR with the routing unit tests and the sign-out leak test attached.
