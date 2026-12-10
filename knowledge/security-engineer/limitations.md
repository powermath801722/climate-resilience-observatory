# Limitations (security-engineer)

1. **No web access** (roster `web_policy: none`). Facts from OWASP, GitHub, Supabase and Netlify are as fetched on
   2026-12-10. Some were read only as page summaries (OWASP LLM01, Supabase RLS); quotations from those pages need a
   re-fetch through another agent.
2. **Not fetched:** Netlify headers and `_headers` docs; OWASP Top 10:2025 category pages (titles only); Supabase
   leaked-key rotation guide; GitHub rulesets page (its facts are in platform-limits.md from step 5B).
3. **Guard is heuristic for shells** and does not cover a plain main session, reads, or anything before workspace trust
   (`docs/guard-hook-and-limits.md`, demonstrated in the example output).
4. **Nothing is built yet.** Controls for the app (RLS, allow-list, secret scan, CSP, rate limits) exist only as designs;
   a review now can check designs and the agent-team controls only.
5. **Platform settings are invisible to CI** (Netlify preview policy, Supabase legacy-key status, GitHub ruleset, PAT
   expiry); they need owner evidence.
6. **Vera's own write paths exclude the threat model she owns** (`docs/architecture/security-architecture.md`).
7. **Reviewed only by the owner** (monthly sample), so errors in Vera's sign-offs have one check.
