# ADR-0007: Supabase Auth with email and Google, publishable/secret keys, DB-held roles

- Status: accepted (proposed 2026-12-10)
- Amended by: [ADR-0017](ADR-0017-role-to-route-deny-by-default.md) (proposed 2026-12-10: role-to-route table, unknown roles denied). Until accepted, this ADR stands unchanged.

## Context
Users sign in by email or Google. Supabase now issues publishable keys (`sb_publishable_...`, safe in clients, limited by RLS) and
secret keys (`sb_secret_...`, bypass RLS, backend only); legacy `anon`/`service_role` keys are being deprecated in early 2027.
The built-in Auth email provider sends at most 2 emails per hour on every plan. Google sign-in uses `signInWithOAuth` with a
`redirectTo` callback URL that must be on the allowed redirect list.

## Decision
- Clients use only the publishable key; Netlify functions and GitHub Actions use the secret key.
- Configure custom SMTP before inviting any user (magic links/confirmations otherwise stall at 2/hour).
- Enable Google OAuth with production and preview redirect URLs listed explicitly.
- Roles in `user_roles` table; `super_admin` granted only by migration/admin RPC with audit; every server function re-checks the
  role from the DB. RLS on all exposed tables; pgTAP tests in CI.

## Consequences
- Key migration risk removed by starting on the new key types.
- Extra dependency on an SMTP provider (open decision).

## Alternatives
- Netlify Identity: would split auth from the database's RLS; rejected.

## Sources (retrieved 2026-12-10)
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/auth/rate-limits
- https://supabase.com/docs/guides/auth/social-sign-in/auth-google
- https://supabase.com/docs/guides/database/postgres/row-level-security
