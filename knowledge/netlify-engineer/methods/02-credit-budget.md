---
title: Monthly credit budget and ledger for the Free plan
agent: netlify-engineer
sources:
  - {url: "https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/billing-faq-for-credit-based-plans/", retrieved: "2026-12-10", institution: "Netlify (search excerpt)"}
  - {url: "https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/monitor-usage-for-credit-based-plans/", retrieved: "2026-12-10", institution: "Netlify (search excerpt)"}
summary: A simple planning split of the 300 monthly credits and the weekly ledger Nico reports, so the account never hits the hard cap that pauses every project.
related: [docs/02-credits-and-plan.md, docs/architecture/deployment-architecture.md §5, docs/architecture/decisions/ADR-0001-pr-based-change-approval.md]
---

# Credit budget (how WE plan it)

Rates (docs/02): production deploy 15; compute 10 per GB-hour; bandwidth 20 per GB; web requests 2 per 10,000; previews,
failed deploys and rollbacks 0.

## Planning split (a proposal, not a Netlify rule; owner may change it)
| Use | Credits | Equivalent |
|---|---|---|
| Production deploys | 180 | 12 merges to `main` |
| Agent background compute | 60 | 24 x 15-min steps at 1024 MB (2.5 each) |
| Bandwidth + web requests | 30 | e.g. 1 GB (20) + 50,000 requests (10) |
| Reserve (never planned) | 30 | buffer before the 100 % cap |

## Ledger (weekly, and before any batch of merges)
1. Read **Usage & billing > Credit usage breakdown** (team dashboard). Record date, total used, by meter.
2. Compare with the plan; if projected month-end > 270, tell the orchestrator: batch merges, pause agent jobs (kill
   switch), or ask the owner about Personal ($9/month, 1,000 credits; deployment-architecture.md §5).
3. Netlify emails at 50/75/100 %; at 75 % before day 20, stop non-urgent merges.
4. Report the ledger line in the hand-off for docs/STATUS.md.

Limitation: ledger accuracy depends on Netlify's dashboard; rounding rules for GB-hours were not found in the docs read.
