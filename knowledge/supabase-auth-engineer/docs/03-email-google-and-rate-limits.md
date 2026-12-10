---
title: Email auth, custom SMTP, Google OAuth and Auth rate limits
agent: supabase-auth-engineer
sources:
  - {url: "https://supabase.com/docs/guides/auth/rate-limits", retrieved: "2026-12-10", institution: "Supabase (page marked \"Updated Dec 4, 2026\")"}
  - {url: "https://supabase.com/docs/guides/auth/auth-smtp", retrieved: "2026-12-10", institution: "Supabase (page marked \"Updated Dec 8, 2026\")"}
  - {url: "https://supabase.com/docs/guides/auth/social-sign-in/auth-google", retrieved: "2026-12-10", institution: "Supabase"}
summary: The built-in email sender sends 2 emails per hour on every plan and only to project team members; real users need custom SMTP (or the Send Email hook), which works on Free. Google sign-in uses signInWithOAuth with a redirectTo URL that must be on the redirect allow list.
related: [docs/architecture/decisions/ADR-0007-supabase-auth-keys-and-roles.md, docs/architecture/decisions/ADR-0009-owner-decisions-2026-12-10.md (decision 4), docs/architecture/platform-limits.md §2, open-questions.md]
---

# Email auth, SMTP, Google and rate limits

## What the documentation says (read 2026-12-10)

### Built-in email sender (auth-smtp page)
- Not for production. Three restrictions:
  1. **Pre-authorized addresses only.** Without custom SMTP, Auth "will refuse to deliver messages to addresses that are not
     part of the project's team"; others fail with "Email address not authorized."
  2. **Rate limit.** "Currently this value is set to 2 messages per hour." Same on every plan; upgrading does not raise it.
     Custom SMTP or the Send Email hook raise it, "Both work on the Free Plan."
  3. **No SLA** on delivery or uptime.
- Custom SMTP needs host, port, user, password and a From address. Listed providers (non-exhaustive): Resend, AWS SES,
  Postmark, Twilio SendGrid, ZeptoMail, Brevo. No provider is endorsed by us; choice is open (ADR-0009 decision 4).
- **Trap:** "When you enable custom SMTP in the Dashboard, the email rate limit changes to 30 messages per hour. When you
  enable custom SMTP with the Management API, the limit stays at 2 messages per hour until you set `rate_limit_email_sent`."
- Abuse advice on the same page: CAPTCHA is "the most effective way to control bots"; prefer OAuth/SSO or OTP; "Do not
  disable email confirmations under pressure"; set up DKIM, DMARC and SPF; keep auth and marketing mail on separate domains.

### Rate limits (rate-limits page)
| Operation | Counted by | Default |
|---|---|---|
| Emails sent by Auth | project | 2/hour built-in; configurable with custom SMTP or Send Email hook |
| Sign-ups and sign-ins (`/signup`, `/recover`, `/resend`, `/magiclink`, `/otp`, `/user`) | IP | 30 per 5 min, burst 30 (excludes anonymous sign-ins) |
| OTP / magic link, signup confirmation, password reset | user | 60 s window before a new request |
| `/verify` | IP | 30 per 5 min, burst 30 |
| `/token` (password, refresh, ID token, PKCE) | IP | 150 per 5 min, burst 30 |
| MFA challenge/verify | IP | 15 per minute, burst 30; not customizable |
| Anonymous sign-ins | IP | 30 per hour |
- IP-limited endpoints use a token bucket; exceeding returns **429** with codes such as `over_request_rate_limit` or
  `over_email_send_rate_limit`.
- IP forwarding (`Sb-Forwarded-For`) lets a server rate-limit by the end user's IP; it requires a **secret** key and must be
  explicitly enabled. Relevant only if our Netlify functions ever call Auth on a user's behalf.

### Google sign-in (auth-google page)
- Google Cloud: OAuth client type **Web application**; Authorized JavaScript origins = our site URLs; Authorized redirect
  URI = the Supabase project's callback URL (`.../auth/v1/callback`; local `http://127.0.0.1:54321/auth/v1/callback`).
- App code: `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })`. For the PKCE flow
  (server-side auth) the callback route exchanges the code with `exchangeCodeForSession(code)`, and `redirectTo` "should be
  added to your redirect allow list". With the server flow the PKCE code verifier is stored in a cookie; if that
  `Set-Cookie` does not reach the browser, the exchange fails.

## Limitations
- The 2/hour figure is described as one that "can change without notice"; re-check before relying on it.
- We did not read the "Change Auth rate limits", "Redirect URLs", CAPTCHA or Send Email hook pages this session.
- Whether Google sign-in counts against the sign-in IP bucket was not stated on the pages read.

## How this applies to the Observatory
1. Until SMTP is chosen (deferred to step 11), only team-member addresses can receive mail, at 2 per hour. Do not test
   sign-up loops against the hosted project; use the local stack (`supabase start`) and its test mail catcher (unverified
   name of the local mail UI; check the CLI output).
2. Configure SMTP in the **Dashboard** (gets 30/hour) or, if via API, set `rate_limit_email_sent` explicitly. Record which.
3. Offer Google sign-in as the primary path (no email cost) and email magic link as the fallback. Magic link also helps
   WCAG 3.3.8 Accessible Authentication (see knowledge/qa-accessibility-engineer/docs/02-axe-and-wcag22.md).
4. Redirect allow list: production URL and `http://localhost:8888` (netlify dev default port, unverified) only. Deploy
   previews are off for `agent/*` (ADR-0009), so no wildcard preview URL is needed now.
5. UI must show a clear message on 429 (supabase-auth skill step 8), not a silent failure.
