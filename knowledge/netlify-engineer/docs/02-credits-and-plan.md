---
title: Netlify credits on the Free plan
agent: netlify-engineer
sources:
  - {url: "https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/", retrieved: "2026-12-10", institution: "Netlify (search excerpt)"}
  - {url: "https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/", retrieved: "2026-12-10", institution: "Netlify (search excerpt)"}
  - {url: "https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/billing-faq-for-credit-based-plans/", retrieved: "2026-12-10", institution: "Netlify (search excerpt)"}
  - {url: "https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/monitor-usage-for-credit-based-plans/", retrieved: "2026-12-10", institution: "Netlify (search excerpt)"}
  - {url: "https://www.netlify.com/pricing/", retrieved: "2026-12-10", institution: "Netlify (via docs/architecture/platform-limits.md \u00a71; not re-read here)"}
summary: Free = 300 credits/month, hard limit, no auto recharge. A successful production deploy costs 15 credits; deploy previews, branch deploys, failed deploys and rollbacks cost 0. Compute 10 credits/GB-hour, bandwidth 20/GB, web requests 2 per 10,000. Overrun pauses every project on the account.
related: [docs/architecture/platform-limits.md §1, docs/architecture/deployment-architecture.md §5, methods/02-credit-budget.md]
---

# Credits (Free plan)

## What the documentation says (read 2026-12-10)
| Meter | Credits |
|---|---|
| Production deploy | 15 per successful production deploy ("build minutes no longer calculated") |
| Deploy Previews or branch deploys | 0 |
| Failed deploys; rolling back to a previous production deploy | 0 ("does not consume credits") |
| Compute (functions, scheduled, background, agent runners, database) | 10 per GB-hour (3 per GB-hour for Netlify Server) |
| Bandwidth | 20 per GB |
| Web requests (incl. function invocations, redirects) | 2 per 10,000 |
| AI inference (Netlify AI features) | 180 per US$1 |
| Forms submissions | free |
- "The Free plan includes 300 credits/month with a hard limit and no auto recharge option."
- Usage emails and in-app notifications at 50 %, 75 % and 100 % of the monthly allotment; dashboard path
  **Usage & billing > Credit usage breakdown**.
- If a project is locked to an older production deploy, "only published production deploys will still cost 15 credits".
- Overrun (pricing page, via platform-limits.md): the site pauses until the next cycle, and "if one project exceeds its
  limits, all projects on your account will be paused".

## Our arithmetic (not Netlify statements)
- 20 production deploys = 300 credits = the whole month.
- One 15-min background run at 1024 MB = 0.25 GB-h = 2.5 credits; at 512 MB = 1.25 credits (if memory can be lowered).
- 100,000 web requests = 20 credits.

## Limitations
- Excerpts came from search results of the docs pages; the full pages were not scraped. The pricing page itself was not
  re-read this session.
- How Netlify rounds GB-hours (per invocation, per ms) was not found.

## How this applies to the Observatory
Production deploys dominate. Every merge to `main` is a deploy (deployment-architecture.md §2), so agent PRs should be
batched (ADR-0001 consequences) and the PR body states the expected credit impact. Monthly ledger: methods/02.
