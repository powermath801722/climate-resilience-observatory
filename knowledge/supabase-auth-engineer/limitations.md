# Limitations (supabase-auth-engineer)

Last updated 2026-12-10.

## Evidence and documentation
- All Supabase facts here come from pages read on 2026-12-10 through a scraping service (the session proxy blocked direct
  fetches of supabase.com). Page text was read as delivered; tabs and collapsed sections may have been missed.
- Supabase docs change often (every page read was updated in Nov-Dec 2026). The 2 emails/hour built-in limit is explicitly
  described as able to "change without notice" (https://supabase.com/docs/guides/auth/auth-smtp).
- Not read this session: "Change Auth rate limits", "Redirect URLs", "Row Level Security performance", MFA, CAPTCHA, Send
  Email hook, signing keys, Testing RLS with pgTAP (dedicated page). Anything about those topics in the skills is from the
  architecture docs, not re-verified here.

## Tools and environment
- No Postgres server was available, so `examples/01-*.sql` and `examples/02-*.sql` were **not run**. They are illustrative.
- `examples/03-authorize-request.mjs` ran, but entirely against **mocks**; it proves the decision logic only, not Supabase
  behaviour, token verification or latency.
- Unknown project settings: Postgres major version, JWT signing key type (symmetric vs asymmetric), access-token lifetime,
  whether legacy keys are still enabled, which schemas are exposed. Each affects a recommendation in docs/.

## Design limits
- `getUser` per request adds one Auth round trip; `getClaims` would not see revocation until token expiry (docs/01).
- RLS cannot protect against the secret key; any function holding `SUPABASE_SECRET_KEY` is fully trusted. Defence there is
  code review, the path allow-list (in-app agents cannot change `netlify/**` or `supabase/**`) and key rotation.
- Free plan: 50,000 MAU, project pauses after a week of inactivity (platform-limits.md §2); a paused project fails every
  sign-in until restored.
