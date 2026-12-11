# Step 12A route map: every route, its page spec, its release and its build pattern

Author: Rowan (software-architect). Date: 2026-12-11. Status: plan for step 12A wave 1, not built.
Governed by [ADR-0021](../architecture/decisions/ADR-0021-front-end-stack-multi-page-vite.md) (multi-page static build).
Sources: `docs/product/information-architecture.md` §2 (routes), `docs/product/page-specs.md` (P01 to P36, C1 to C10),
`docs/BUILD-PLAN.md` 12A and 12B, ADR-0017 (roles per route), `design-review.md` §7 (service worker).

## 1. Legend

- **Release:** `12A` = Release 1 (public research platform); `12B` = Release 2 (signed-in, `super_admin` and workspace).
- **Build pattern** (ADR-0021 item 4):
  - `static`: pre-rendered text page, works without JavaScript.
  - `static+data`: pre-rendered shell; values come at run time from `data/releases/CURRENT` (ADR-0014 item 7) with the four
    states `no_release`, `ok`, `offline_cached`, `error`.
  - `static+live`: pre-rendered shell; live values from a `public-*` Netlify function, on load and on "Check again" only
    (page-specs §1.2.1).
  - `per-id`: one pre-rendered page per id known at build time.
  - `shell+rewrite`: one shell for every id, one `_redirects` 200 rewrite (Nico).
  - `server-gated`: signed-in; every request checked on the server against the route's allow-set (ADR-0017); never
    cached by the service worker.
- **Gate:** where a page spec says the content is blocked or S-unpublished, the route still ships in 12A with that state,
  so links never 404.
- **Cache:** service-worker class from design-review §7.

## 2. Release 1 (12A) routes

| Route | Spec | Page | Pattern | Lazy libs | Gate or blocked content | Cache |
|---|---|---|---|---|---|---|
| `/` | P01 | Home | static+live (alert strip) | none | Alert strip wording 1.2.1; release version shown when a release exists | shell |
| `/climate` | P02 | Climate: Now | static+live | none | `public-nws-alerts`, `public-nws-forecast`, `public-openmeteo-forecast` functions (Nico; Vera S6). S-stale interval per feed not set (page-specs W-6) | shell; live data network-only |
| `/climate/past` | P03 | Climate: Past | static+data | Observable Plot | Hot-nights block S-unpublished until its gate (P03) | shell, release |
| `/climate/future` | P04 | Climate: Future | static | none | **S-unpublished** until a multi-model, multi-scenario product exists (P04 gate) | shell |
| `/atlas` | P05 | Atlas (summary, table link, picker, legend, map) | static+data | MapLibre (WebGL only) | Compare-two-layers encoding per P05; LST sort rules (auditor ruling 1) | shell, release, geo |
| `/atlas/table` | P06 | Atlas table | static+data | none | Sort rule (ruling 1); page size 50 is a proposal | shell, release |
| `/atlas/tract/<geoid>` | P07 | Tract details (also the map sheet) | shell+rewrite | MapLibre only if the user opens the map | Rank band hidden before ruling 1j | shell, release, geo |
| `/atlas/layers/` and `/atlas/layers/<id>` | P08 | About this layer | per-id (from current release sidecars) | none | With no release: index shows "no data release yet" | shell, release |
| `/explore` | P11 | Explore | static+data | Observable Plot | Method warning chip always visible | shell, release |
| `/explore/groups` | P12 | Exposure by group | static | none | **S-unpublished** until owner decisions 4 and 5 and Ingrid's review | shell |
| `/explore/method` | P13 | Method warnings | static | none | none | shell |
| `/adapt` | P14 | Adapt index | static | none | Grades from the auditor's re-grade; no ordering by benefit | shell |
| `/adapt/<id>` | P15 | Intervention | per-id (from app content) | none | Effect ranges only where a cited study reports them | shell |
| `/adapt/compare` | P16 | Compare | static (selection in `?ids=`) | none | No totals or "winner" | shell |
| `/about` | P17 | About | static | none | none | shell |
| `/about/data-sources` | P18 | Data sources | static+data | none | Missing items listed as missing | shell, release |
| `/about/methodology` | P19 | Methodology | static | none | none | shell |
| `/about/glossary` | P20 | Glossary | static | none | From `knowledge/_shared/glossary.md` via app content (owner of copy: Wren) | shell |
| `/about/how-it-works` | P21 | How it works | static | none | none | shell |
| `/about/limitations` | P22 | Limitations | static | none | none | shell |
| `/about/governance` | P23 | Research governance | static | none | none | shell |
| `/about/changelog` | P24 | Changelog | static | none | Lists data and claim releases; empty state "no data release yet" | shell |
| `/about/resources` | P25 | Resources | static | none | Links: official docs, GitHub repo, https://mcp-api.netlify.app/ and /guide/ (BUILD-PLAN 12A) | shell |
| `/about/accessibility` | P10 | Accessibility statement | static | none | none | shell |
| `/about/privacy` | P09 | Privacy | static | none | **Copy blocked** on owner decision 2 (addresses) and answers from Vera and Nico; route ships with the facts known (no analytics stated only if true) | shell |
| `/help` | P26 | Help and install | static | none | Report a problem target (C7) is an owner choice; no backend in 12A | shell (reachable offline) |
| `/evidence` | P27 | Evidence library | static list + client filter | none | Count read from the generated index, never hard-coded | shell; evidence JSON stale-while-revalidate |
| `/evidence/<sourceId>` | P28 | Evidence record | per-id (407 from bibliography.json on 2026-12-11) | none | 6 records "citation metadata not yet verified" | shell |
| `/sign-in`, `/sign-up`, `/reset-password`, `/account` | P29 | Account | static; Supabase JS lazy | supabase-js | Sign-in methods per Sol; public sign-up is owner decision O1 (ADR-0021) | shell only; account data never cached |
| `/auth/confirm`, `/auth/reset`, `/auth/callback` | P29 (not in IA) | Auth landing pages from `src/auth/client.mjs` defaults | static; Supabase JS lazy | supabase-js | Drift: IA §2 does not list them; Wren to add | network-only (token-bearing URLs, design-review §7) |
| `/offline` | P31 | Offline fallback | static | none | none | precached |
| `/404` (Netlify `404.html`), `/500`, `/403` | P30 | Error pages | static | none | `/403` is reached only from 12B routes but ships now; 500 is a static page the shell links to on fatal errors | precached |

Count: 32 rows in 12A covering every spec P01 to P31 (P29 and P30 rows cover several paths each).

## 3. Release 2 (12B) routes

| Route | Spec | Page | Pattern | Gate |
|---|---|---|---|---|
| `/workspace/*` | P32 | Research workspace | server-gated | **Blocked**: `researcher`/`reviewer` roles not defined by ADR-0017; owner decision 1 |
| `/admin/agents` | P33 | Agents list | server-gated, `super_admin` only | Agent list JSON generated at build (BUILD-PLAN 12B item 1); never reads secrets |
| `/admin/agents/<name>` | P33 | Chat with one agent | server-gated, `super_admin` only | Streaming function; ADR-0012 kill switch first |
| `/admin/jobs` | P34 | Research jobs | server-gated, `super_admin` only | ADR-0006, ADR-0015 |
| `/admin/proposals` | P35 | Change proposals | server-gated, `super_admin` only | ADR-0001, ADR-0016; Vera signs off |
| `/admin/kill-switch` | P36 | Kill switch status | server-gated, `super_admin` only | ADR-0012 |

12B pages follow ADR-0021 too (static shell, data from functions after the server role check). The shells contain no
data and no role information; the service worker never stores `/admin*` or `/agents*` (design-review §7). If 12B client
state grows complex, ADR-0021 names Preact as the option to reconsider, by a new ADR.

## 4. Shared components (page-specs §1.1)

All are pure functions `props -> SafeHtml` (ADR-0021 item 3), usable at build time and in the browser, unit-tested as
strings with hostile input. Interactive behaviour is a separate small module where noted.

| Id | Component | Module (proposed) | Used on | Interactive part | Owner of look / words |
|---|---|---|---|---|---|
| C1 | Number card (value plus five labels on screen) | `src/ui/number-card.js` | P02, P03, P05, P07, P11 | none | Sable / Wren; labels from release sidecars |
| C2 | Caveat strip (not dismissible, never `role="banner"`) | `src/ui/caveat-strip.js` | every page that shows an easily misread value; all LST views | none | Wren; wording by scientists |
| C3 | Sources and caveats link (fixed position after title and C2) | `src/ui/sources-link.js` | every page | none | Wren |
| C4 | Badges: data-type chip (8 types), Measured/Modelled tag, "Certainty of evidence" and status | `src/ui/badges.js` | P02, P05 to P08, P11, P14 to P16, P27, P28 | none | Sable; vocabulary from `scientific-uncertainty.md` (closed list, build fails on an unknown value) |
| C5 | Chart (title with unit, source, dates, scope, text summary, table one tap away) | `src/ui/chart.js` + `src/charts/plot.js` (lazy Plot) | P03, P11, P12 | Plot render after table | Sable |
| C6 | Data table (paginated, sort by button only where allowed, sort announced) | `src/ui/data-table.js` + `src/ui/data-table.client.js` | P05, P06, P11, P18, P27, P16 | sort, paginate, county filter | Wren; sort rules from auditor ruling 1 |
| C7 | Help and Report (fixed in the top bar; keeps page context) | `src/ui/help-report.js` | every page | none in 12A (link only) | Wren; target is an owner choice |
| C8 | Copy citation / Download with provenance | `src/ui/cite-download.js` + `.client.js` | P05, P06, P07, P08, P28 | clipboard; CSV built from release files with labels and caveats | Wren; fields from the manifest |
| C9 | Disagreement block (two positions side by side) | `src/ui/disagreement.js` | P11, P15, P28, 12B reports | none | Wren |
| C10 | Sheet (Close plus Escape, focus kept visible, returns focus to trigger) | `src/ui/sheet.js` + `.client.js` | P05 (tract sheet), legend on phone | open, close, focus | Wren / Sable |

Shared non-component modules: `src/ui/html.js` (escaping template), `src/ui/render.js` (the only `innerHTML` sink),
`src/ui/announce.js` (one polite and one assertive live region present at load), `src/ui/url-state.js` (query selectors),
`src/data/release.js` (states and hash checks), `src/data/data-states.js` (the six states of page-specs §1.3, exact
strings), `src/pwa/register-sw.js` (Pip). Page chrome (tabs, menu, footer with the 13 links, skip links) is one
`src/ui/layout.js` used by every page.

## 5. Build order for wave planning (dependencies only)

1. Scaffold: `package.json`, Vite config, `tsc` config, `build/prerender.mjs`, `html.js`/`render.js`, layout, C2, C3, C4,
   error and offline pages, CI (build, typecheck, `node:test`, Playwright with axe on the routes that exist). Gate G1 in
   ADR-0021 before merge.
2. In parallel after 1: evidence pages (P27, P28); transparency and help pages (P09, P10, P17 to P26) as content arrives in
   `docs/research/app-content/`; Adapt (P14 to P16); `release.js` with `no_release` and fixture tests.
3. After `release.js`: Atlas (P05 to P08, Juno), Explore (P11 to P13), Climate Past (P03); Climate Now (P01, P02) after
   Nico's `public-*` functions; service worker (Pip) after the route list is stable.
4. Account pages (P29) after owner decision O1.

## 6. Drift found while mapping (for the named owners)

- `start_url: "/map"` (Pip, design-review §7) names no route. Pick `/` or `/atlas` (Pip, Wren).
- `/auth/confirm`, `/auth/reset`, `/auth/callback` exist in `src/auth/client.mjs` but not in IA §2 (Wren).
- Page-specs §1.4 and A11Y-24 assume a single-page app; under ADR-0021 they apply to in-page view changes (Wren, Quinn).
- `/explore/groups` and `/climate/future` ship as S-unpublished pages; confirm that a visible "not yet published" page is
  wanted rather than hiding the link (Wren; methodology-auditor for wording).
- `public/manifest.webmanifest` (written 2026-12-11) already ships `start_url: "/map"`; same fix as above.
- `public/_redirects` (written 2026-12-11) has a single-page-app catch-all `/*  /index.html  200`, which ADR-0021 item 4
  forbids: replace it with `/atlas/tract/*  /atlas/tract/index.html  200` only (Nico; Vera reviews). It also maps
  `/api/*` to any function by name; Vera to rule on an explicit list (ADR-0017 item 4).
- The live NWS alerts function exists as `netlify/functions/alerts.mjs` with `config.path = '/api/public/nws-alerts'`;
  design-review §2 names it `public-nws-alerts`. The path is what pages call; the file name should match the plan or the
  plan be updated (Nico, then Rowan).
