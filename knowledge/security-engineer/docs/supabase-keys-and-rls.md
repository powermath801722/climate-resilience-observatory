---
title: Supabase key types and Row Level Security - what each key can reach
agent: security-engineer
sources:
  - url: https://supabase.com/docs/guides/getting-started/api-keys
    retrieved: 2026-12-10
    institution: Supabase Docs (read in full)
  - url: https://supabase.com/docs/guides/database/postgres/row-level-security
    retrieved: 2026-12-10
    institution: Supabase Docs (read as a page summary)
  - repo: docs/architecture/data-architecture.md (section 5), docs/architecture/decisions/ADR-0007-supabase-auth-keys-and-roles.md, docs/architecture/deployment-architecture.md (section 3)
summary: Publishable keys reach only what RLS allows; secret keys bypass RLS through service_role; grants are checked
  before policies; legacy keys stay valid until disabled. Review points for step 11.
related: [.claude/skills/supabase-auth/SKILL.md, knowledge/security-engineer/methods/security-review.md]
---

# Supabase keys and RLS

## Keys (API keys page, read in full)

| Key | Form | Where | Postgres role | RLS |
|---|---|---|---|---|
| Publishable | `sb_publishable_...` | anything shipped: browser, app, CLI | `anon` (no user session) or `authenticated` (with user JWT) | applies |
| Secret | `sb_secret_...` | servers, functions, jobs you control | `service_role` | **bypassed** (`BYPASSRLS`) |
| Legacy `anon` / `service_role` | long-lived JWTs starting `eyJ` | legacy | same roles | same |

- "A leaked secret key exposes all of your project's data." Never in a browser, shipped app or source control.
- Secret keys add a check: a secret key "doesn't work in a browser" (Supabase matches the User-Agent and returns 401).
  Treat this as defence in depth only; a server-side attacker sets any User-Agent.
- "Postgres evaluates table grants first, and only then applies Row Level Security": a missing grant gives a permission
  error (even for `service_role`); a policy matching no rows gives an empty result. Check grants before policies.
- Legacy keys are deprecated in early 2027, and creating new keys "doesn't revoke your legacy keys"; they stay valid until
  disabled in Settings > API Keys. **Audit item:** disable legacy keys once nothing uses them.
- Leak response: rotate per Supabase's leaked-key guide (linked from the page; not read).

## RLS (page summary only)

Enable RLS per table; set grants; write a policy per operation (select, insert, update, delete); separate policies for
`anon` and `authenticated`; index columns used in policies; use helpers such as `auth.uid()`; test with pgTAP; avoid
recursive policies; consider security-definer functions for complex checks.

## Our design (data-architecture.md §5; ADR-0007)

Published evidence and current datasets readable by `anon` and `authenticated`; drafts, agent tables, proposals,
`audit_log`, `app_settings`, `user_roles` readable only by `super_admin` via `is_super_admin()` reading `user_roles` for
`auth.uid()`; writes to settings and roles only through RPCs that write `audit_log`; `audit_log` insert-only via a
function. Functions and Actions use the secret key; the browser only the publishable key.

## Review points for step 11

1. Every table in exposed schemas has RLS enabled **and** explicit grants; pgTAP covers anon, authenticated, super_admin.
2. `security definer` functions set a fixed `search_path` and re-check the role (general Postgres practice; the RLS page
   summary mentions security-definer functions but its exact advice was not read).
3. Spatial RPCs are `security invoker` (ADR-0004).
4. Role from `user_roles`, never from user-editable metadata (T1).
5. No legacy keys anywhere; bundle secret scan in CI greps `sb_secret_` (T2).
