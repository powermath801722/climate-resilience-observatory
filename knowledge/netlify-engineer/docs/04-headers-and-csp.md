---
title: Security headers and Content Security Policy on Netlify
agent: netlify-engineer
sources:
  - {url: "https://docs.netlify.com/manage/routing/headers/", retrieved: "2026-12-10", institution: "Netlify"}
  - {url: "https://docs.netlify.com/manage/security/content-security-policy/", retrieved: "2026-12-10", institution: "Netlify"}
  - {url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security", retrieved: "2026-12-10", institution: "MDN"}
  - {url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy", retrieved: "2026-12-10", institution: "MDN (syntax section)"}
  - {url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options", retrieved: "2026-12-10", institution: "MDN (page summary)"}
  - {url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy", retrieved: "2026-12-10", institution: "MDN (page summary)"}
summary: _headers syntax and limits, Netlify's CSP rollout advice (start with Report-Only), and the five headers our check script requires - CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy - plus X-Frame-Options from deployment-architecture.md.
related: [examples/01-check-headers.mjs, examples/sample-headers.txt, docs/architecture/deployment-architecture.md §4, docs/architecture/security-architecture.md T12, docs/01-functions-types-and-limits.md]
---

# Headers and CSP

## Netlify `_headers` rules (headers page, read 2026-12-10)
- `_headers` is a plain text file in the **publish directory**: a path line, then indented `Name: value` lines; `#` lines
  are comments; names are case-insensitive; `*` wildcards and `:placeholder` segments allowed (not in the same segment).
- Repeating a name in `_headers` creates a multi-value header joined with commas (RFC 7230). In `netlify.toml` use
  `[[headers]] for = "/*"` with `[headers.values]`.
- Headers are global for all deploy contexts (workaround: copy a context-specific file in the build command).
- Custom headers are ignored for `Accept-Ranges, Age, Allow, Alt-Svc, Connection, Content-Encoding, Content-Length,
  Content-Range, Date, Location, Server, Set-Cookie (may be overridden), Trailer, Transfer-Encoding, Upgrade`.
- They do not apply to function or proxied responses (docs/01).

## CSP (Netlify CSP page, read 2026-12-10)
- `Content-Security-Policy` enforces; `Content-Security-Policy-Report-Only` is a dry run that reports without blocking.
- Netlify's suggested starter (Report-Only): `default-src 'none'; script-src 'self'; connect-src 'self'; img-src 'self';
  style-src 'self';base-uri 'self';form-action 'self'`.
- Nonces for scripts via an Edge Function, packaged as the Content Security Policy extension or the
  `@netlify/plugin-csp-nonce` build plugin; test with Google's CSP Evaluator.

## The other headers (MDN, read 2026-12-10)
- **HSTS** `Strict-Transport-Security: max-age=<seconds>[; includeSubDomains][; preload]`. Sent over HTTPS only;
  `preload` requires `max-age` >= 31536000 and `includeSubDomains`. MDN's example: `max-age=63072000; includeSubDomains;
  preload`. Caution: `includeSubDomains` binds every subdomain; on a `*.netlify.app` subdomain we do not control siblings,
  so start without `preload`.
- **X-Content-Type-Options** `nosniff`: blocks script/style if the MIME type is wrong and disables sniffing.
- **Referrer-Policy**: controls how much referrer is sent; directives include `no-referrer`, `same-origin`, `strict-origin`,
  `strict-origin-when-cross-origin` and others. We use `strict-origin-when-cross-origin` (deployment-architecture.md §4).
  Whether it is the browser default was not confirmed.
- **Permissions-Policy** `<directive>=<allowlist>, ...`; an empty allowlist `()`, e.g. `geolocation=()`, means "The feature is disabled in top-level and nested browsing
  contexts"; `*` and `()` may only be used on their own. Which
  features the map needs (geolocation "near me"?) is a product decision (open-questions.md).

## Observatory policy (deployment-architecture.md §4, security T12)
- CSP `connect-src` limited to `'self'` and the Supabase project origin (`https://<ref>.supabase.co`, plus `wss://` for
  Realtime if used); Anthropic is never called from the browser. Map tiles/PMTiles hosts must be added explicitly when
  chosen (ADR-0003). `frame-ancestors 'none'` alongside `X-Frame-Options: DENY`.
- Roll out as Report-Only first, then enforce after a clean week of reports (our process, methods/01).
- The checker in `examples/01-check-headers.mjs` fails a `_headers` file that lacks any required header or uses an unsafe
  CSP source (`'unsafe-inline'` in `script-src`, `*` in `connect-src`).
