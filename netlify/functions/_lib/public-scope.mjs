// Kill-switch scope declarations (docs/security/kill-switch-decision-2026-12-10.md §1 item 5 and Amendment A1;
// ADR-0012 item 5; ADR-0017 item 4). Pure data, no imports, so the T7 static coverage test can read it.
//
// Every function file in netlify/functions/ declares `export const killSwitch = '<scope>'`.
// - `public`: anonymous, must keep working during an agent incident. Does NOT read AGENTS_ENABLED. Allowed only for the
//   names in PUBLIC_FUNCTIONS, and only if the function imports nothing but PUBLIC_ALLOWED_IMPORTS (static test),
//   calls only PUBLIC_UPSTREAM_HOSTS[name] (fixed in code), validates every parameter, sets config.rateLimit and
//   Cache-Control in code, and makes no database write.
// - `exempt`: exactly { admin-kill-switch } (not built yet; step 12B).
// Changing either list is a security decision: Vera (security-engineer) and the owner, never the implementing agent.

export const SCOPES = Object.freeze(['agents', 'proposals', 'exempt', 'public']);

/** Function names (file name without extension) allowed to declare `public`. */
export const PUBLIC_FUNCTIONS = Object.freeze(['alerts']);

/** Exempt set fixed by the kill-switch decision. */
export const EXEMPT_FUNCTIONS = Object.freeze(['admin-kill-switch']);

/**
 * The one route each public function answers on, set by its `config.path` in code. Security review B2
 * (docs/security/release1-config-review-2026-12-11.md): the route is defined once, here and in config.path, never also in
 * public/_redirects. Pages and the service worker call this path.
 */
export const PUBLIC_ROUTES = Object.freeze({
  alerts: '/api/alerts',
});

/** Upstream hosts each public function may call. Fixed in code; never read from the request. */
export const PUBLIC_UPSTREAM_HOSTS = Object.freeze({
  alerts: Object.freeze(['api.weather.gov']),
});

/**
 * The only modules a public function (and, transitively, those modules) may import, relative to netlify/functions/.
 * Deny by default: no bare packages (no @supabase/*, no SDKs), no _lib/anthropic, _lib/github, _auth/*.
 */
export const PUBLIC_ALLOWED_IMPORTS = Object.freeze(['_lib/nws-zones.mjs', '_lib/alert-state.mjs']);

/** The only environment variable names public functions may read. */
export const PUBLIC_ALLOWED_ENV = Object.freeze(['NWS_USER_AGENT']);
