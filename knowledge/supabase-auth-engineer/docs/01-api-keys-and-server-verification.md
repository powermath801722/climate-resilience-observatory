---
title: Supabase API keys and verifying a user on the server
agent: supabase-auth-engineer
sources:
  - {url: "https://supabase.com/docs/guides/getting-started/api-keys", retrieved: "2026-12-10", institution: "Supabase (page marked \"Updated Nov 18, 2026\")"}
  - {url: "https://supabase.com/docs/reference/javascript/auth-getuser", retrieved: "2026-12-10", institution: "Supabase (JavaScript reference; getUser, getClaims, getSession sections)"}
  - {url: "https://supabase.com/docs/guides/database/postgres/row-level-security", retrieved: "2026-12-10", institution: "Supabase (section \"Bypassing Row Level Security\")"}
summary: Publishable keys are public and reach only what RLS allows; secret keys bypass RLS and must never leave the server. On the server, identity comes from verifying the caller's access token (getUser or getClaims), never from getSession or user_metadata.
related: [docs/architecture/decisions/ADR-0007-supabase-auth-keys-and-roles.md, docs/architecture/security-architecture.md (T1, T2), methods/01-server-role-check.md, .claude/skills/supabase-auth/SKILL.md]
---

# Supabase API keys and verifying a user on the server

## What the documentation says (read 2026-12-10)

### Key types
| Key | Prefix | Where it may run | Postgres role it maps to |
|---|---|---|---|
| Publishable | `sb_publishable_...` | anything you ship (browser, app, CLI) | `anon` without a user JWT, `authenticated` with one |
| Secret | `sb_secret_...` | only components you control (servers, functions, cron) | `service_role`, which has `BYPASSRLS` |
| `anon` (legacy JWT) | `eyJ...` | legacy version of publishable | `anon` |
| `service_role` (legacy JWT) | `eyJ...` | legacy version of secret | `service_role` |

- "Supabase is deprecating the `anon` and `service_role` keys in early 2027." Creating new keys does not revoke the legacy
  ones; they stay valid until disabled separately in Settings > API Keys.
- New keys "are short strings, not JWTs". If a tutorial tells you to copy a long key beginning `eyJ`, it is for legacy keys.
- Secret keys add a misuse check: "A secret key doesn't work in a browser. Supabase matches on the `User-Agent` header and
  returns HTTP 401 Unauthorized." This is a safety net, not a control we rely on.
- "Policies never apply to a secret key, because `service_role` has the `BYPASSRLS` attribute."
- Grants are evaluated before RLS: a missing grant returns a permission error (even for `service_role`), a policy matching
  no rows returns an empty result. Check the grant before debugging the policy.
- RLS page: "A secret key bypasses RLS only when the request carries no user access token. If the request carries one, it runs
  under the RLS policies of that signed-in user, even when the client library was initialized with a secret key."
  Consequence for us: a server client created with the secret key must not forward the caller's `Authorization` header if
  we intend an admin read, and conversely must forward it if we want RLS to apply.

### Verifying the caller
From the JavaScript reference (read 2026-12-10):
- `getUser(jwt?)`: "performs a network request to the Supabase Auth server, so the returned value is authentic and can be
  used to base authorization rules on." It "Should always be used when checking for user authorization on the server."
- `getClaims(jwt?)`: verifies the JWT against the project's JWKS endpoint (`/auth/v1/.well-known/jwks.json`), locally via
  WebCrypto when the project uses asymmetric signing keys; with a symmetric secret it falls back to a request "similar to
  `getUser()`". The docs say to prefer it over `getUser` for speed. In an ephemeral runtime (a new Lambda-style instance per
  request) the JWKS fetch happens on each new invocation.
- `getSession()`: loads from client storage; "If that storage is based on request cookies ... strongly advised against".
  On the server the user object it returns "must not be trusted".

### Trade-off for Netlify functions (our reasoning, not a Supabase statement)
`getUser` costs one Auth round trip per request and reflects server-side state (a deleted or banned user fails).
`getClaims` with asymmetric keys avoids the round trip but only proves the token was validly signed and unexpired; it does
not see revocation until the token expires. Because every privileged request also reads `user_roles` from the database
(ADR-0007), the role check already costs a DB round trip; the extra Auth call is affordable. **Default for the Observatory:
`getUser(token)` for every `/api/agents/*`, `/api/jobs`, `/api/proposals/*`, `/api/admin/*` call.** Revisit only with a
measured latency problem; record the change as an ADR amendment.

Not verified this session: whether our project uses asymmetric JWT signing keys (dashboard setting); the access-token
lifetime configured for the project.

## Limitations
- The API-keys page describes Edge Functions helpers (`@supabase/server`, `SUPABASE_SECRET_KEYS` JSON). We run Netlify
  functions, not Supabase Edge Functions, so those helpers do not apply; we read `SUPABASE_SECRET_KEY` from a Netlify
  function env var (deployment-architecture.md §3).
- Package versions and exact client option names change; check the installed `@supabase/supabase-js` version's docs.

## How this applies to the Observatory
1. Browser bundle: `SUPABASE_URL` + `SUPABASE_PUBLISHABLE_KEY` only. CI greps the bundle for `sb_secret_` (security T2).
2. Functions: one admin client (secret key, no user header) for role lookups and audit writes; identity from
   `auth.getUser(bearerToken)`.
3. Never authorize from `user_metadata` or anything the browser sends besides the bearer token.
4. Never create legacy `anon`/`service_role` usage; disable legacy keys once nothing uses them (open-questions.md).
