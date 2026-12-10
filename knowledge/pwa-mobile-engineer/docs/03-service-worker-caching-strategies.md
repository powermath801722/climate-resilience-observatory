---
title: Service worker caching strategies and what must never be cached
agent: pwa-mobile-engineer
sources:
  - {url: "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching", retrieved: "2026-12-10", institution: "MDN (page last modified 2025-06-12)"}
  - repo: docs/architecture/deployment-architecture.md section 4 (service worker rule) and section 3 (secrets)
  - repo: docs/architecture/security-architecture.md
  - repo: .claude/skills/pwa-development/SKILL.md
summary: The strategies MDN describes (precache + cache first, stale-while-revalidate, network first, network only), when each fits our resources, and the hard rule that authenticated, agent and Supabase responses are never stored.
related: [knowledge/pwa-mobile-engineer/examples/cache_policy.mjs, knowledge/pwa-mobile-engineer/methods/01-observatory-caching-policy.md]
---

# Service worker caching

## 1. Mechanics (MDN Caching guide, 2026-12-10)

- Three building blocks: Fetch API, Service Worker API (the `fetch` event fires for page loads and subresources the SW
  controls), Cache API (Request/Response pairs, usable from page and SW).
- **When to cache:** precache in `install` (if caching fails inside `waitUntil`, installation fails); on `fetch`; on
  user request (e.g. "save for offline", Background Fetch for large files); periodically (Periodic Background Sync).
- SW install time is **not** PWA install time: the SW installs on first visit even if the user never installs the app.
- Responses are streams: **clone** before putting a copy in the cache.
- Delete old cache versions in `activate`, when no older SW is running.
- Browsers may evict caches when storage limits are exceeded (rare per MDN); users can clear them any time. Precached
  resources should therefore still fall back to the network.

## 2. Strategies and where they fit

| Strategy (MDN) | Behaviour | Fits |
|---|---|---|
| Cache first (precached) | cache, else network and cache it | app shell for this build; immutable release files keyed by version |
| Stale-while-revalidate ("cache first with cache refresh") | serve cache, refresh in background | low-stakes, non-data assets (fonts, icons) |
| Network first | network, fall back to cache | release pointer (`CURRENT`), public methods pages |
| Network only | never cache | anything where "no response is better than a possibly-outdated response" (MDN's words); for us: alerts, forecasts, all `/api/*`, Supabase, authenticated routes, POST |

MDN: "for some types of requests, such as POST requests, caching is never appropriate".

## 3. Never cache (project rules)

| Never cache | Rule source |
|---|---|
| Any request with an `Authorization` header | pwa-development skill step 3 |
| `/api/*` responses containing agent output | deployment-architecture.md section 4 |
| `/agents`, `/admin` and other signed-in routes | pwa-development skill |
| Supabase Auth and REST calls; tokens in Cache Storage | pwa-development skill; deployment-architecture.md section 3 (browser only holds URL + publishable key) |
| Live alerts and forecasts presented as current when stale | data-quality-and-provenance.md section 5 (freshness limits: alerts 15 min, forecast 6 h) |

Implementation note: browsers normally hide the `Cookie` header from `Request.headers`, so a SW rule that inspects
cookies is not a reliable guard (not verified here; test it). The route and origin rules must hold on their own, as in
`examples/cache_policy.mjs`.

## 4. Updates

When a new SW is waiting, tell the user and reload on consent; do not mix shell versions (pwa-development skill step 6).
Name caches by build (`shell-<build>`) and by release (`release-<version>`) so `activate` can delete exactly the stale ones.

## Limitations

- Caching of HTTP Range (206) responses for PMTiles was not researched; the example routes Range requests to the network.
- Storage quotas per browser were not researched (MDN links "Storage quotas and eviction criteria"; not read).

## How this applies to the Observatory

Write the routing decision as a pure function with unit tests (example), then a Playwright test that signs in, uses the
agents page, signs out, and asserts that Cache Storage holds no response from `/api/*`, `/agents` or the Supabase origin.
