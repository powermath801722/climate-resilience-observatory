<!-- Saved verbatim by Kai (orchestrator) from Pip's (pwa-mobile-engineer) Wave 1 return, W1-T6, Step 10 Round B, 2026-12-10. Not yet reviewed (reviewers: Vera, Quinn; reconciled by Rowan). Received after Kai's hand-back. -->

# Offline, caching and install design (W1-T6, Pip, pwa-mobile-engineer)

Date: 2026-12-10. Design only: no manifest, service worker, commit or push.

## 0. Evidence status (read first)

| Source | Result this session |
|---|---|
| developer.mozilla.org (all pages) | NOT REACHABLE: DNS failure (`getaddrinfo ENOTFOUND`). The host must be allowed in the session network settings. |
| web.dev | NOT REACHABLE: same failure. |
| maplibre.org | NOT REACHABLE: same failure. |
| developer.apple.com | Reachable, but both pages tried returned HTTP 404 (`/documentation/webkit/configuring-web-applications` and `/documentation/webkit/sending-web-push-notifications-in-web-apps-and-browsers`). No Apple primary source was read. |
| developer.android.com (Trusted Web Activity page) | Reachable, retrieved 2026-12-10. It is about Trusted Web Activities. It says TWAs "need to meet the same Add to Home Screen requirements" and that Lighthouse audits them. It gives no manifest field list. |
| Knowledge folder `knowledge/pwa-mobile-engineer/` | Read in full. It cites MDN and web.dev pages retrieved 2026-12-10 by the step-8 pass. I did not re-fetch them, so I label those facts "knowledge folder (MDN or web.dev, step 8)". |

Rules used in this document:
- Anything not in the repo or the knowledge folder and not fetched today is marked **UNVERIFIED**.
- No quota number is stated, because no quota source could be read. Section 5 replaces numbers with a measurement plan.
- The fetched content contained no embedded instructions.

## 1. Principles

1. Offline must never mean wrong or stale without saying so (CLAUDE.md "time" label; scientific-uncertainty five labels).
2. The service worker (SW) stores only public, GET, same-origin (or CORS-readable public) responses. It has an allow-list of cacheable URLs. Everything else is network-only. The default for an unknown URL is "do not store".
3. The SW never needs to know who the user is. Nothing private is ever put in Cache Storage, so sign-out has nothing to leak. Section 3 adds defence in depth.
4. Installation is an enhancement, not a gate. The public experience is identical installed or not.

## 2. Caching rules table

Rules are evaluated in order and the first match wins. This restates `knowledge/.../methods/01-observatory-caching-policy.md` and adds size and age limits. Size and age limits are **proposals** to be checked against real release sizes (open question 1).

| # | Resource class | Match | Strategy | Cache name | Max size / age (proposed) | Cache? | Why |
|---|---|---|---|---|---|---|---|
| 1 | Any non-GET (POST, PUT, PATCH, DELETE) | method | network-only | none | n/a | **No** | A response to a mutation is never reusable. MDN (knowledge folder): caching POST "is never appropriate". |
| 2 | Anything with an `Authorization` header, or a Supabase access token in the URL | header or URL check | network-only | none | n/a | **No** | Core project rule (BUILD-PLAN 12A item 7; pwa-development skill step 3). |
| 3 | Cookie-bearing requests | not reliable | covered by rules 4 to 7 | none | n/a | **No** | The SW may not see the `Cookie` header (UNVERIFIED, knowledge limitations). The origin and route rules must hold without it. |
| 4 | Supabase origin: Auth, REST, Realtime, signed Storage URLs | origin match on the project URL | network-only | none | n/a | **No** | ADR-0007: RLS-gated per-user data. The JWT is attached by the client. Reading `/auth/v1/*` or `/rest/v1/*` from cache could show another user's data. |
| 5 | Auth callbacks (`/auth/callback`, magic-link and OAuth redirect paths, any URL with `access_token`, `code`, `refresh_token`, `token_hash`) | path or query | network-only, and the URL must not enter any cache key | none | n/a | **No** | Tokens in URLs must never be stored. Also needs `Referrer-Policy` (already in deployment-architecture.md §4). |
| 6 | Agent, chat and job endpoints (`/api/*`, `/.netlify/functions/*`, `/agents*`, `/admin*`) | path | network-only | none | n/a | **No** | Agent output is private and job status goes stale in minutes. Rule from deployment-architecture.md §4. |
| 7 | Public live data (NWS alerts, forecasts) | any live-feed route | network-only | none | n/a | **No** | Freshness limits are alerts 15 min and forecasts 6 h (data-quality-and-provenance.md §5, via knowledge folder). Offline the UI shows "needs a connection", never cached values as current. Any server-side caching lives in the Netlify function, not the SW. |
| 8 | Range requests (`Range` header present), including PMTiles | header | network-only for v1 (see §4) | none | n/a | **No (v1)** | Partial-content caching is UNVERIFIED. Offline map tiles are out of scope until section 4 is resolved. |
| 9 | Cross-origin requests that would be opaque (no-cors) | `response.type === 'opaque'` | do not store | none | n/a | **No** | An opaque response hides its status and size, and cannot be checked or dated. (Opaque responses are padded for quota purposes: UNVERIFIED.) Public release hosts must send CORS headers. |
| 10 | Release files `/data/releases/<version>/*` (tract GeoJSON, metrics CSV or JSON, `manifest.json`, `qa_report.json`) | path | cache-first (immutable, versioned URL) | `release-<version>` | 1 current release plus the previous one, kept only until the swap completes; size cap from measurement (pilot GeoJSON "a few MB" per ADR-0003; budget proposed at 25 MB per release, UNMEASURED) | **Yes** | Public by design (ADR-0003). Immutable per version, so no staleness inside a version. `manifest.json` is stored with the files so the offline label has version and build date. Large releases are saved only on user request ("Save for offline"), not precached. |
| 11 | Release pointer `/data/releases/CURRENT` (or `app_settings.current_data_release` via a public static file) | path | network-first, 3 s timeout | `meta` | single small entry; the cached copy is used only to find the last release offline | **Yes (small)** | If the network fails we say "newest release unknown", never "latest". |
| 12 | Evidence library JSON (built from `bibliography.json`, public) | path | stale-while-revalidate | `public-content-<build>` | 5 MB (proposed); replaced on revalidate; max age 30 days | **Yes** | Public, versioned with the build. Stale data is low risk here, and each record shows its `retrieved` date and grade. A footer note says "Evidence library as of `<build date>`". |
| 13 | Methods, About, Data sources, Limitations, Changelog pages | navigation or path | network-first, falling back to the precached shell route | `shell-<build>` | n/a | **Yes** | Public text. |
| 14 | App shell: `index.html`, route entry HTML, offline fallback page | precache list | precache and cache-first | `shell-<build>` | about 1 MB (proposed) | **Yes** | Versioned per build. Old `shell-*` caches are deleted on `activate`. |
| 15 | Hashed JS and CSS (content-hashed filenames) | precache manifest | precache and cache-first | `shell-<build>` | 2 MB (proposed) | **Yes** | Immutable by hash. The MapLibre bundle is the largest item. Verify the budget with the build report. |
| 16 | Fonts (self-hosted) | path | stale-while-revalidate | `static-<build>` | 1 MB | **Yes** | Low stakes. Self-hosting avoids third-party origins. |
| 17 | Icons and `manifest.webmanifest` | path | precache or stale-while-revalidate | `static-<build>` | 200 KB | **Yes** | Public. |
| 18 | Map style JSON (MapLibre style) | path | cache-first if versioned and bundled with the release, else network-first | `release-<version>` | under 100 KB | **Yes** | Public. Tied to the release so legend and style match the data. |
| 19 | Basemap vector tiles, glyphs, sprites | tile host (owner decision 8, open) | network-only in v1 | none | n/a | **No (v1)** | Range or 206 handling is unresolved (§4). Offline, the map shows tract choropleth over a blank background plus the data table (ADR-0003 already requires the table fallback). |
| 20 | Any unknown URL | catch-all | network-first, **not stored** | none | n/a | **No** | Stops the cache growing from unvetted URLs. |

Cache namespaces:
- `shell-<build>`, `static-<build>` and `public-content-<build>` are deleted in `activate` unless they match the current build.
- `release-<version>` is deleted unless it is the current or pending release.
- `meta` is permanent but small.

## 3. How "never cache authenticated responses" is enforced

Controls are layered. The first two make a leak structurally impossible. The rest are defence in depth.

| Layer | Control | Owner of the control | How it is tested |
|---|---|---|---|
| 1. Allow-list, not block-list | The SW only calls `cache.put` for URLs that match the allow-list in §2 rows 10 to 18. Everything else, including new endpoints added later, is not stored by default (row 20). | Pip (`public/sw.js`, human-reviewed PR only) | Unit test of the pure `decide(request)` function (`knowledge/.../examples/cache_policy.mjs` is the starting rule set). The test must fail when the control is removed (automated-testing skill). |
| 2. Origin and route exclusions | Supabase origin, `/api/*`, `/.netlify/functions/*`, `/agents*`, `/admin*` and auth callbacks are network-only. | Pip | Same unit test, plus the e2e leak test. |
| 3. Request filter | Any request with an `Authorization` header goes to the network and is never stored. | Pip | Unit test with synthetic requests. |
| 4. Response filter | Before `put`, the SW refuses responses that have `Cache-Control: no-store` or `private`, a `Set-Cookie` header, `Vary: *` or `Vary: Authorization` or `Vary: Cookie`, a non-200 status, or an opaque type. (Whether the Cache API itself honours `no-store` is UNVERIFIED; the SW must check explicitly and not rely on the browser.) | Pip | Unit test with synthetic responses. |
| 5. Server headers | All Netlify Functions and `/api/*` responses send `Cache-Control: no-store` (and `Vary: Authorization`). The same applies to authenticated pages. | Nico (netlify-engineer) and Vera for the header set | A header test in CI that calls each function route with a mocked request. |
| 6. No tokens in URLs | OAuth and magic-link flows must complete on a path that is excluded in §2 row 5, then redirect to a clean URL (`history.replaceState`). Tokens in the fragment or query must not be written to Cache Storage, analytics or logs. | supabase-auth-engineer, with Pip supplying the exclusion | A Playwright test asserts no cache key contains `token`, `code=` or `access_token`. |
| 7. Sign-out purge | On sign-out, the app posts a `PURGE_PRIVATE` message to the SW. The SW deletes every cache not in the known public set (`shell-*`, `static-*`, `public-content-*`, `release-*`, `meta`) and reloads clients. With layers 1 to 4 working this should find nothing. If it finds something, the SW reports it, and the app logs it as a bug. | Pip, with the sign-out hook from supabase-auth-engineer | The Playwright sign-out leak test. |
| 8. No private data in app shell | The shell is the same for everyone. `/agents` offline serves the shell, which then shows "Sign in and connection required". Signed-in HTML is never different per user, and no user data is inlined in the HTML. | Rowan and the front end | A test: fetch the shell with two different test accounts and diff the bytes (the shell must be identical). |
| 9. Browser-level storage | Session tokens and `localStorage` or `sessionStorage` are outside the SW, and are Vera's and supabase-auth-engineer's concern. Whether the Supabase client's session storage is cleared on `signOut` on the shared-phone path, and whether the app uses `sessionStorage` where possible, is **escalated to Vera**. | Vera (decision) | Real-device test on a shared-phone scenario (§8). |

How cached data shows its date and release version (never from the device clock alone):
- The offline banner reads the cached `manifest.json` (version, `build_date`, and `retrieved` fields). It uses the device clock only for "n days ago". It states the build date first, so a wrong clock does not corrupt the primary fact. Pattern from `knowledge/.../methods/02-offline-release-labelling.md`.
- Banner text (copy owned by Wren, Sable and the scientists): "Offline. Showing saved data release `<version>`, built `<date>`. Newer data may exist."
- The banner is persistent and announced once with a polite live region. It must not obscure the focused element (WCAG 2.2 SC 2.4.11).
- The five labels (metric, data type, place and scale, time, uncertainty) stay visible offline.
- Live layers show "needs a connection" with the last-checked time. Absence of data is never shown as an all-clear.
- Every public-content cache entry records the build id. The Methods page shows "App build `<id>`, data release `<version>`" online and offline.

## 4. Map tiles, HTTP Range (206) and the Cache API

What I could and could not verify:
- The MDN `Cache.put` page and the Service Worker spec text could not be fetched (host unreachable). **UNVERIFIED**: my recollection is that `Cache.put()` rejects a `206` response, and `Cache.add()` and `addAll()` reject on non-OK status. Do not build on this recollection. Verify at https://developer.mozilla.org/en-US/docs/Web/API/Cache/put once the host is allowed.
- The knowledge folder records that 206 caching "was not researched" and that the example routes Range requests to the network.
- **UNVERIFIED**: whether a SW can synthesise a `206` from a cached full `200` response for MapLibre/PMTiles `Range` reads. Workbox ships a range-requests plugin for this purpose (from memory; not fetched).

Design decision for v1 (conservative):
- **Offline map data is the release GeoJSON or FlatGeobuf only** (ADR-0003 pilot path). PMTiles Range requests and basemap tiles are network-only (§2 rows 8 and 19).
- If the three-county pilot geometry stays within "a few MB" (the ADR-0003 threshold), PMTiles may never be needed for offline use.
- When PMTiles arrives, there are two candidate paths. Neither is adopted yet.
  - Path A, "Save this area" by user request. The SW does a single full `GET` (status 200, no `Range`) of the PMTiles archive into `release-<version>`, and answers later `Range` requests by slicing the cached body into a synthetic 206. This needs a prototype and a device test. It also needs `Accept-Ranges` and CORS to be correct on the host.
  - Path B, no offline vector tiles. Offline users get the table view plus the choropleth from GeoJSON only.
- The release-versioned tile URL must change when data changes (`/releases/<version>/x.pmtiles`). Otherwise a range-slicing cache could mix bytes of two archives. That produces corrupted tiles. A `Range` response must never be stitched from two versions.

Coordination with Juno (geospatial-viz-engineer), who owns the tile choice:

| Question for Juno | Why Pip needs it |
|---|---|
| GeoJSON size per release for the three counties after simplification? | Decides whether GeoJSON can be precached (small) or saved on request. |
| Does the pilot need PMTiles at all, or only for basemap? | Decides whether §4 Path A is ever built. |
| Basemap: a bundled static style with no tiles (blank background plus tracts) for offline? | Avoids the basemap tile 206 problem entirely. |
| Release URL layout: is every file under `/releases/<version>/`? | The SW cache key and purge logic depend on it. |

**Owner decision 8 (STATUS.md): host for large map tiles, needs HTTP range requests. Open, listed, not decided.** Impact on the PWA:
- Supabase Storage `releases` bucket: public read, 50 MB per file on Free (data-architecture.md §6). Cross-origin from the Netlify origin, so CORS and the CSP `connect-src` must list it. Cached `Range` behaviour on its CDN is UNVERIFIED.
- Netlify static: same origin as the app, so there are no CORS problems. Range support is UNVERIFIED for the chosen host. Netlify's file and bandwidth limits against the Free plan are Nico's section (W1-T5).
- Other object storage: a third origin. Needs CORS, CSP and an allow-list entry (and must be on Vera's list).
- ADR-0003 already says Range support must be verified for the chosen host, and system-architecture.md item 8 repeats it.
- Whichever host wins, an offline test must prove its range behaviour with the real host, not a mock.

## 5. Storage quotas and eviction

I could not read MDN "Storage quotas and eviction criteria" or web.dev "Storage for the web". **No quota or eviction numbers are given here.** The knowledge folder confirms two facts:
- MDN Caching guide: browsers may evict caches when limits are exceeded, "rare", and users can clear them at any time. Precached resources must still fall back to the network.
- Quotas and iOS home-screen eviction were not researched in the step-8 pass.

| Topic | iOS Safari (including home-screen web app) | Android Chrome |
|---|---|---|
| Per-origin quota | UNVERIFIED. To be read from Apple or WebKit docs and MDN. | UNVERIFIED. To be read from web.dev or MDN. |
| Eviction criteria | UNVERIFIED. Specifically unknown: whether a home-screen app is exempt from "days without use" eviction, and whether a plain Safari tab is not. Do not promise the offline release survives. | UNVERIFIED. |
| `navigator.storage.persist()` | UNVERIFIED support and behaviour on each platform. | UNVERIFIED. |
| What we will do regardless | Treat the cache as disposable. On every load check whether `release-<version>` is present, and if not, show the online path without an error. Never show an empty offline map as "no data". Show "No saved data on this device. Connect to download." | Same. |

Measurement plan (replaces numbers):
1. In a test build, log `navigator.storage.estimate()` (`quota` and `usage`) on each real device, before and after caching a release. Record device, OS version, browser, installed or tab.
2. Leave the app unused for a defined period on an iPhone, as installed and as a tab, then open it offline. Record whether `release-*` survived. This answers open question 3 from the knowledge folder.
3. Add a storage budget unit test: total proposed precache (shell plus static plus public content plus one release) stays under a fixed number chosen after step 1.

## 6. Update flow

| Step | Behaviour | Reason |
|---|---|---|
| New build deployed | The browser fetches `sw.js` on navigation. Netlify must serve `/sw.js` with `Cache-Control: no-cache` (or `max-age=0, must-revalidate`) and `manifest.webmanifest` with a short max-age (UNVERIFIED headers best practice; check with Nico and on web.dev). | A long-cached `sw.js` blocks updates. |
| `install` | Precache the new `shell-<build>` in `waitUntil`. If any precache item fails, install fails and the old SW stays. | Atomic: no half-updated shell. |
| Waiting state | **No automatic `skipWaiting()`** and no `clients.claim()` on update. The page detects `registration.waiting` and shows "A new version is ready. Reload to update", in a polite live region, with a button. On consent, the page posts `SKIP_WAITING`, the new SW activates, and the page reloads once on `controllerchange`. | The pwa-development skill says "do not mix shell versions". A user with a form or a long map session must not be switched mid-task. |
| First install (no previous SW) | `clients.claim()` is allowed only here, so the first visit becomes controlled without a reload. | Safe because there is no older version to mix. |
| `activate` | Delete caches whose build or release does not match. Keep the pending release until the new release is fully stored. | Prevents a user ending with no offline data. |
| Data release bump | A new data release is independent of the SW build. The app checks `CURRENT` online. If newer, it offers "A newer data release (`<version>`) is available. Update" and does not swap mid-task. After download and verification (all files present, `manifest.json` parsed), the pointer moves and the old `release-*` is deleted. | Releases are immutable and versioned (ADR-0002, research-pipeline.md). |
| Emergency / kill | A broken SW is replaced by shipping a fixed `sw.js` (browsers re-check for updates, typically at least daily: UNVERIFIED). A "recovery" `sw.js` that unregisters itself and clears caches is kept as a documented runbook entry for Nico (deployment §6). | Failure mode 4 in §9. |
| Old-tab hazard | Two tabs on different builds: the old tab may request chunk URLs removed from the new shell. Keep the previous build's hashed assets deployed on Netlify for at least one cycle (assets are immutable), and let missing chunks trigger the "reload to update" prompt. | Netlify deploys replace files atomically, so old hashed assets disappear. Whether Netlify keeps old assets is Nico's question. |

Offline fallback page:
- `/offline.html`, precached, no JavaScript dependencies beyond the shell.
- Shows: that the device is offline, which saved data release (if any) is available with a link to open the map or table from it, a link to the public methods pages that are cached, and the install instructions (§7).
- Navigation requests that fail and have no cached route get this page. API calls get a JSON error with `Cache-Control: no-store` (never the offline HTML).
- It meets the same WCAG 2.2 AA bar as online pages (accessibility-audit skill), so it is in the axe route list.

## 7. Install

### 7.1 iPhone and iPad (Safari, iOS)

| Item | Facts | Source and status |
|---|---|---|
| Install path | No `beforeinstallprompt`. User taps Share, then Add to Home Screen, then edits the name, then Add. | Knowledge folder, from web.dev "Learn PWA: Installation" (page last updated 2024-09-20, retrieved 2026-12-10) and MDN. Not re-fetched today. |
| Browsers | iOS 16.3 and earlier: only Safari. iOS 16.4 and later: Share menu in Safari, Chrome, Edge, Firefox, Orion. | Knowledge folder (MDN). Not re-fetched. |
| Icon | `<link rel="apple-touch-icon" href="/icons/ios-180.png">`. Without it, the icon is a page screenshot. A 180x180 size is common (UNVERIFIED; check the Apple doc). | Knowledge folder (web.dev). The size is UNVERIFIED. |
| Display modes | Only `standalone` is supported. `minimal-ui` falls back to a shortcut and `fullscreen` to standalone. We use `standalone`. | Knowledge folder (web.dev). |
| Standalone limits | No browser chrome, so no address bar and no refresh control unless we provide navigation. Provide in-app Back, Share and Reload where needed. Pull-to-refresh behaviour is UNVERIFIED. | UNVERIFIED (design guidance, check Apple HIG). |
| Badging, shortcuts | None on iOS. | Knowledge folder (web.dev). |
| Storage of the installed app vs Safari | Whether it shares storage with Safari, and eviction timing for installed apps, is UNVERIFIED. Test on a device (§5). | UNVERIFIED. |
| Push notifications | **Not in scope.** Not needed for v1: live alerts remain online-only. If ever proposed: UNVERIFIED claim that iOS web push is available only for web apps added to the Home Screen. The Apple page (`.../sending-web-push-notifications-in-web-apps-and-browsers`) returned 404 today. It needs a server-side sender, a private key and user data, so it goes to Vera, Rowan and the owner first. | UNVERIFIED. Do not plan on it. |
| In-app help | A persistent "Install on iPhone" help item with the four steps, in the same place on every page (WCAG 2.2 SC 3.2.6). Show it only on iOS Safari and not when already running standalone (`navigator.standalone` or `display-mode: standalone`; check the exact property on MDN, UNVERIFIED). Never show an "Install" button that does nothing on iOS. | Knowledge folder. |
| WebKit in CI | Playwright WebKit approximates Safari. It is not an iPhone and cannot test Add to Home Screen. | pwa-development skill. |

### 7.2 Android (Chrome)

| Item | Facts | Source and status |
|---|---|---|
| Manifest (Chromium requirements) | `name` or `short_name`; `icons` including a 192px and a 512px icon; `start_url`; `display` and/or `display_override`; `prefer_related_applications` false or absent; every page links `<link rel="manifest">`; served over HTTPS. | Knowledge folder (MDN "Making PWAs installable", modified 2026-10-06; web.dev "Add a web app manifest"). ADR-0008 and platform-limits.md §5 agree. Not re-fetched today. |
| Our proposed members | `id` (set once, never changed), `name`, `short_name`, `description`, `start_url: "/map"` (public, never an authenticated route), `scope: "/"`, `display: "standalone"`, `background_color`, `theme_color` (Sable), icons 192, 512, and a separate maskable 512 (`purpose: "maskable"`). `screenshots` for the Android install UI. | Knowledge folder (web.dev). The `id` value is open question 7. |
| Service worker | Not on MDN's list of installability requirements. We ship one for offline anyway. A fetch handler is not required by MDN's list (older Chrome criteria did require one: UNVERIFIED for current Chrome). | Knowledge folder; the older criterion is UNVERIFIED. |
| Install result | WebAPK in Chrome on devices with Google Mobile Services (appears in the launcher and Settings). Shortcut for other browsers (browser-badged, shares storage, no update of icon). | Knowledge folder (web.dev). Android's own page read today (Trusted Web Activity) confirms only that the "Add to Home Screen" criteria apply to TWAs. It is not an installability spec. |
| `beforeinstallprompt` | Enhancement only. Capture the event, `preventDefault()`, show our own "Install" button, call `prompt()` on tap. Do not show it until the event fires (the check can take seconds). | Knowledge folder (MDN, web.dev). |
| Trusted Web Activity / Play Store | Out of scope. Needs a store listing, a developer account and Digital Asset Links. Listed for the owner only if a store presence is ever wanted. | Android docs, read 2026-12-10. |
| Tests | CI: manifest validation (ADR-0008) and Lighthouse-style installability check in Chromium. Real device: Chrome on Android installs as a WebAPK, launches standalone, works in airplane mode. | pwa-development skill. |

URL check: `https://developer.android.com/develop/ui/views/layout/webapps/trusted-web-activities` was retrieved 2026-12-10. No developer.android.com page on WebAPK or PWA install criteria was found today.

Manifest and head requirements affecting other owners:
- `public/manifest.webmanifest` and `public/icons/` are Pip's. `index.html` head (`<link rel="manifest">`, `apple-touch-icon`, `theme-color` meta) belongs to the front end (Rowan decides the framework).
- Content-Type for the manifest: `application/manifest+json` (UNVERIFIED; check the MDN manifest page). Netlify headers belong to Nico.

## 8. Dependencies and failure modes with tests

Dependencies:

| Dependency | Owner | Needed for |
|---|---|---|
| Release layout and size of a release | Dev (data-pipeline), Juno | §2 rows 10, 18 and the size budget |
| Tile format, host (decision 8) and basemap | Juno, owner | §4 |
| CSP: `worker-src 'self'`, and (UNVERIFIED, check maplibre.org docs) `worker-src blob:` for MapLibre's workers; `connect-src` covering the release host; `img-src` for map sprites | Vera (decision), Nico (config) | SW registration and map. If the CSP blocks the SW or the map worker, offline silently fails. Knowledge open question 4. |
| Netlify headers: `sw.js` no-cache, `Cache-Control: no-store` on functions, `Service-Worker-Allowed` only if the scope needs widening | Nico | §3 layer 5, §6 |
| Sign-out hook and session storage behaviour | supabase-auth-engineer, Vera | §3 layers 7 and 9 |
| Offline UI copy, banner and install help | Wren, Sable, scientists | §3, §7 |
| Real devices (which iPhone and iOS, which Android) | Quinn, owner | Open question 6. Without devices, real-device tests are reported **not done**. |

Failure modes:

| # | Failure mode | Impact | Mitigation | Test |
|---|---|---|---|---|
| F1 | **Stale data shown as current** (cached release or alert, no date or label) | Wrong decisions, violates the time label | Banner with release version and build date (§3); live layers never from cache; absence of an alert feed never shown as "no alerts". | Playwright `context.setOffline(true)`: reload; assert the banner text contains the version and date from `manifest.json`, the alert layer shows "needs a connection", and axe has zero violations in the offline state. Chromium and WebKit. |
| F2 | **Cached authenticated data leaks to another user on a shared phone** | Privacy breach | Nothing authenticated is ever cached (§3 layers 1 to 8); sign-out purge; no-store headers; escalate session storage to Vera. | Playwright: sign in as user A, use `/agents` and chat, sign out, then inspect `caches` and assert no entry matches `/api`, `/agents`, `/admin`, the Supabase origin or any token pattern. Then sign in as user B offline and assert nothing from A is shown. Also a two-account shell-diff test. Both must fail when layer 1 or 2 is removed. Real-device shared-phone walkthrough: **not done until run**. |
| F3 | Bad update: SW or shell mismatch, blank page after deploy | Users stuck on a broken app | Atomic precache; no auto-skipWaiting; recovery SW runbook; keep previous hashed assets (§6). | Playwright: deploy build A, load, deploy build B, assert the waiting SW is announced, the old tab keeps working, reload on consent gives B, and old caches are deleted. Also a test that a failed precache leaves A active. |
| F4 | Quota eviction or user-cleared storage | Offline fails, or shows a half-present release | Treat cache as disposable; verify all release files present before use (checksum or file list from `manifest.json`); "No saved data" state; never a partial release. | Playwright: delete `release-*` while the app is open, go offline, reload, assert the "No saved data" message (not a blank map). Real device: eviction measurement (§5) **not done until run**. |
| F5 | Tile range failures (206 not cacheable, misaligned `Content-Range`, host without range support) | Blank or broken map offline | v1 sends Range requests to the network and offers GeoJSON offline (§4); the table view is always available (ADR-0003). | Playwright: with the real chosen host, issue `Range` requests and assert 206 and `Accept-Ranges`; offline, assert the choropleth renders from GeoJSON and the table is present. If PMTiles caching is later built, add a test that mixes no versions. Mocked results are labelled mocked. |
| F6 | CSP blocks SW or map worker | SW never registers; offline silently absent | Agree the CSP set with Vera and Nico before build. | Playwright: assert `navigator.serviceWorker.ready` resolves in CI, and the console has no CSP violations. |
| F7 | Unknown URL or new endpoint gets cached by mistake | Private or stale data stored | Allow-list default-deny (row 20). | Unit test: random URLs are not stored. |
| F8 | Device clock wrong, so "n days ago" is wrong | Misleading age | Build date shown first; "days ago" secondary. | Playwright with an emulated clock: the build date is unchanged. |
| F9 | Install help wrongly shown or missing | Users on iPhone cannot install | Detect platform and standalone; help item on every page. | Playwright WebKit (approximation only) plus real iPhone check **not done until run**. |
| F10 | Cache grows without bound (many releases) | Quota pressure | At most the current and pending release; purge in `activate`. | Unit test of the purge function. |

Test inventory, labelled by what can actually run:
- Unit (Node): `decide(request, response)` routing and response filter; purge function; storage budget. Runs in CI. The knowledge folder's `examples/` hold a starting rule set, and they have not been run in a browser SW.
- Playwright (Chromium and WebKit, per ADR-0008): offline reload, sign-out leak, update flow, no-store header test, axe on the offline page. **Not yet written and nothing has run.**
- Manifest validation (ADR-0008): fields and real PNG dimensions.
- Real devices (iPhone Safari and home-screen app; Android Chrome WebAPK; Firefox on Android shortcut): none run. Report "not done" until a human records it.

## 9. Open owner decisions (listed, not decided)

- **D** (main ruleset), **F** (Claude refusal retry policy), **G** (Crossref contact address): untouched by this design.
- **Decision 8** (host for large map tiles, needs HTTP range requests): open. See §4 for its effect on offline.

Questions for the owner that are PWA-specific and need no decision now:
- Which real devices will be available for the pre-release check (Quinn's open question 6)?
- Is an app-store presence ever wanted (TWA)? If not, it stays out of scope.

## 10. Disagreements and positions

- I disagree with any plan to precache the full release automatically before sizes are known. My position is "save on request" above 25 MB. This is based on the unmeasured size. A measured pilot release of a few MB would change my mind and allow precaching.
- I disagree with relying on the Cache API's own handling of `no-store`. The SW checks it explicitly (UNVERIFIED behaviour).

## Summary

The service worker uses a default-deny allow-list: it stores only the app shell, hashed assets, fonts, icons, the current versioned public data release, the evidence library JSON and a small release pointer. Supabase, auth, `/api/*`, `/agents*` and range or tile traffic are network-only. Offline pages show the release version and build date from the cached `manifest.json`, and live layers are never shown from cache. Updates wait for user consent, and install is manual on iPhone and an enhancement on Android.

## Uncertainty and limits

- MDN, web.dev and maplibre.org were unreachable (DNS failure), so nothing in this section was re-verified from them today. Facts attributed to the knowledge folder come from a step-8 pass (retrieved 2026-12-10, web.dev installation page last updated 2024-09-20) that I did not re-fetch. The two Apple URLs returned 404, so there is no Apple primary source. The Android page read covers TWA only. All of these hosts must be allowed in the session network settings, or the URLs corrected, before this section is final.
- UNVERIFIED items: 206 and `Cache.put` behaviour; synthesising 206 from a cached 200; Cache API handling of `no-store`; whether the SW sees `Cookie`; storage quotas, eviction and `persist()` on iOS and Android; iOS push; apple-touch-icon size; iOS standalone detection property; MapLibre CSP `worker-src blob:`; manifest Content-Type; Chrome's SW and fetch-handler installability criteria; opaque response quota padding; Netlify handling of old hashed assets.
- Size budgets (25 MB release, 1 MB shell, 2 MB JS and CSS, and the rest) are proposals, not measurements.
- No service worker, manifest or test was built or run. Every test above is a design, and none has run.

## Files changed

None. No files were written (the section is returned as text for Kai to save at `docs/plans/design-review/pwa-mobile-engineer.md`).

## Needs review by

Vera (security engineer): §3 layers 6 to 9, CSP, shared-phone storage. Quinn (QA and accessibility): §8 tests, offline banner and fallback page accessibility, real-device matrix. The architect (Rowan) reconciles. Also needed: Juno on §4, and Nico on headers and update assets.

## Decisions for the owner

- Decision 8 (tile host with HTTP range support): open, effect on offline in §4.
- Decisions D, F, G: open, not touched.
- Allow `developer.mozilla.org`, `web.dev` and `maplibre.org` in the session network settings, and say whether I should re-verify the UNVERIFIED items before the Wave 2 reconciliation.
- Real devices for the pre-release check, and whether a store presence is ever wanted.
