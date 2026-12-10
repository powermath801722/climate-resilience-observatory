---
name: supabase-auth
description: "Implement Supabase Auth with email and Google sign-in, session handling, publishable versus secret keys, and role checks from user_roles on the server for every request. Apply to sign-in flows, protected routes and admin functions."
---

# Supabase auth

## Purpose
Sign users in with email or Google, keep the browser limited to the publishable key, and enforce roles (`super_admin`,
`editor`, `viewer`) server-side and in RLS. Decisions: ADR-0007, ADR-0009, ADR-0010; threats T1 and T2 in
security-architecture.md.

## When to use
- Building sign-in, sign-up, magic link, password reset or Google OAuth screens.
- Writing `netlify/functions/_lib/auth.ts` or any function that needs the caller's identity or role.
- Granting or revoking roles, adding MFA for `super_admin`, or configuring redirect URLs and SMTP.

## Inputs
- The single Supabase project "Climate Research Observatory" (ADR-0010); schema work only from step 11.
- `user_roles (user_id, role)` and `is_super_admin()` from data-architecture.md §3 and §5.
- Redirect URLs for production (and local); previews are off for `agent/*` branches (ADR-0009).

## Procedure
1. Keys: the browser client uses the Supabase URL and `sb_publishable_...` only. Functions and Actions use `sb_secret_...`,
   which bypasses RLS. Never use legacy `anon`/`service_role` keys (deprecated early 2027).
2. Email: the built-in sender allows **2 emails per hour**, every plan. Custom SMTP is decided at step 11; until then, expect
   magic links and confirmations to stall and do not invite users in bulk.
3. Google: `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })`; list every redirect URL
   explicitly in the allowed list.
4. Server check on every request: read the bearer token, verify it with Supabase Auth on the server (e.g. `auth.getUser(token)`
   with a server client), then read the role from `user_roles` in the database. Reject with 401 (no or invalid token) or 403
   (wrong role). Never trust `user_metadata`, a client flag, or a role cached in the browser.
5. Roles: `super_admin` is granted only by migration or an admin RPC that writes `audit_log`. `user_roles` is not writable by
   `authenticated`.
6. RLS: every exposed table has policies; admin tables deny `anon` and `authenticated` (data-architecture.md §5).
7. Sessions: sign-out clears the local session; the service worker never caches authenticated responses (pwa-development).
   Consider MFA for `super_admin` (Supabase MFA endpoints exist; optional per T1).
8. Rate limits to design around: sign-up/sign-in 30 requests per 5 min per IP; token endpoint 150 per 5 min per IP; OTP and
   magic link 60 s window per user. Show clear messages, not silent failures.

## Quality bar
- A non-admin with a valid token gets 403 on every `/api/agents/*`, `/api/jobs`, `/api/proposals/*`, `/api/admin/*` route.
- No secret key string anywhere in the client bundle.
- Every role change is in `audit_log` with actor and time.

## Common failure modes
- Hiding the Agents page in the UI and calling it access control.
- Role stored in editable user metadata, or checked once at login and cached.
- Testing sign-up repeatedly against the built-in sender and hitting the 2/hour cap; use a local Supabase stack for tests.
- Missing redirect URL, sending Google users to an error page.

## Validate
- Integration tests: anonymous, `viewer` and `super_admin` tokens against each admin route (expected 401/403/200).
- pgTAP tests for `user_roles`, admin tables and `is_super_admin()`.
- Bundle scan for `sb_secret_`. Reviewer: security-engineer.

## Knowledge
- docs/architecture/decisions/ADR-0007-supabase-auth-keys-and-roles.md, ADR-0009-owner-decisions-2026-12-10.md,
  ADR-0010-supabase-free-plan-budget.md
- docs/architecture/security-architecture.md, docs/architecture/data-architecture.md §3, §5
- docs/architecture/platform-limits.md §2
- knowledge/security-engineer/, knowledge/supabase-auth-engineer/ (step 8)
- https://supabase.com/docs/guides/auth/rate-limits
- https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- https://supabase.com/docs/guides/getting-started/api-keys
