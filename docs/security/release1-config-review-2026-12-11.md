# Security review: step 12A release-1 configuration, public alerts function, PWA layer, pipeline workflow spec

- **Reviewer:** Vera (security-engineer). **Date:** 2026-12-11. **Requested by:** Kai (orchestrator).
- **Independence:** I wrote none of the reviewed files.
- **Verdict:**
  - Netlify config, headers, redirects, public alerts function, auth client usage and dependencies: **SIGN-OFF WITH
    CONDITIONS.** The **first production deploy is BLOCKED** until B1 and B2 are fixed and re-checked by me.
  - Pipeline workflow spec (`docs/plans/12a-pipeline-workflow.yml`) and `pipeline/publish/verify_artifact.py`: **BLOCK
    installation** under `.github/workflows/` until P1-P5 are met.
  - O2: **no security objection, with conditions O2-a to O2-e** (§6). The decision belongs to the owner.
- **Out of scope:** the front-end pages in `src/` (still being built). I will review them separately, including the
  Markdown renderer's escaping (`src/build/content.mjs:134`), before O2 takes effect.

## 1. Scope (what I read)

`netlify.toml`, `public/_headers`, `public/_redirects`, `netlify/functions/alerts.mjs`, `netlify/functions/_lib/public-scope.mjs`,
`_lib/nws-zones.mjs`, `_lib/alert-state.mjs`, `tests/agents/public/*.test.mjs`, `src/pwa/sw.js`, `policy.js`, `register.js`,
`tests/pwa/*.test.mjs`, `src/auth/client.mjs` (environment names only), root `package.json` and `package-lock.json`, the
install scripts of direct dependencies in `node_modules/`, `docs/deploy/README.md` (preview and route sections),
`docs/plans/12a-pipeline-workflow.yml`, `pipeline/publish/verify_artifact.py`, `pipeline/requirements.txt`,
`pipeline/src/observatory_pipeline/fetch.py` (host binding) and `qa.py` (`scan_secrets`), and `.github/workflows/` (listing
only). I did not read `.env` files and did not use the network.

## 2. Tests run (local, 2026-12-11, Node v22.23.5, Python 3, this container)

| Command | Result |
|---|---|
| `node --test tests/agents/public/*.test.mjs` | 45 pass, 0 fail. Function behaviour tests are **mocked** (`[mock]`, injected fetch); static tests read source |
| `node --test tests/pwa/*.test.mjs` | **5 pass, 1 FAIL**: `policy.test.mjs` does not load (B1) |
| Same `policy.test.mjs` in a scratch copy with `src/pwa/package.json` = `{"type":"commonjs"}` | 11 pass, 0 fail. The policy logic is sound; the loader is the regression |
| Mutation test of `public-scope.static.test.mjs` on a scratch copy (7 mutants: bare `@supabase` import, secret env name in a helper, bracket `process['env']` read, scope changed, new unlisted `public` function, foreign upstream host, function with no scope) | 7 of 7 caught (test fails) |
| `netlify.toml` build check, extracted with `tomllib` and run on fake `dist/` trees | Clean tree: pass, host replaced in the CSP. `sb_secret_` prefix, exact `CENSUS_API_KEY` value, JWT pattern, CSP-injection URL (`https://evil.com; script-src *`), missing placeholder: **all fail the build**. Base64 of a secret value: **passes** (residual R1). Value of an unlisted secret name: **passes** (C3) |
| `PYTHONPATH=pipeline/src python3 -m pytest pipeline/tests -q` | 84 passed, 1 skipped (`test_verify_artifact.py` 5 of 5 pass, mocked artifacts) |
| `verify_artifact.py` on a release dir holding a symlink to a file outside it, with the manifest listing the target's hash | **Prints `verified`, exit 0** (P2) |
| Same probe: `proposed_CURRENT.json` with a different version and a zero `manifest_sha256` | Not checked by anything (P3) |

Not run: `npm run build` (no `src/vite.config.mjs` yet, so no real `dist/`); a deploy; header checks with `curl -I`;
Playwright or CSP-violation checks in a browser. The local `tar` here is a sandbox wrapper that converts outward symlinks to
files. GNU tar behaviour on `ubuntu-24.04` was therefore **not** observed.

## 3. Findings, by severity

### Blocking (before the first production deploy)

**B1. The PWA cache-policy tests no longer run.** `tests/pwa/policy.test.mjs` throws `TypeError: Cannot set properties of
undefined (setting 'PwaPolicy')` at `src/pwa/policy.js:5`.
- **Cause:** the new root `package.json` sets `"type": "module"`, so Node loads the UMD file as ESM and `this` is undefined.
- **Impact:** the tests that prove "authenticated, Supabase, `/api`, token-bearing and private responses are never cached"
  are not executing, and `npm test` fails. These are security-critical tests (automated-testing skill, procedure 2).
- **Fix (Pip):** add `src/pwa/package.json` with `{"type":"commonjs"}`, or load the file via `vm` in the test. Do not
  rename the served `/pwa/policy.js`. Re-run the full `npm test` and report the counts.

**B2. The alerts route is defined twice and inconsistently.**
- `alerts.mjs` sets `config.path = '/api/public/nws-alerts'`, and the test asserts it (`alerts.test.mjs:72`).
- `_redirects` maps `/api/alerts` to `/.netlify/functions/alerts`, and pages and the service worker use `/api/alerts`.
- My knowledge files do not say whether a custom `config.path` removes the default `/.netlify/functions/alerts` URL
  (UNVERIFIED), or whether `config.rateLimit` applies to an invocation that arrives through a `_redirects` rewrite
  (UNVERIFIED). So either:
  - the page call fails, and the strip shows "Can't check alerts" permanently (this fails safe, but the safety feature is lost); or
  - the function is public on two paths, possibly one without the rate limit (D1 cost abuse).
- **Fix (Nico):** use one route. My preference: `config.path = '/api/alerts'` and delete the `/api/alerts` line from
  `_redirects`, so the route and its rate limit live together in code. Update the test, the header comment and
  `docs/plans/12a-route-map.md`. On the first deploy, record `curl -sI` for `/api/alerts`, `/api/public/nws-alerts` and
  `/.netlify/functions/alerts`, plus one request beyond the limit, to show which paths answer and that the limit triggers.

### Major (conditions, with the gate named)

**C1. K8 is only partly met.**
- `.github/workflows/` contains only `citations.yml`. No CI job runs `npm test`, the pipeline tests or
  `bundle_secret_scan.mjs`, and that scanner still skips files of 5 MB or more.
- The in-build check in `netlify.toml` is stricter: it covers prefixes, the JWT pattern and exact values, has no size skip,
  and runs with the secrets set. I accept it as meeting **S1 item 2** and K8's deploy-time purpose for 12A.
- **Still required (owner, `.github/` is owner-only), before 12B or before any PR is merged under a ruleset with required
  checks, whichever comes first:** a `ci.yml` with `permissions: contents: read`, no secrets, running `npm ci`,
  `npm test`, `npm run build` with dummy public variables, then the scan without a size skip; the pipeline pytest suite;
  made required checks on `main`.

**C2. Verify headers on the first deploy (Nico).**
- `curl -sI` on `/`, `/assets/<file>`, `/sw.js`, `/data/releases/CURRENT` and `/api/alerts`. Record that the CSP holds the
  real `<ref>.supabase.co` host and that no `__SUPABASE` text remains.
- Record the `Cache-Control` on `/data/releases/CURRENT`. `/data/releases/:version/*` must not also match it; repeated
  names are comma-joined (`knowledge/netlify-engineer/docs/04`), and the result would be `immutable, no-cache`.
- Record that the function response carries its own `Cache-Control` and `nosniff`.
- Add `/pwa/policy.js` with `Cache-Control: no-cache`, the same as `/sw.js`, because it is loaded with `importScripts`.

**C3. Make the build check's exact-value list deny-by-default.** Today it covers five named variables only, and a new
secret added later would be missed (probe: unlisted name, build passed). Fix: compare every environment variable whose name
matches `/(KEY|TOKEN|SECRET|PASSWORD|PAT|HMAC)/i`, except `VITE_SUPABASE_PUBLISHABLE_KEY`, with length of 8 or more. Also
fail the build if `VITE_SUPABASE_PUBLISHABLE_KEY` does not start with `sb_publishable_`. Gate: before any 12B secret is
added. Owner of the file: owner, since `netlify.toml` is on the deny-list (Nico drafts).

**C4. CSP versus the libraries; do not loosen it with `'unsafe-inline'`.**
- `@observablehq/plot` 0.6.17 appends an inline `<style>` element (`node_modules/@observablehq/plot/src/plot.js:264`).
  `style-src 'self'` blocks it, so charts lose default styling (functional, not a leak). Fix: pass a fixed `className`
  and ship the equivalent rules in the site CSS. If that fails, ask me for a single `'sha256-…'` hash.
- MapLibre: `worker-src 'self' blob:` and `child-src 'self' blob:` are enough for the default blob worker. `maplibre-gl`
  5.6.0 ships `dist/maplibre-gl-csp.js` and `maplibre-gl-csp-worker.js` (seen in `node_modules`). Preferred: use the CSP
  build with a self-hosted worker and drop `blob:` from both directives.
- Gate: front-end review, with Playwright failing on any `securitypolicyviolation` event (Quinn).

### Minor

- **M1.** `alerts.mjs` `readCapped` reads the whole body before the 2 MB check when `Content-Length` is absent. The
  upstream is fixed and `redirect: 'error'` is set, so the risk is low. Optionally stream with a byte counter.
- **M2.** NWS `instruction`, `event` and `sender_name` (up to 10 000 characters) reach the page. The front end must render
  them as text only (`textContent`) and link only to `official_url`, which is built from the validated URN.
  I will check this in the front-end review.
- **M3.** `sw.js` `SAVE_RELEASE` accepts any `files` and `version` from a same-origin page. This is not exploitable across
  origins, and `/api` is never served from cache. Restrict it to URLs for which `decide()` returns
  `release-<version>`, with `version` matching `^[A-Za-z0-9._-]+$`.
- **M4.** The `shouldStore` `Set-Cookie` check cannot fire inside a service worker (the header is filtered). The
  path-based deny is the real control. That is acceptable, but the comment should not claim the check works.
- **M5.** Consider `Cross-Origin-Opener-Policy: same-origin`. Sign-in uses a redirect, not a popup, so it should not break.
  Nico should check this on the deploy.
- **M6.** The static scope test is best-effort: a computed `fetch` target or an obfuscated env read can evade it.
  `netlify/**` is on the proposal deny-list, so this guards against mistakes, not adversaries.

## 4. Conditions checked

| Condition | Status | Evidence |
|---|---|---|
| S1 in-build secret scan | **Met** (C3 tightens it) | Probes in §2; the check runs inside the Netlify build with secrets, compares values in-process and prints only the path |
| S1 placeholder replacement | **Met** | Host regex `^[a-z0-9]+\.supabase\.co$`, https only; injection probe fails; any `__SUPABASE` leftover fails |
| S6 public scope | **Met** | `PUBLIC_FUNCTIONS = ['alerts']`; fixed host and URL; strict `zones` validation (400 before any upstream call); no forwarded headers; only `NWS_USER_AGENT` read; no DB, no secret client; `rateLimit` and `Cache-Control` in code; mutation-tested. `rateLimit` field names are UNVERIFIED against the Netlify docs (the file says so) |
| Kill switch not applied to public | **Met** | `killSwitch = 'public'`, no `AGENTS_ENABLED` read (static test). Correct per Amendment A1 |
| `_redirects`: explicit, no catch-all | **Met**, subject to B2 | Two rules only: `/api/alerts` and `/atlas/tract/*` |
| No caching of authenticated responses | **Met in code; tests not running (B1)** | `decide()` is network-only for non-GET, `Authorization`, `Range`, Supabase and cross-origin, token query and fragment, `/api/`, `/.netlify/functions/`, `/auth/`, `/admin`, `/agents`, `/workspace`, `/account`; unknown URLs are not stored; sign-out purge |
| No secrets to the browser | **Met in code** | `client.mjs` reads only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` and refuses non-`sb_publishable_` keys; no secret names in `src/` outside it; `netlify.toml` holds no values |
| K8 CI scanner | **Partly** (C1) | Only `citations.yml` exists |
| Dependencies | **Acceptable** | Exact pins; 163 lockfile entries, all with `integrity`, all from `registry.npmjs.org`. Install scripts: `esbuild` 0.25.12 `postinstall: node install.js` (transitive through `vite`, platform binary) and `fsevents` (macOS only). Direct dependencies have no install or postinstall scripts. `maplibre-gl` and `@axe-core/playwright` declare `prepare`, which npm runs for local and git installs, not registry tarballs (from npm behaviour I did not re-read: UNVERIFIED). Use `npm ci` in Netlify and CI |

## 5. Pipeline workflow spec and verifier (S2, S3, U1-U3)

Good:
- `permissions: {}` at the top; `build` has `contents: read`; `build` is gated to `refs/heads/main` plus Environment
  `pipeline`.
- `CENSUS_API_KEY` appears only on the build step and the scan step.
- Inputs reach the shell through `env:`, never `${{ }}` inside `run:`, and the version is regex-checked.
- Source hosts are fixed in `fetch.py`, so a dispatch URL on an unbound host is refused (S11).
- `publish` has no secrets, does not install the package, and verifies against the job-output hashes (U1).
- `concurrency` is set and does not cancel.

| # | Severity | Finding | Required before install |
|---|---|---|---|
| P1 | **Blocking** | Actions are tags (`checkout@v4`, `setup-python@v5`, `upload-artifact@v4`, `download-artifact@v4`), and a moved tag runs new code beside `CENSUS_API_KEY` and `contents: write` | Pin each to a full 40-character commit SHA, with the tag in a comment. The SHAs must be looked up by an agent with web access or by the owner; I cannot verify them |
| P2 | **Blocking** | `verify_artifact.py` follows symlinks (probe: outward symlink accepted, `verified`). `publish` runs `checkout` with persisted credentials, so `.git/config` holds the token while the artifact is read; `cp -r` would carry a symlink into the release PR. The artifact comes from the job that ran third-party packages and parsed external data, so `publish` must not trust it (U1) | (a) Do not use `tar -x`. List and extract with Python `tarfile`, accepting only regular files and directories, no absolute paths, no `..`, no links or devices (or `filter='data'` **plus** an explicit type check); (b) in the verifier, reject any path where `os.lstat` is not a regular file, and walk without following links; (c) `checkout` with `persist-credentials: false`, giving `GH_TOKEN` only to the push step; (d) tests: symlink, hardlink, `..` member, absolute member, device; each must fail |
| P3 | **Blocking** | `proposed_CURRENT.json` is copied to `data/releases/CURRENT`, the db-sync trust anchor (ADR-0014 item 3), **without any check** (probe: wrong version and zero hash passed through) | Parse it with an exact key set; require `version == VERSION` and `manifest_sha256 == MAN_SHA`; scan it and `manifest.json` for secrets as well; test both mismatches |
| P4 | **Blocking** | `requirements.txt` has unpinned `rasterio`, `pyshp` and `shapely`, with no hashes (S2: hash-pinned lockfile **before** the secret enters) | `pip install --require-hashes -r` a compiled lockfile; the first resolved run may happen only in a job without secrets |
| P5 | Major | PR token: GitHub does not run `pull_request` workflows for events created with `GITHUB_TOKEN` (the spec marks this UNVERIFIED; it is also open in `github-fine-grained-pats.md`). With required checks, the PR cannot merge, so this **fails closed** | **Ruling:** the PR does **not** need a CI-triggering token. Do **not** give `publish` a PAT, and never `GITHUB_TOKEN_AGENT` (a Netlify-only secret). A human triggers CI (close and reopen, or push an empty commit) and merges; nobody bypasses the ruleset. Record the observed behaviour on the first run |
| P6 | Minor | `publish` Environment has no branch policy; `fetch.py` binds NLCD to `s3-us-west-2.amazonaws.com`, a shared host where any bucket name is reachable; `scan_secrets` skips non-text files in `build/raw` | Limit Environment `publish` to `main`; pin the NLCD bucket path prefix in code; record that the raw archive is scanned for text only, and the owner reviews it before attaching it to the release |

## 6. Ruling on O2 (allow-list: `src/content/**` replaced by `docs/research/app-content/**`, `.md` and `.json` only)

**Security position: no objection, with conditions.** `docs/research/**/*.md` is already allowed, so the real change is to
allow `.json` under `app-content/`. Narrowing from five extensions to two, and removing an unused `src/` path, reduces
exposure. The content is read by build code that holds every secret on Free (S1), so it must stay inert data:

- **O2-a.** Remove `src/content/**` entirely; do not keep both entries. The glob is `docs/research/app-content/**` with
  extension `.md` or `.json` only. All deny rules (size, count, `..`, binary, modes) still win.
- **O2-b.** Content is loaded with `readFileSync` plus `JSON.parse`, or the Markdown renderer with raw HTML disabled.
  It is never loaded through `import`, `import()`, `require`, or a Vite JSON or `?raw` import. Add a static test that no
  file in `src/` imports from `app-content`.
- **O2-c.** Each JSON file is validated at build against a strict schema (unknown keys rejected), and the build fails.
  JSON strings are always escaped (`esc`) and never passed to `raw()`.
- **O2-d.** URLs in content go through `safeUrl` (root-relative or http(s) only). I recommend https only.
- **O2-e.** My front-end review of `content.mjs`, with tests (script, `javascript:` link, HTML in Markdown and JSON),
  passes before any proposal may touch this path.

Scientific wording changed through this path is still subject to the claim rules and the methodology auditor. That is not
my call.

## 7. Residual risks (accepted, stated honestly)

- **R1.** The in-build scan matches literal prefixes and values only. A merged change that encodes a secret (base64,
  split strings) or sends it out over the network during the build is not detected (probe: base64 passed). On Free the
  build holds every secret. The controls are the deny-list on build-affecting paths and human review.
- **R2.** Public functions run with every secret in their environment on Free (S6). The scope test reduces mistakes but
  cannot stop deliberate obfuscation.
- **R3.** Whether Netlify counts rate-limited requests against credits is unverified (S10).
- **R4.** If an NWS rename is not caught by the "heat" filter, alerts show N1. The unknown-name logging lowers this risk;
  the methodology owner owns it.

## 8. Re-check needed from me

B1, B2 (with deploy evidence), C2 deploy evidence, P1-P4 before `pipeline.yml` is installed, and O2-e with the front-end
review.
