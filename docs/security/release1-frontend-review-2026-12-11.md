# Security review: Release 1 front end (step 12A) and re-check of pipeline conditions P1-P4

- **Reviewer:** Vera (security-engineer). **Date:** 2026-12-11. **Requested by:** Kai (orchestrator).
- **Independence:** I wrote none of the reviewed files. I wrote only the tests in `tests/security/frontend/`.
- **Update 2026-12-11 23:34 UTC (§9 delta re-check): F3 is resolved, so the blocker is lifted. F1, F2, M3 and N9 are resolved; F4 is resolved pending the browser CSP gate. See §9.**
- **Verdict (original, 23:28 UTC):**
  - **Front end: SIGN-OFF WITH CONDITIONS.** One blocker, **F3**: the **first production deploy that serves `/sign-in`** is
    blocked until F3 is fixed and I have re-checked it. The rest of the site may deploy once F3 is fixed. F1 must be
    fixed before any `data/releases/**` or `data/geometry/**` content is merged.
  - **Pipeline workflow: the P1-P4 blocks are lifted.** The main session **may install**
    `docs/plans/12a-pipeline-workflow.yml` as `.github/workflows/pipeline.yml`. **Before the first dispatch**, condition
    W1 (evidence for the SHA lookup) and condition W2 (Environment branch policies) must be met.
- **The code changed while I reviewed it.** Front-end files changed at 23:10-23:23 UTC. Content JSON and
  `alert-view.js`/`home.js` were rewritten during the review. I re-read the changed files and re-ran the build on the
  live tree at 23:2x UTC. The verdict covers the file hashes in §8. A later change to those files needs a delta check.

## 1. Scope

Read: `src/vite.config.mjs`, `src/build/{prerender,content,pages}.mjs`, `src/ui/{html,render,layout,components,alert-view,url-state}.js`,
`src/client/*.js`, `src/data/{release,layers}.js`, `src/map/{atlas-map,style}.js`, `src/charts/plot.js`, `src/auth/client.mjs`,
`src/pwa/{sw,policy,register}.js`, `public/{_headers,_redirects,offline.html,offline.js,manifest.webmanifest}`, `netlify.toml`
(build check), `.github/workflows/ci.yml` (untracked, not yet installed), `netlify/functions/_lib/alert-state.mjs` (link
construction only), `docs/plans/12a-pipeline-workflow.yml`, `pipeline/publish/{safe_extract,verify_artifact}.py`,
`pipeline/requirements.{in,lock}`, and the built `dist/` (456 HTML pages, 8.1 MB).
Not read: `.env` files and any secret. I used no network.

## 2. Tests run (local container, Node v22.23.5, Python 3; 2026-12-11 23:10-23:28 UTC)

| # | Command | Result |
|---|---|---|
| 1 | `npm test` (live tree, 23:20) | **219 pass, 2 fail** of 221. `tests/visual/pages.test.mjs` would not load: `cool-roofs.json: unknown field revision`. `alert-state` drift: `TEXT.A1_W not found verbatim` |
| 2 | `npm test` (live tree, 23:27) | **231 pass, 2 fail** of 233. `layers.test.mjs` imports `alertView`, which `alert-view.js` no longer exports. One `pages.test.mjs` content test fails. Neither failure is a security test. **The builder's 237/237 was not reproduced.** The tree was being edited during the run |
| 3 | `VITE_SUPABASE_URL=https://placeholder.supabase.co VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_placeholder npm run build` (live, 23:20) | **Failed in prerender:** `cool-pavements.json: unknown field revision`. The strict content schema worked as designed |
| 4 | The same build on a scratch snapshot with unknown content keys removed (scratch copy only) | Built, 456 pages |
| 5 | The same build on the live tree (23:27) | `prerender: 455 pages; release none`, `built in 3.76s` |
| 6 | `npm run scan:secrets` (snapshot and live dist) | `no secret-looking strings found` |
| 7 | The `netlify.toml` build check, extracted with `tomllib`, run under `env -i` with fake values | `build checks passed`. `dist/_headers` CSP became `connect-src 'self' https://abcdefghijklmnop.supabase.co` |
| 8 | Probe: build with an extra `VITE_LEAK_PROBE=probe_value_7f3a` | Not in `dist`. Vite inlines only the `VITE_*` names that code references |
| 9 | grep over `dist/` for secret prefixes, JWT, `service_role`, secret env names, `VITE_*` | No secret-like hits. Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are inlined, both in `account-*.js` only |
| 10 | Built-HTML CSP scan (456 pages): inline `<script>`, `<style>`, `style=`, `on*=`, `javascript:` | 0 inline scripts, 0 style attributes, 0 handlers, 0 `javascript:`. **1 `<style>` block: `offline.html`** |
| 11 | Bundle scan for `new Function`, `eval(`, `new Worker`, blob URLs, `innerHTML`, `wss://` | No `eval` or `new Function`. Map worker = `/assets/maplibre-gl-csp-worker-*.js` (self-hosted). `innerHTML` only in `render.js` `setHtml`, MapLibre (attribution control disabled; popup unused), d3 `html()` (unused with our data) |
| 12 | `DIST=dist node --test tests/security/frontend/frontend.security.test.mjs` (new) | **10 pass, 6 fail.** The 6 failures are the `[open …]` tests for F1-F4 and M3 and are expected (§3) |
| 13 | Mutation test of tests 1-5 on a scratch copy: (A) `inline()` stops escaping text, (B) `safeUrl` allows any scheme, (C) code block not escaped, (D) list item not escaped | Every mutant caught by at least one test |
| 14 | `bash tests/security/frontend/probe_data_copy.sh` (new) | **exit 1:** symlink **target** content copied to `dist/data/releases/probe/layer.json` and `dist/data/geometry/probe/tracts.json`; `.env.local` and `raw_input.csv` copied (F1) |
| 15 | Same idea, with a symlink to `/proc/self/environ` (scratch) | Copied as **0 bytes** in this container, because Node `copyFileSync` on procfs gives 0 bytes. Not reproduced on Netlify's image (UNVERIFIED) |
| 16 | `node --test tests/pwa/*.test.mjs` | 20 pass, 0 fail (B1 resolved: loaded via `vm`) |
| 17 | `PYTHONPATH=pipeline/src python3 -m pytest pipeline/tests -q` | 107 passed, 1 skipped. Verifier and extractor tests 10 of 10 pass (**mocked** artifacts) |
| 18 | Independent tar probes against `safe_extract.py` (`python3 -I`): symlink, hardlink, `releases/../../x`, `a/../../x`, absolute, char device, FIFO, dir-symlink-then-file, clean | All 8 hostile archives `REFUSED` (exit 1) before anything was written. Clean one extracts |
| 19 | Independent `verify_artifact.py` probes: correct / wrong version / zero hash / extra key / manifest `release_version` ≠ VERSION | `verified` / refused / refused / refused / **`verified`** (P-n1, minor; the browser fails closed on it) |
| 20 | Lockfile parse | 15 packages, every one pinned `==` with sha256 hashes (2-66 each), no `--index-url`/`--find-links`/VCS lines |

Not run: Playwright, a browser CSP-violation run, a deploy, `curl -I` on a deploy, the `npm run typecheck`, GNU tar on
`ubuntu-24.04`. I could not check the action SHAs against GitHub (no network).

## 3. Findings, by severity

### Blocking

**F3. Sign-in and sign-up can send the password in a GET URL. Blocks the first production deploy that serves `/sign-in`.**
- **Evidence:** `src/build/pages.mjs:156-157`; built `dist/sign-in/index.html`: `<form id="f-signin" class="stack">` (no
  `method`, no `action`) holding `<input id="password" name="password" type="password" …>`.
- **Mechanism:** the handler that calls `preventDefault()` is attached by `account.js`, a deferred module script.
  - If the form is submitted before that module has run, the browser submits `GET /sign-in?email=…&password=…`. Examples:
    Enter pressed on a slow phone connection, a password manager's auto-submit, or a failed module load.
  - `form-action 'self'` allows this submission.
- **Impact:** the password of the only account, the `super_admin` (T1), lands in browser history (and history sync),
  in the address bar, and possibly in host request logs. Whether Netlify logs query strings is UNVERIFIED. The service
  worker does not cache it: tested, `/sign-in` is network-only. The leak is in the URL itself.
- **Fix (Pip or Sol; they own the account page):**
  - Remove `name=` from the password and email inputs. The script reads them by `id` (`account.js` `val()`), and
    password managers use `autocomplete`.
  - Render the submit buttons `disabled`, and enable them in `account.js` after the handler is attached.
  - Keep `/auth/reset` as it is: its `#f-newpass` input already has no `name`.
- **Test:** `[open F3]` in `frontend.security.test.mjs`. It must pass, and the re-check is mine.
- **Alternative:** deploy Release 1 without the account routes until F3 is fixed. That is an owner/product decision, not
  mine.

### Conditions (major; gate named)

**F1. The build's data copy follows symlinks and copies any file. Gate: before any `data/releases/**` or `data/geometry/**` content is merged.**
- **Evidence:** `src/vite.config.mjs:19-24`. `copyDir` uses `Dirent.isDirectory()` and otherwise `copyFileSync`, which
  follows a symlink and copies its **target**. It has no extension allow-list and no dotfile rule. Lines 44-45 copy both
  trees into the public `dist/`.
- **Probe (test 14):** an outside file reached the public site through a symlink. `.env.local` and `.csv` were copied too.
- **Impact:** a committed symlink, for example `data/geometry/x.json -> <file in the build image>`, would publish that
  file. The Netlify build holds every secret on Free (S1). The in-build scan catches only listed prefixes and values
  (R1, C3).
- **Current exposure:** none.
  - `data/releases` and `data/geometry` do not exist yet.
  - The pipeline `publish` job now refuses symlinks (P2), and `data/**` is not on the agent allow-list.
  - So this is defence in depth against a human PR or a future path, not a live hole.
- **Answer to brief item 5:** the mechanism cannot tell private from public, so "nothing private can land" holds only as
  far as the inputs hold. Raw responses (`data/raw/`) are **not** copied and are git-ignored. That is correct.
- **Fix (Dev or the geospatial-viz engineer):**
  - Walk with `lstat`. **Fail the build** on any symlink, hardlink or special file.
  - Copy only `.json` and `.geojson`, plus the extensionless `CURRENT` at the `data/releases/` root.
  - Reject dotfiles and names outside `^[A-Za-z0-9._-]+$`.
- **Tests:** `probe_data_copy.sh` must exit 0, and `[open F1]` must pass.

**F4. Two inline styles are blocked by `style-src 'self'` (carry-over C4). Gate: before Quinn's Playwright gate that fails on any `securitypolicyviolation`.**
This is functional, not a leak, and it must not be fixed by loosening the CSP.
- `public/offline.html:9-13` has an inline `<style>` block, so the offline page renders unstyled.
  - **Fix:** move the rules to `/offline.css` and add it to `PRECACHE` in `sw.js`.
- `src/charts/plot.js:10,17`: Plot 0.6.17 **always** appends a `<style>` element to its SVG
  (`node_modules/@observablehq/plot/src/plot.js:264`). A custom `className` does **not** stop this, so my C4 advice was
  incomplete.
  - **Effect:** the chart loses `max-width:100%; height:auto` and can overflow on phones.
  - **Fix:** call `chart.querySelectorAll('style').forEach((s) => s.remove())` before `el.replaceChildren(chart)`, and
    ship the same rules in `components.css`. CSP checks a `<style>` element only when it is connected to the document
    (per the CSP spec as I understand it; I have not re-read it; the Playwright run confirms or refutes this).
  - **Fallback:** if that does not work, ask me for one `'sha256-…'` hash. Never `'unsafe-inline'`.

### Minor

- **F2.** `src/build/prerender.mjs:38-47` uses `c.version` from `CURRENT` in `path.join` without validating it.
  - **Impact:** a version of `../..` reads a `manifest.json` outside `data/releases`. The sidecar regex
    `[a-z0-9_.-]+` admits `..`, so a layer id `..` gives route `/atlas/layers/..`, which overwrites `src/_site/atlas/index.html`.
  - **Why minor:** the impact is limited to the build tree, and whoever controls `CURRENT` controls the release anyway.
  - **Fix:** reuse `validateCurrent` and `validateManifest` from `src/data/release.js` at build time (one schema for
    build and browser), and use a layer-id regex without dots (`^[a-z0-9][a-z0-9_-]{0,63}$`). Test: `[open F2]`.
- **M3 (carry-over).** `sw.js:50-55` `SAVE_RELEASE` still accepts any `version` and `files`. No page sends it yet.
  Restrict it as stated before. Test: `[open M3]`.
- **N1.** `/auth/reset?code=…` keeps the PKCE code in the address bar while the user types the new password
  (`account.js:22`; callback and confirm use `location.replace`, which is fine). The code is single-use and needs the
  verifier from local storage, so the risk is low. Add `history.replaceState(null, '', location.pathname)` after the exchange.
- **N2.** The session lives in `localStorage` (supabase-js `persistSession`). Any XSS would read it. The strict CSP, no
  inline script, and one `innerHTML` sink that accepts SafeHtml only are the controls. Accepted as residual risk R5.
- **N3.** Alert links: `alert-view.js` passes `official_url` through `safeUrl`, which allows any https host. The server
  builds it from the validated URN (`alerts.mjs:124`). As defence in depth, pin the browser side to
  `https://api.weather.gov/alerts/`. All alert text (`event`, `instruction`, `sender_name`) is rendered through the
  escaping `html` tag (M2 from the config review is met).
- **N4.** `map/style.js:51-54` takes the GEOID from the geometry file unvalidated. It is hash-verified and escaped in
  every sink, so it is harmless. Validate it with `isGeoid` in `joinFeatures` for consistency.
- **N5.** `layers.js:108` puts `meta.title` into CSV comment lines without `csvEscape`. A title with a newline followed by
  `=` would start a formula row. The source is the hash-verified sidecar. Strip control characters from header fields.
- **N6.** `atlas-map.js:10` calls `ML.setWorkerUrl?.(…)`. If the API ever disappears, the optional call fails silently
  and the map breaks. Call it without `?.` so the failure is loud.
- **N7.** CSP tightening once a browser run confirms the map works: drop `blob:` from `worker-src` and `child-src`. The
  CSP build uses the self-hosted worker (test 11). Keep `img-src blob:` (MapLibre image decoding). If Supabase Realtime
  is ever used, `connect-src` needs `wss://<host>`. Today it does not.
- **N8.** Supabase redirect allow-list (owner, `src/auth/README.md` step 2): list the three exact paths
  `/auth/confirm`, `/auth/reset`, `/auth/callback` on the production origin instead of `/**`.
- **N9 (carry-over C2).** `/pwa/policy.js` still has no `Cache-Control: no-cache` rule in `public/_headers` (Nico).
- **N10 (C1).** `.github/workflows/ci.yml` exists (untracked) with `contents: read`, no secrets, `npm ci --ignore-scripts`,
  `npm test`, build and scan.
  - The bundle scanner still skips files of 5 MB or more and has no JWT pattern. No dist file is that large today
    (largest is 868 KB).
  - The CI `pipeline` job installs numpy and pytest without hashes. It has no secrets, so this is acceptable, but CI does
    not exercise the lockfile.
- **N11.** `docs/research/app-content/pages/resources.md:32-33` links `mcp-api.netlify.app`. The page itself says the
  team has not reviewed it. It is a plain external link with `rel="noopener noreferrer"`; there is no technical risk to
  the site. Whether to list it is the owner's call.

## 4. Answers to the brief, item by item

| # | Question | Answer |
|---|---|---|
| 1 | Secrets in dist | **None found** (tests 6-9). Only the Supabase URL and an `sb_publishable_` value reach the browser. `client.mjs` refuses any other key prefix. Variable names match `ci.yml` and `vite.config.mjs` (`envPrefix: 'VITE_'`) |
| 2 | CSP vs pages | No inline scripts, handlers, style attributes or `eval`. connect-src needs only `'self'` plus the Supabase host (all release, alert, evidence and compare fetches are same-origin, `credentials: 'omit'`). The placeholder substitution works and fails closed (test 7; config review §2). **Violations that break something: two (F4).** **None requires loosening the CSP.** `blob:` can be removed (N7) |
| 3 | Untrusted data | Release: CURRENT strict keys; manifest, layers and geometry SHA-256-verified before parsing; layer schema checked; no number shown from a failed check (`release.js`; tests mocked). Rendering: every interpolation goes through `html`/`esc`, `safeUrl`, and the single `setHtml(SafeHtml)` sink. Alerts: escaped (N3). Build: unknown `[source-id]` fails, unknown or leftover placeholders fail, `PLACEHOLDER`/`WORDING` markers fail, raw HTML disabled, adapt JSON keys allow-listed, guidance links pinned to `https://www.weather.gov/`. **O2-e is met** (tests 12-13). Gap: provenance sidecars have no schema check beyond `layer_id`; they are escaped, so this is accepted |
| 4 | Auth | `client.mjs` usage correct (PKCE, `detectSessionInUrl:false`, same-origin redirects, no role in the client). `/auth/callback` exchanges `?code=` and `location.replace`s. **Service worker:** Pip's fix landed. `PRIVATE_PREFIXES` now covers `/sign-in`, `/sign-up`, `/reset-password`, `/account`, `/auth/`. `PUBLIC_PAGES` is exact, and unknown navigations are not stored. Verified with 17 paths in two request modes plus 3 more cases (test 12) and `tests/pwa` 20/20. The precache list has no auth route. **F3 blocks.** N1, N2, N8 |
| 5 | data copy | F1 |
| 6 | Pipeline | §5 |

## 5. Pipeline: P1-P4 re-check against `docs/plans/12a-pipeline-workflow.yml`

| # | Status | Evidence |
|---|---|---|
| P1 | **Met in the file; lookup unverified by me** | All 4 `uses:` are pinned to 40-hex SHAs with the tag in a comment (lines 38, 41, 91, 96, 109, 112). Checkout and setup-python match `ci.yml`. I cannot verify that each SHA is the **peeled commit** of the upstream tag (no network). → **W1** |
| P2 | **Met** | `safe_extract.py` validates every member before writing anything: regular files and directories only; no absolute paths, `..`, or escape (test 18). `verify_artifact.py` walks with `lstat` and rejects symlinks, hardlinks and special files. `publish` checks out with `persist-credentials: false`. The token reaches only the push step, through `GIT_CONFIG_*` env. `cp -r --no-dereference` plus a `find -type l` guard |
| P3 | **Met** | `CURRENT` is written with `printf` from the verified job outputs, not copied (line 136). `proposed_CURRENT.json` is checked for exact keys, version and hash, plus a secret scan (test 19). New minor P-n1 below |
| P4 | **Met** | `pipeline/requirements.lock` is generated by pip-compile 7.7.0 with `--generate-hashes`. All 15 packages are pinned with hashes. The workflow uses `pip install --require-hashes`, which fails closed on any unhashed or missing dependency. I cannot check the hashes against PyPI. Their integrity rests on the main session's secret-free generation, recorded in `requirements.in` |
| P5 | Ruling followed | `GITHUB_TOKEN` only; no PAT |
| P6 | Open (owner evidence) | → **W2** |

New minor items:
- **P-n1.** `verify_artifact.py` does not check `manifest.release_version == VERSION`. The browser rejects a mismatch
  (`version_mismatch`), so this fails closed. Add the check and a test.
- **P-n2.** Run the two publish scripts with `python3 -I`.

**Installation ruling: may install.** Installing the file runs nothing until a human dispatches it. Before the
**first dispatch**:
- **W1:** record, in the install commit message or `docs/deploy/`, the output of `git ls-remote <repo> refs/tags/<tag> 'refs/tags/<tag>^{}'`
  for each of the four actions. The pinned SHA must equal the peeled commit of the upstream repository's tag. I raise
  this because a SHA that exists only in a fork may still resolve; that is UNVERIFIED and not in my knowledge files.
- **W2:** owner evidence (a screenshot or exported setting) that Environment `pipeline` and Environment `publish` both
  allow deployment from `main` only, and that `pipeline` holds only `CENSUS_API_KEY`.
- Record on the first run whether the release PR triggers CI (P5).

## 6. Residual risks (accepted, stated honestly)

- **R1-R4** from the config review still stand: encoded secrets bypass the in-build scan; public functions hold every
  secret on Free; rate-limit billing is unverified; NWS renames.
- **R5.** The session token is in `localStorage`. Protection rests on the CSP and the single escaping sink.
- **R6.** The hash checks prove integrity against the **published** manifest, not the honesty of the build job. A
  compromised `build` job produces matching hashes (U1 accepted this; the human merge of the release PR is the control).
- **R7.** Several checks here are static source checks (`[static]`). They catch mistakes, not deliberate evasion.

## 7. Re-check needed from me

F3 (blocker, before `/sign-in` is served in production). F1 (before data is merged). F4 (with Quinn's CSP gate).
W1 and W2 evidence (before the first pipeline dispatch). A delta check of any file in §8 that changes before the deploy.

## 8. Reviewed file hashes (sha256, first 12 hex; live tree at 23:28 UTC)

`src/vite.config.mjs` 08314220e90c, `src/build/prerender.mjs` 537e6e6b387a, `src/build/content.mjs` ac3740d9531d,
`src/build/pages.mjs` 3b7bb7e193f9, `src/ui/html.js` 9a5e23bb39e7, `src/ui/render.js` 6b9199c12ca1,
`src/ui/alert-view.js` 24f48a0083ed, `src/client/home.js` da541cefdd15, `src/client/account.js` a565141b53e1,
`src/auth/client.mjs` 9af2fbc31477, `src/data/release.js` 581093d27d3b, `src/charts/plot.js` 0ada9afe89ef,
`src/map/atlas-map.js` 19fc4d834e24, `src/pwa/policy.js` 84b04558d021, `src/pwa/sw.js` 500e405b1171,
`public/_headers` d3c550b8d239, `public/offline.html` 1529ffafc897, `docs/plans/12a-pipeline-workflow.yml` 6a36a686d721,
`pipeline/publish/safe_extract.py` 76c98cabec72, `pipeline/publish/verify_artifact.py` f627d598febf,
`pipeline/requirements.lock` 83db6ffabbbd.

New tests: `tests/security/frontend/frontend.security.test.mjs` (16 tests; with `DIST=dist`, 10 pass and 6 `[open]`
fail as expected), `tests/security/frontend/probe_data_copy.sh` (exit 1 today). Neither is in `npm test` or `ci.yml`.
Once F1-F4 are fixed, the owner should add them to `ci.yml` (`.github/` is owner-only).

## 9. Delta re-check, 2026-12-11 23:30-23:34 UTC (main at a9f0029 plus working tree)

Requested by Kai after fixes for F1-F4, M3, N8 and N9 landed. I re-ran everything myself. The only working-tree
change on top of a9f0029 is `tests/pwa/policy.test.mjs` (`Array.from` in one assertion). My test files are unchanged
since I wrote them.

**Commands run, with results**

| Command | Result |
|---|---|
| `VITE_SUPABASE_URL=https://placeholder.supabase.co VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_placeholder npm run build` | `prerender: 455 pages; release none`, `built in 3.99s` |
| `npm run scan:secrets` | `no secret-looking strings found` |
| `npm test` | **280 pass, 0 fail** (the builder's count is reproduced) |
| `DIST=dist node --test tests/security/frontend/frontend.security.test.mjs` | **16 pass, 0 fail** |
| `bash tests/security/frontend/probe_data_copy.sh` | exit 0: `PASS: build refused the planted files` |
| Single-item copy probes on a scratch copy (one planted item per build) | **Build fails** (exit 1) for each of: file symlink, directory symlink, dotfile, `.csv`, `CURRENT` in `data/geometry`, `CURRENT` nested in a release folder, `CURRENT` itself a symlink, and `data/geometry` itself a symlink. Clean `.json` and `.geojson` are copied. **`README.md` nested in `data/geometry/g1/` was copied** |
| Adversarial `validateSaveRelease` probes (vm-loaded `policy.js`) | `../`, `%2e%2e`, cross-origin, `//host`, `?code=`, `#access_token=`, other version, `javascript:` all rejected; only `/data/releases/2026.12.1/a.json` accepted |
| `grep` of the forms in `dist/{sign-in,sign-up,reset-password,auth/reset}/index.html` | Every form is `method="post" action="#"`; no input has `name=`; every submit button is `disabled` |

**Verdicts**

| Item | Verdict | Evidence |
|---|---|---|
| **F3** | **Resolved. It no longer blocks serving `/sign-in`.** | Built forms as above. In `account.js`, line 20 enables the submit buttons only after the four `submit` handlers (lines 15-19) are attached, and only when the auth client was created (the catch path at line 10 keeps them disabled). A form whose default button is disabled cannot be implicitly submitted (HTML behaviour I have not re-read; Quinn's Playwright run should confirm Enter does nothing before the script runs). Even if a form were submitted, `method=post` keeps the fields out of the URL, and with no `name` attributes no fields are sent at all |
| **F1** | **Resolved.** One minor item below | `vite.config.mjs:36-52` uses `lstat` and fails on symlinks, special files, hardlinks (`nlink > 1`), dotfiles and names outside `^[A-Za-z0-9._-]+$`. It allows `.json` and `.geojson`, `CURRENT` only at the releases root, and `README.md`. Nothing is skipped silently: the build fails |
| F1 ruling on `README.md` | **Accepted, with minor F1-a.** The code allows `README.md` **at any depth in both trees**, not only at the releases root as reported. It is inert text from a reviewed PR, served with `nosniff`. **F1-a:** restrict it to the `data/releases/` root as described (`releasesRoot && top`), or stop publishing it at all; nobody needs it on the public site. Not a gate |
| **F2** | **Resolved** | `prerender.mjs` `loadRelease` runs `validateCurrent` before `path.join`, verifies the hash, then runs `validateManifest`. The sidecar id regex is `^[a-z0-9][a-z0-9_-]{0,63}$` (no dots). Note F2-a: the browser's `layerIds()` (`release.js:140`) and `LAYER_RE` still allow dots. This does not open a hole: manifest paths already exclude `..`, and every fetch is hash-checked against the manifest. Align the two regexes for consistency |
| **F4** | **Resolved in code and in the built HTML; browser confirmation pending** | `offline.html` now links `/offline.css`, which is precached in `sw.js:7`. No `<style>` remains in `dist`. `plot.js:10,18` removes Plot's `<style>` before `replaceChildren`. Whether that leaves zero CSP reports is still for Quinn's Playwright gate |
| **M3** | **Resolved** | `policy.js:112-125` requires the version regex and that every file resolves through `decide()` to `release-<version>` cache-first. `sw.js:50-59` validates before `saveRelease` and passes only the normalised URLs on. Probes above |
| **N9** | **Resolved in the file; deploy evidence pending** | `public/_headers:31-32`: `/pwa/policy.js` `Cache-Control: no-cache`. Record the response header on the first deploy (C2) |
| N8 | Noted, not re-checked in Supabase | The READMEs list exact redirect URLs. The setting itself lives in the Supabase dashboard: owner evidence |

**Front-end verdict:** **SIGN-OFF WITH CONDITIONS; no blocker remains.**
- The first production deploy, including `/sign-in`, may proceed on security grounds.
- Still open, none of them blocking:
  - F1-a and F2-a (minor);
  - N1-N7 and N10-N11 from §3;
  - Quinn's browser CSP gate (F4 confirmation);
  - C2 header evidence on the deploy.
- Pipeline items W1 and W2 are unchanged: required before the first pipeline dispatch.

Delta file hashes (sha256, first 12 hex): `src/vite.config.mjs` 2e823372f6fc, `src/build/prerender.mjs` 88b3c8f666ed,
`src/build/pages.mjs` 948d43116c41, `src/client/account.js` 722d73bb0d6c, `src/charts/plot.js` 26f3a9fff39d,
`public/offline.html` a27a8897af60, `public/offline.css` 36af5ac2620e, `public/_headers` eb6ab0b42519,
`src/pwa/policy.js` 6433e1d0a187, `src/pwa/sw.js` 3d307059813e.
