---
title: Checklist for any netlify.toml, _headers, function-config or deploy-setting change
agent: netlify-engineer
sources:
  - {url: "https://docs.netlify.com/manage/routing/headers/", retrieved: "2026-12-10", institution: "Netlify"}
  - {url: "https://docs.netlify.com/build/environment-variables/overview/", retrieved: "2026-12-10", institution: "Netlify"}
  - {url: "https://docs.netlify.com/deploy/deploy-types/deploy-previews/", retrieved: "2026-12-10", institution: "Netlify"}
summary: Ten checks Nico runs before handing a deploy-config change to review, so that no change leaks a secret, breaks a limit, loosens headers or wastes credits.
related: [docs/01-functions-types-and-limits.md, docs/03-env-vars-and-deploy-previews.md, docs/04-headers-and-csp.md, examples/01-check-headers.mjs, methods/02-credit-budget.md]
---

# Config change checklist (how WE do it)

1. **Scope.** Only `netlify.toml`, `public/_headers`, `public/_redirects`, `docs/deploy/` are Nico's (guard-enforced).
   Function code changes go to Ezra or Sol via the orchestrator.
2. **Secrets.** `git diff` contains no `sb_secret_`, `sk-ant-`, `github_pat_`, `[context.*.environment]` secret values,
   or `.env` content. Secrets are set in the UI/CLI only.
3. **Function limits.** Each changed function's type matches its worst-case duration (docs/01 table). No sync function
   awaits a model call that can exceed 60 s.
4. **Headers.** Run `node knowledge/netlify-engineer/examples/01-check-headers.mjs public/_headers` and paste the output.
   Remember it checks text only; `/api/*` headers are set in function code (docs/01).
5. **CSP rollout.** New or tightened CSP ships first as `Content-Security-Policy-Report-Only` alongside the enforcing one
   (or alone, for a new directive); promote after a week without unexplained reports (Netlify CSP page: Report-Only is a
   dry run). The checker intentionally fails a file with Report-Only only.
6. **Previews.** Confirm in the UI that Deploy Previews remain disabled for new PRs (docs/03); record the check date.
7. **Env var plan limits.** Do not design on per-scope variables (Pro only); per-context values on Free are unverified.
8. **Credits.** State in the PR body: production deploys this change causes (usually 1 = 15 credits) and expected compute
   change. Check the Usage & billing page before a burst of merges (methods/02).
9. **Verify on the deployed site** after merge: fetch response headers for `/`, one static asset, and one `/api/*` route
   (e.g. browser devtools or the QA engineer's Playwright check). Record what was checked; never claim a header check
   passed from the text file alone.
10. **Rollback plan.** Netlify one-click rollback to the last good deploy (rollbacks cost 0 credits, docs/02); kill switch
    per deployment-architecture.md §6.

Reviewers: security-engineer (Vera), software-architect (Rowan).
