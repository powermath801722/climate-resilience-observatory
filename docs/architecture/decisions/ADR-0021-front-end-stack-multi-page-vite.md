# ADR-0021: The front end is a multi-page static site built with Vite from plain ES modules type-checked by TypeScript, with no UI framework; MapLibre and Observable Plot load lazily; content and the evidence library are generated at build time; data is read at run time from `data/releases/CURRENT`

- Status: proposed (2026-12-11, Rowan; step 12A wave 1, owner said go). Reviewers: Vera (security: items 6, 9, 10 and the
  CSP consequences), Kai. Owner approval needed only for decision O1 and O2 below; everything else is inside existing ADRs.
- Depends on: ADR-0003 (MapLibre), ADR-0008 (CI gate, Observable Plot), ADR-0013 and ADR-0014 (release files and
  pointer), ADR-0017 (roles per route), `design-review.md` §7 (service worker rules).
- Resolves: `system-architecture.md` §2 file tree "`src/` framework TBD by front-end agent".
- Route list for Release 1 and 2: [`docs/plans/12a-route-map.md`](../../plans/12a-route-map.md).

## Context

- The app is public, read-mostly, table-first and must meet WCAG 2.2 AA (ADR-0008; `docs/qa/accessibility-requirements.md`).
  Every map has an equivalent table and text summary (ADR-0003, A11Y-1). Most pages are text: 13 transparency and help
  pages, 7 to 10 intervention pages, 407 evidence records (`docs/research/bibliography.json`, counted 2026-12-11; all ids
  match `[a-z0-9][a-z0-9._-]*`, so they are safe as URL path segments).
- Hosting is Netlify Free (ADR-0009, ADR-0010; budget in `platform-limits.md` §1). Every data release reaches users through
  a merge to `main` and one production deploy (ADR-0013), so build-time generation sees every release.
- Code from step 11 is already plain ES modules with JSDoc and `node:test`: `src/auth/client.mjs`,
  `netlify/functions/_auth/authorize.mjs`, `tests/auth/*.test.mjs`. There is no `package.json` yet.
- ADR-0008 requires "build + typecheck" as a CI check, Playwright e2e on Chromium and WebKit, and axe with the listed tags.
- `page-specs.md` §1.4 and A11Y-24 assume a single-page app ("on a route change in the single-page app, move focus to the
  page `h1` and update the document title"). A client-side router must re-implement focus, title, scroll and history
  behaviour that a full page load gives for free.
- The service worker is default-deny (design-review §7) and caches the shell, `release-<version>`, `geo-<vintage>` and the
  evidence JSON. ADR-0014 item 7 fixes the read path: `CURRENT` (network-first), then `manifest.json`, then geometry and
  layer files.
- MapLibre v6 ships as ES modules only and needs `worker-src 'self'` and `img-src data: blob: 'self'`; with a bundler the
  worker URL is set explicitly with `setWorkerUrl` (`knowledge/geospatial-viz-engineer/docs/01-maplibre-gl-js-basics.md`,
  from maplibre.org, retrieved 2026-12-10 by Juno).
- `node:test` is "Stability: 2 - Stable" and became stable in Node v20.0.0; it has a built-in `mock` object and timer mocks;
  coverage (`--experimental-test-coverage`) is experimental (nodejs.org/api/test.html, read 2026-12-11).
- **Not verified this session:** vite.dev and typescriptlang.org did not resolve from this environment on 2026-12-11. Vite's
  multi-page build configuration, its `VITE_` client-exposure rule, its browser target, and TypeScript's `checkJs` behaviour
  are therefore stated from the step-11 code and the knowledge folders, not from a page read today. The netlify-engineer
  and pwa-mobile-engineer confirm them from the official pages before the scaffold merges (gate G1).
- The proposal allow-list (`security-architecture.md` §5) allows `docs/research/**/*.md` and `src/content/**` (text
  extensions only) and denies `package.json`, lockfiles, `public/sw.js`, `netlify/**`.

## Decision

1. **Build tool: Vite**, multi-page build. One HTML entry per route, generated before Vite runs (item 5). Output goes to
   `dist/`, which Netlify publishes. No dev server is used for service-worker or offline tests (design-review §7, Quinn Q-4).

2. **Language: plain ES modules (`.js`/`.mjs`) with JSDoc types, type-checked by `tsc --noEmit` with `checkJs` and
   `strict`.** That is ADR-0008's "typecheck" check. Shared data-contract types (CURRENT, manifest, layer file, provenance
   sidecar, evidence record) live in `src/types/*.d.ts`. No `.ts` source files in `src/`; no transpile step between what is
   tested and what ships. Netlify functions are outside this ADR (Nico; `system-architecture.md` plans `.mts`); the
   recommendation is the same rule for consistency with `_auth/authorize.mjs`.

3. **UI approach: no framework.** Components C1 to C10 (`page-specs.md` §1.1) are pure functions `props -> SafeHtml`
   written with one shared auto-escaping tagged template (`src/ui/html.js`). The same function runs at build time in Node
   (pre-rendering) and in the browser (updates). Interactivity is small per-page modules ("islands"), for example the layer
   picker, table sort and pagination, sheet, "Check again". Rules:
   - Only `src/ui/render.js` may assign `innerHTML`, and only from a `SafeHtml` value. A lint rule (or a grep test in CI)
     fails on `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` and `new Function` anywhere else.
   - No shadow DOM and no custom elements in Release 1 (pre-rendered HTML must be complete without JavaScript, and axe and
     screen readers see plain DOM).

4. **Routing: multi-page static HTML, one file per route** (`/atlas/table/index.html`, and so on). No client-side router.
   - Each page has its own `<title>`, `h1`, landmarks, skip links and `lang`; full page loads give native focus, history
     and scroll behaviour. Page-specs §1.4 then applies only to in-page changes (opening and closing the tract sheet, layer
     switch, filters), which still move focus and announce as specified.
   - View state that must carry between pages (3.3.7: active layer, county filter, selected interventions, legend open)
     goes in the URL query (`?layer=<id>&county=<fips>`), so links are shareable and Back works. Nothing about the user
     goes in the URL beyond these public selectors (no typed address; IA owner decision 2).
   - Parameterised routes:
     - **Known at build time, pre-rendered per id:** `/evidence/<sourceId>/` (from bibliography.json), `/adapt/<id>/`
       (from app content), `/atlas/layers/<id>/` (from the current release's sidecars; if there is no release, only the
       index page with the "no data release yet" state).
     - **Data-driven, one shell:** `/atlas/tract/<geoid>/` is a single pre-rendered shell that reads the GEOID from the
       path, validates it (`^12(086|011|099)\d{6}$` for the pilot; region config later) and renders from release files.
       This needs exactly one rewrite in `public/_redirects` (Nico): `/atlas/tract/*` to the shell, status 200. No
       catch-all rewrite anywhere: an unknown path must return the real 404 page with status 404, and a missing
       `data/releases/CURRENT` must return 404, never HTML with 200 (item 8 depends on it). Netlify rewrite and
       status behaviour: **not verified this session** (Nico confirms, gate G1).
   - **Pages that need data render a complete shell without JavaScript:** title, caveat strip, Sources and caveats link,
     and a `<noscript>` line that points to the release's `README.md` and Data sources. Text pages need no JavaScript.

5. **Content is generated at build time.** A Node script, `build/prerender.mjs` (proposed path, outside `src/` and never
   imported by the browser bundle), runs before Vite:
   - **App content** comes from `docs/research/app-content/`: `pages/*.md` (Markdown with YAML front matter naming
     `route` and `page_spec`) and `adaptation/*.json` (one file per intervention; folder created by the research team on
     2026-12-11). Markdown is rendered with raw HTML **disabled** (T12); JSON is schema-validated (unknown fields
     rejected) and every string is escaped. Every `[source-id]` must exist in bibliography.json and becomes a link to
     `/evidence/<id>/`. `{{release.*}}` placeholders are filled from the current manifest; with no release they render
     the "no data release yet" wording. An unknown id, an unknown placeholder, a missing `[WORDING]` replacement, a
     page-spec placeholder `<value>`, or a front-matter `route` that is not in the route map fails the build. Content
     front matter that says "draft, not published" is built but the page carries the not-yet-published status (C4); who
     may flip it is ADR-0020 and governance §3, not the build.
   - **Evidence library** comes from `docs/research/bibliography.json`: one pre-rendered page per record, a pre-rendered
     list at `/evidence/` that works without JavaScript, and `dist/evidence/index.<hash>.json` (trimmed fields) for
     client-side search and filters, cached stale-while-revalidate (design-review §7). The record count on screen is read
     from this file, never hard-coded (P27). Records with `x-verified = unverified` (6 on 2026-12-11) carry "citation metadata
     not yet verified". Every field is untrusted text: escaped, never parsed as HTML; DOI links are built as
     `https://doi.org/` plus the encoded DOI; a `URL` field is linked only if its scheme is `https:` or `http:`; external
     links get `rel="noopener noreferrer"`. Which file supplies "Certainty of evidence" for a record (evidence-register,
     audits) is for the evidence-librarian and methodology-auditor to state; the build fails closed (shows "not graded")
     rather than inventing one.
   - **Layer pages** (P08) are rendered from `data/releases/<CURRENT>/layers/*.provenance.json` and `manifest.json`.

6. **Data at run time follows ADR-0014 item 7, through one module `src/data/release.js`** with these states:

   | State | Trigger | What pages show |
   |---|---|---|
   | `no_release` | `GET /data/releases/CURRENT` returns 404 | "No data release has been published yet." plus what is pending; S-unpublished wording (page-specs §1.2); no map, no counts, no empty table pretending to be data |
   | `ok` | CURRENT valid; `manifest.json` SHA-256 equals `CURRENT.manifest_sha256`; each fetched file's SHA-256 equals the manifest | values, labelled with release version and build date |
   | `offline_cached` | network failed, cached `meta` and `release-<version>` present | values plus the offline banner from design-review §7 |
   | `error` | any other status, non-JSON, schema failure, hash mismatch, timeout | S-error; **no number is shown** from a release that failed a check |

   - CURRENT, manifest and layer files are schema-validated (strict, unknown fields rejected) before use. Hashes are
     checked with Web Crypto `SubtleCrypto.digest('SHA-256')` in the browser (method name from memory; MDN check by Pip).
   - Geometry is fetched by the name and hash the manifest gives (`data/geometry/<vintage>/...`), never by a constructed
     name.
   - Only same-origin fetches; the browser never calls GitHub Release URLs (ADR-0013 item 4) or any upstream host. Live
     NWS and Open-Meteo values come only through the `public-*` functions (design-review §3, ADR-0017 item 4).

7. **MapLibre GL JS and Observable Plot load lazily** with dynamic `import()`, only on pages that use them, after the
   table and text summary have rendered.
   - MapLibre: on `/atlas` and the tract sheet only, and only if WebGL is available; otherwise the table is the view and the
     page says why. Worker set with `setWorkerUrl` to a same-origin file, so `worker-src` stays `'self'` (no `blob:`).
     No basemap by default (design-review §8 point 5).
   - Observable Plot: on chart pages only (P03, P11, and P12 when released). The chart is an enhancement; the data table
     and text summary (C5, C6) are in the pre-rendered or first-rendered HTML.
   - Both are exact-pinned in the lockfile. Size budgets are Quinn's (`tests/perf/`); none is asserted here.

8. **"No data release yet" is a first-class, tested state.** Release 1 can deploy before any pipeline release exists. The
   build succeeds without `data/releases/CURRENT`; e2e tests run once with no release and once with a `mock_` fixture
   release, and both are labelled.

9. **Secrets and configuration in the bundle.** The browser reads only `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_PUBLISHABLE_KEY` (names fixed by `src/auth/client.mjs`). Vite's `envPrefix` stays `VITE_`; no secret
   variable is ever named with that prefix. Both scans stay: the CI bundle scan (ADR-0008) and the in-build scan
   (deployment-architecture §4, Vera S1). Supabase JS is imported lazily and only on account pages (P29); public pages
   make no Supabase request.

10. **Tests.**
    - Unit: **`node:test`** (no extra dependency; matches step 11). Components are tested as strings in Node; data-state
        logic, hash checks, schema validation, URL-state parsing and the escaping helper have unit tests, including
        hostile strings in every evidence field. Fixtures are named `mock_`.
    - End to end: **Playwright** (Chromium and WebKit) with **`@axe-core/playwright`**, tags as ADR-0008, every route in
        the route map, against a **production build** served locally (`netlify dev` or `vite preview`; Nico chooses). Each
        data page is tested in `no_release`, `ok` (fixture), `error` (hash mismatch fixture) and offline.
    - CI also runs: `tsc --noEmit`, the build itself (which runs the content checks in item 5), the `innerHTML` grep, the
        bundle secret scan.

## Consequences

- Text pages work with JavaScript off, are indexable, and are cached by the service worker as plain files. Fewer
  focus-management bugs: each page load is a fresh document.
- Moving between pages is a full load; the shell and assets come from the service worker cache, so the cost is parse time,
  not network. Map pages re-initialise MapLibre on each visit to `/atlas` (acceptable; the tract sheet keeps the user on
  the page).
- The build grows with the evidence library (about 410 pages today) and with layers; build time and deploy file count
  are not measured. If they become a problem, `/evidence/<id>/` can switch to the shell-plus-rewrite pattern of item 4.
- JSDoc types are more verbose than TypeScript syntax; in return tests, build scripts and browser code run the same files.
- No framework means we own about four small helpers (escape, render, URL state, announce). They are security-relevant
  (XSS) and need Vera's review and hostile-input tests.
- `page-specs.md` §1.4 and A11Y-24 wording ("single-page app") must be updated by Wren and Quinn to "in-page view change";
  their intent is unchanged.
- The PWA `start_url: "/map"` in design-review §7 names a route that does not exist. Pip and Wren pick an existing public
  route (`/` per P01, or `/atlas`); the manifest test checks that `start_url` returns 200.
- `src/content/**` in the allow-list becomes unused; O2 asks to replace it with the real content folder.
- **Conflict with a file written the same day:** `public/_redirects` (Nico, 12A wave 1) ends with a single-page-app
  catch-all `/*  /index.html  200`. Under this ADR it must be removed and replaced by the one tract rewrite (item 4);
  otherwise a missing `CURRENT` returns HTML with 200, `no_release` can never be detected (it would show as `error`), and
  unknown paths never get a real 404. The same file routes `/api/*` to any function by name (`:splat`); ADR-0017 item 4
  expects named `public-*` functions, so Vera should rule on whether an explicit list is required.
- The manifest written the same day (`public/manifest.webmanifest`) has `start_url: "/map"`, which is not a route.
- Gate G1 (before the scaffold PR merges): Nico confirms from docs.netlify.com the `_redirects` 200 rewrite and real 404
  behaviour, and from vite.dev the multi-page input configuration and `VITE_` exposure rule; Pip confirms the Web Crypto
  digest API on MDN. Until then those statements are unverified.

## Alternatives

- **TypeScript source (`.ts`) with Vite transpiling.** Standard and well-typed. Lost because step-11 code and tests are
  already `.mjs`, `node:test` would need a loader or type stripping (Node behaviour not verified here), and JSDoc plus
  `checkJs` gives the same CI check. What would change this: a decision to share types with `.mts` functions at scale.
- **Preact with server-side render and hydration.** Gives JSX and auto-escaping. Lost: one more runtime dependency and a
  hydration model to test for an app that is mostly static text; JSX is denied in agent proposals anyway. Reconsider if the
  12B admin pages grow into complex client state.
- **Web components (Lit or custom elements).** Lost: content rendered inside components needs JavaScript (declarative
  shadow DOM not evaluated), which breaks the no-JavaScript text pages and complicates axe and screen-reader testing.
- **Single-page app with a client-side router.** Lost: re-implements focus, title and history (A11Y-24) and needs a
  catch-all rewrite that returns HTML with 200 for unknown paths, which would make a missing `CURRENT` look like data
  (item 8) and hides real 404s.
- **Vitest for units.** Good Vite integration. Lost: adds a dependency where `node:test` already runs the step-11 tests;
  vitest.dev is not on the documentation allow-list, so it could not be checked.
- **Fetching bibliography.json at run time.** Lost: 547 KB to every visitor, no pages without JavaScript, no build-time
  citation check.

## Decisions for the owner

- **O1.** Public sign-up in Release 1. Step 11 auth exists and the owner must sign up once before promotion, but Release 1
  has no signed-in feature. Recommended: ship `/sign-in`, `/sign-up`, `/reset-password`, `/account` and the `/auth/*`
  landing pages in 12A, then turn off new sign-ups in Supabase after the owner's account exists, until 12B (the Supabase
  setting name is not verified here).
- **O2.** Replace `src/content/**` in the proposal allow-list with `docs/research/app-content/**` limited to `.md` and
  `.json` (the `.md` files are already covered by `docs/research/**/*.md`; the `.json` files are not, so agents cannot
  propose intervention content today). Security boundary, so Vera confirms and the owner approves.

## Sources (retrieved 2026-12-11 unless stated)

- https://nodejs.org/api/test.html (stability, v20.0.0, `mock`, coverage experimental)
- `knowledge/geospatial-viz-engineer/docs/01-maplibre-gl-js-basics.md` (maplibre.org pages retrieved 2026-12-10)
- ADR-0003, ADR-0008, ADR-0013, ADR-0014, ADR-0017; `design-review.md` §2, §3, §7, §8; `deployment-architecture.md` §4;
  `security-architecture.md` §5
- `docs/product/information-architecture.md` §2; `docs/product/page-specs.md` §1; `docs/qa/accessibility-requirements.md`
  (A11Y-1, A11Y-24); `docs/plans/design-review/pwa-mobile-engineer.md` (manifest `start_url`)
- `src/auth/client.mjs`, `src/auth/README.md`, `tests/auth/` (step 11)
- Not reachable on 2026-12-11: https://vite.dev/guide/build, https://vite.dev/guide/env-and-mode,
  https://www.typescriptlang.org/docs/handbook/intro-to-js-ts.html (DNS failure in this environment)
