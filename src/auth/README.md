# src/auth: browser auth client (step 11)

`client.mjs` wraps supabase-js for email + password (sign up with email confirmation, sign in, sign out, password reset)
and Continue with Google (`signInWithOAuth`, provider `google`). It holds only the public project URL and the
`sb_publishable_` key. It never stores, reads or sends a role: roles are read from `public.user_roles` by the server on
every request. Signed-out visitors need no session to read published pages (RLS gives anon only what a policy allows;
step 11 has no public tables yet).

Build-time variables (names only; set in Netlify, exposed to the bundler): `VITE_SUPABASE_URL`,
`VITE_SUPABASE_PUBLISHABLE_KEY`. The module refuses any key that is not `sb_publishable_`. `@supabase/supabase-js` is a
lazy import and is not installed yet (no `package.json`); add it with the step-12 scaffold. Tests mock it.

Config passed by the app: `siteUrl` (the Netlify origin) and optional `paths` (defaults `/auth/confirm`, `/auth/reset`,
`/auth/callback`). Landing pages call `handleAuthRedirect(location.href)` (PKCE `?code=`).

Tests: `node --test tests/auth/client.test.mjs tests/auth/authorize.test.mjs` (MOCKED).

## Owner steps (from docs/BUILD-PLAN.md step 11; nothing here has been done)
1. Supabase: new project (tick "Enable RLS on new tables automatically"); SQL Editor: paste each file in
   `supabase/migrations/` in order; run `supabase/manual/promote-super-admin.sql` after you have signed up and
   confirmed your email.
2. Authentication > URL Configuration: Site URL = your Netlify address. Redirect URLs: the three exact paths only, no
   `/**` wildcard (security review N8, 2026-12-11): `https://your-site.netlify.app/auth/confirm`, `/auth/reset` and
   `/auth/callback` on that origin. The same three on `http://localhost:8888` are optional, for local checks only (see
   docs/deploy/README.md).
3. Sign In / Providers > Google: copy the Callback URL. Google Cloud > Google Auth Platform > Get started > External;
   Clients > Web application with your two origins and that callback.
4. Paste the Client ID and secret into Supabase's Google panel and enable it. Add your Gmail under Audience > Test users.
5. Email: the built-in sender allows 2 emails per hour; choose custom SMTP before inviting anyone (ADR-0007).
6. After promotion, enrol TOTP MFA for the super_admin account (super_admin writes need aal2 by default).
