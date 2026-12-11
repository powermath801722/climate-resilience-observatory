# Deploy runbook (Release 1, step 12A)

Status: updated 2026-12-11. **Nothing is deployed, no site is linked, nobody is logged in.** The first deploy waits for the
owner's go-ahead, and for security review F3 (sign-in form sends the password in a GET URL) to be fixed and re-checked by
Vera; her review says the first production deploy that serves `/sign-in` is blocked until then
(`docs/security/release1-frontend-review-2026-12-11.md`). `package.json` and `npm run build` exist.

Files: `netlify.toml`, `public/_headers`, `public/_redirects`. Changes to them are human PRs (owner-only for agents).

## First deploy waits for the owner

Do not create or link the site, push to a production branch that is connected to Netlify, or run `netlify deploy` until the
owner says go. Before saying go, the owner checks: F3 re-checked by Vera; the variables below set; Deploy Previews off; the
Supabase console steps below done. Each production deploy costs 15 credits (Free: 300 a month, hard cap).

## Deploy steps (owner, in the Netlify UI)

1. Create the site from the GitHub repository. Build command, publish directory (`dist`), functions directory and Node 22 come
   from `netlify.toml`; do not override them in the UI.
2. Production branch: `main`. Turn off branch deploys for other branches (design-review §5 TM-F2; whether "production branch
   only" is available on Free is **not verified**: check the UI and report).
3. **Deploy Previews off.** Project configuration > Build & deploy > Continuous deployment > Branches and deploy contexts
   (menu names from the Netlify docs read 2026-12-10; re-check): set Deploy Previews to "Don't deploy". This is a UI setting only;
   `netlify.toml` cannot do it. Free cannot scope variables per context, so a preview of agent-written code would hold every
   secret (ADR-0009, Vera S1). Verify: open a test PR and confirm no preview build appears.
4. Set the environment variables below **before** the first build.
5. Do the Supabase console steps below, using the real Netlify address.
6. Trigger the first deploy. Build auto-publishing: lock it after the first good deploy if you want to control credit use.
7. Check headers on the live URL (see Verify).

## Supabase console steps (owner)

Authentication > URL Configuration (replaces step 2 in `src/auth/README.md`, which lists `/**`; security review N8):
1. **Site URL:** the production origin, for example `https://<your-site>.netlify.app` (no path, no trailing slash).
2. **Redirect URLs:** add exactly these, and no wildcard:
   - `https://<your-site>.netlify.app/auth/confirm`
   - `https://<your-site>.netlify.app/auth/reset`
   - `https://<your-site>.netlify.app/auth/callback`
   - for local checks only, and remove them before go-live if you do not need them:
     `http://localhost:8888/auth/confirm`, `http://localhost:8888/auth/reset`, `http://localhost:8888/auth/callback`
3. If you add a custom domain later, add its three exact paths and update Site URL.
4. Confirm sign-up, reset and Google sign-in each land on the matching path. A redirect not on the list is refused by Supabase.

## Environment variables

Values are never written in this file. Set in Netlify (UI or CLI). Never in `netlify.toml`, never in the repository. On Free, every variable is available to builds
and functions (deployment-architecture.md §3). Total size must stay under 4 KB.

| Variable | Public or secret | Needed in 12A | Notes |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Public (inlined by design) | yes | `https://<ref>.supabase.co`. The build derives the CSP host from it and fails if it is not that shape |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public (inlined by design) | yes | `sb_publishable_...` only; the client refuses anything else |
| `SUPABASE_SECRET_KEY` | **Secret** | 12B functions | `sb_secret_...`; never `VITE_`-prefixed |
| `ANTHROPIC_API_KEY` | **Secret** | 12B functions | Console spend cap set (ADR-0009) |
| `GITHUB_TOKEN_AGENT` | **Secret** | 12B functions | Fine-grained, one repo, Contents and Pull requests only; expiry at most 90 days; record date |
| `INVOCATION_HMAC_KEY` | **Secret** | 12B functions | Signs invocation tokens (ADR-0015) |
| `AGENTS_ENABLED` | Config, not secret | 12B functions | Kill switch; exact string `true` allows; a change needs a redeploy (ADR-0012) |
| `NWS_USER_AGENT` | Config, not secret | yes, for `/api/alerts` | Read by `netlify/functions/alerts.mjs`; the only variable the public function reads. Value is a contact string: set it in the UI, do not write it here |
| `CROSSREF_MAILTO` | Config | later | Empty until decision G |

Rule: a secret never gets a `VITE_` prefix. `CENSUS_API_KEY` is a GitHub Actions secret only.

## Build-time check (fails the deploy)

The build command in `netlify.toml` runs `npm run build`, then an inline Node check that fails the build when:
1. `VITE_SUPABASE_URL` is missing or is not `https://<ref>.supabase.co`;
2. `dist/_headers` lacks `__SUPABASE_HOST__` (header file missing or changed) or still contains it after replacement;
3. any file in `dist/` contains `sb_secret_`, `sk-ant-`, `github_pat_`, `ghp_`, a JWT-shaped string, or the exact value of
   `SUPABASE_SECRET_KEY`, `ANTHROPIC_API_KEY`, `GITHUB_TOKEN_AGENT`, `INVOCATION_HMAC_KEY` or `CENSUS_API_KEY` (compared
   in-process, never printed). Files of any size are scanned (K8 asks that big files not be skipped).

Tested locally with a fake `dist/` (2026-12-11): good URL passed and replaced the host; `http://x` failed; a planted
`sk-ant-` string failed. Not run inside Netlify. This covers Vera S1 (in-build scan) and K8 for the deploy; the CI scan
(`tests/auth/bundle_secret_scan.mjs dist/`) is still the owner's `.github/` task and cannot see inlined secrets.
Legacy JWT keys are matched only by the JWT pattern; confirm legacy keys are disabled (K1).

## Header summary

CSP (enforcing): `default-src 'self'`; scripts, styles, fonts, manifest same-origin; `img-src 'self' data: blob:`;
`connect-src 'self'` plus the Supabase host over https (no `wss:`: add it only if Realtime is used); `worker-src 'self' blob:`
for MapLibre (see the `blob:` note below); `frame-ancestors 'none'`; `object-src 'none'`. Also HSTS (2 years, `includeSubDomains`, no `preload`),
`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (geolocation
`self` only: product decision, tighten to `()` if there is no "near me"). No weather.gov host: alerts go through our function.
Cache: `immutable` for `/assets/*` and `/data/releases/<version>/*`; `no-cache` for `index.html`, `sw.js`, `/pwa/policy.js` (loaded by the service worker), the manifest and
`data/releases/CURRENT`; `no-store` for `/api/*` and `/auth/*`.
Risks to watch: MapLibre needs `style-src 'self'` to allow its style updates (script-set `element.style` is allowed; inline
`style=` attributes in markup are not); a blocked basemap host must be added by Vera, not loosened to `*`. Headers do not
apply to function responses.

### `blob:` in `worker-src` and `child-src` (waits for a browser test)

Security review N7 says `blob:` can be dropped from `worker-src` and `child-src` once a browser run confirms the map works,
because the build uses the self-hosted worker (`/assets/maplibre-gl-csp-worker-*.js`). **Not dropped yet.** It stays until a
browser test (Quinn's Playwright run, failing on any `securitypolicyviolation`) shows the map loads without it. Keep `blob:`
in `img-src` (MapLibre image decoding). Change it only through Vera.

## Service worker file (security review M3)

`SAVE_RELEASE` in `src/pwa/sw.js` accepts any `version` and `files`. That file is outside the netlify-engineer's paths, so it
is handed to the PWA engineer through the orchestrator. Nothing in `netlify.toml` or `_headers` can fix it.

## Local check with `netlify dev`

1. `npm ci`, then create `.env` locally (never commit it) with `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and, for the
   alerts function, `NWS_USER_AGENT`. Use real values only on your own machine.
2. `npx netlify dev` serves the site and functions on `http://localhost:8888`, applying `_headers` and `_redirects`.
3. Check: `/` loads, `/atlas/tract/<geoid>` rewrites to the tract shell, `/sw.js` and `/pwa/policy.js` return `no-cache`.
4. Without the placeholder step, the CSP in `netlify dev` may still hold `__SUPABASE_HOST__`: the replacement runs in the
   `netlify.toml` build command, not in the dev server. Use `npm run build` plus `npm run preview` (port 4173) to see the
   built pages, or run the build command from `netlify.toml` first.
5. How far it runs offline: the Netlify CLI is **not installed** in this container (`npx --no-install netlify --version` fails:
   package `netlify` is not available, and installing needs the network). So `netlify dev` was **not run** here. From the
   Netlify docs as I understand them, `netlify dev` can start without login or a linked site, but linking, remote env
   variables and any deploy need an account. Not verified. `/api/alerts` calls api.weather.gov, so it needs network.
   `npm run build` and the tests do run offline.

## Verify (after the first deploy)

1. `curl -sI https://<site>/` from a machine with network access (not the agents' shell): every header above is present and
   no `__SUPABASE_HOST__` remains.
2. Browser console on the app shows no CSP violation on load, sign-in and map view.
3. `/sw.js` and `/pwa/policy.js` return `no-cache`; `/data/releases/CURRENT` returns `no-cache`; a file under `/data/releases/<version>/` returns `immutable`.
4. No Deploy Preview appears on a test PR.

## Free-plan credits (rates from `docs/architecture/platform-limits.md` §1, verified 2026-12-10; estimates ASSUMED)

- 300 credits a month, hard limit; overrun pauses all projects on the account. Production deploy: 15 credits (20 deploys use
  the whole month). Compute 10 credits per GB-hour; bandwidth 20 per GB; web requests 2 per 10,000.
- Design-review §6 estimate, after the `*/15` dispatcher (ADR-0015): about 75 / 212 / 656 credits (low / expected / high).
  Expected is above the 50% alert and near the 75% one; the high case exceeds the cap. Deploys are the controllable line.
- Rules: batch merges; put the expected credit cost in every PR body; one data release a month is one deploy (ADR-0014);
  rotate all keys, then redeploy once; the environment-variable kill switch costs 15 credits per flip, so the database flag is the
  incident path. A build `ignore` rule for docs-only merges only after Netlify confirms skipped builds cost 0 (not verified).
- Move to Personal if two weekly ledgers exceed 270 credits: an owner spending decision.
- This change: merging it triggers one production deploy (15 credits). The 12A site has no functions, so compute is near zero.

## Not in 12A

Scheduled functions, `config.rateLimit`, function headers and the kill-switch routes arrive with 12B. `public/_redirects`
has no catch-all (ADR-0021) and no `/api/*` rules: only `/atlas/tract/*` is rewritten; anything else is a real 404, so the
front-end build must emit `404.html`. Each function sets its own route with `config.path` in code (e.g. `alerts` sets
`/api/alerts`; security review B2), so a route exists only for functions that declare one. Not yet confirmed
against docs.netlify.com: 200 rewrites not shadowing existing files, and 404.html handling (ADR-0021 gate G1).
