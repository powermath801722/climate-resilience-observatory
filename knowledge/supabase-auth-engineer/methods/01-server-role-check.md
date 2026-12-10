---
title: How we authorize every privileged request (Netlify function side)
agent: supabase-auth-engineer
sources:
  - {url: "https://supabase.com/docs/reference/javascript/auth-getuser", retrieved: "2026-12-10", institution: "Supabase"}
  - {url: "https://supabase.com/docs/guides/database/postgres/row-level-security", retrieved: "2026-12-10", institution: "Supabase"}
summary: "Ordered steps in netlify/functions/_auth/ that every admin route runs (ADR-0012): environment kill switch first, then bearer token, getUser, role from user_roles, database flags, audit, then the action."
related: [docs/01-api-keys-and-server-verification.md, examples/03-authorize-request.mjs, docs/architecture/security-architecture.md T1 T2 T8, .claude/skills/secure-development/SKILL.md]
---

# Server-side role check (how WE do it)

Applies to: `/api/agents/*`, `/api/jobs*`, `/api/proposals/*`, `/api/admin/*` (security-architecture.md T1). Code lives in
`netlify/functions/_auth/` (Sol's write path); agent-console functions import it, they do not re-implement it.

## Steps
0. **`ENV_OK` first (ADR-0012 items 1, 3, 6).** Before any I/O and before authentication: `AGENTS_ENABLED` must be exactly
   the four characters `true`; missing, empty, `TRUE`, ` true` or a read error means stopped -> **503**
   `{"error":"unavailable"}`, identical for every caller, no Auth, database, Anthropic or GitHub call. Netlify
   `config.rateLimit` sits in front of it. Only `admin-kill-switch` is `exempt` (it still needs `super_admin` and the S10
   malformed-bearer pre-filter); `public` weather proxies follow ADR-0017 item 4. Every function declares its scope.
1. **Method and origin.** Reject anything but the expected method. (CORS/CSP are Nico's; do not loosen them here.)
2. **Bearer token.** Read `Authorization: Bearer <access_token>`. Missing or malformed -> **401**. Never read a token from
   a query string (logs).
3. **Verify identity on the server.** `admin.auth.getUser(token)` with a client built from `SUPABASE_URL` and
   `SUPABASE_SECRET_KEY` (docs/01). Error or no user -> **401**. Do not use `getSession()` on the server (docs say its user
   "must not be trusted").
4. **Read the role from the database, now.** `select role from public.user_roles where user_id = $1` through the admin
   client (bypasses RLS because no user token is attached; docs/01). Do not cache across requests; do not read
   `user_metadata` or a JWT custom claim (docs/02 point 9).
5. **Decide.** Compare against an explicit allow-set (today `super_admin` only for agent, approval and admin routes;
   ADR-0017). `user`, `researcher`, `reviewer` and any unknown role string -> **403** with a generic body (no hint of
   which roles exist or of the switch state). Never "role is not X".
6. **Database flags and budgets** (ADR-0012 items 4 and 6): after the role check, read `app_settings.agents_enabled` /
   `proposals_enabled`; disabled -> **503** `{"error":"disabled"}`; then the per-user daily limit (429) and validation (400).
   The environment switch (step 0) already ran; both must allow. An anonymous caller can learn only the one bit that
   step 0 reveals, which Vera accepted (ADR-0012 Consequences).
7. **Audit.** Privileged mutations write `audit_log` through the insert-only definer function, with `actor_user_id`.
   Denials (401/403) are counted, not individually audited, unless the owner asks (open-questions.md).

Only then run the action. Return `{ user, role }` to the caller; never return the token.

## Tests that must exist (tests/auth/)
- Matrix: no token / bad token / `user` / `researcher` / `reviewer` / unknown role / `super_admin` against each admin
  route -> 401/401/403/403/403/403/200; with `ENV_OK` off every caller gets the same 503 and no Auth call is made
  (supabase-auth skill "Validate"). Label any test that stubs `getUser` as **[mock]**; one integration run against the
  local stack proves the real path.
- Role revoked mid-session: after deleting the `user_roles` row, the very next request is 403 (proves no caching).
- See `examples/03-authorize-request.mjs` for a runnable, mocked version of the decision table.

## Limitations
- `getUser` adds one network call per request; if latency is measured as a problem, consider `getClaims` and accept that
  revocation lags token expiry (docs/01). That is a security trade-off for the security engineer to approve.
