# ADR-0009: Project owner decisions, 2026-12-10

- Status: accepted (the project owner approved the recommendations with "go")

## Context
`system-architecture.md` listed eleven decisions for the project owner. Six were recommended for decision now; five were deferred
to the step that needs them.

## Decision
| # | Question | Decision |
|---|---|---|
| 1 | GitHub identity for agent pull requests | The owner's fine-grained token for now (this repository only; Contents and Pull requests read/write; no Workflows permission). Revisit a GitHub App if required reviews are wanted. |
| 2 | Repository visibility | Public. Nothing secret is ever committed; CI and Actions minutes are free for public repositories. |
| 3 | Netlify preview builds | Off for agent-written branches (`agent/*`), so previews never run with production keys on the Free plan. |
| 4 | Email provider for sign-up and reset | Deferred to step 11. Supabase's built-in sender allows 2 emails per hour. |
| 5 | Spending caps | Anthropic Console monthly limit of $10 to start; Netlify stays on Free (300 credits hard cap). |
| 6 | Model per agent tier | ADR-0005 accepted: Opus 5.5 for leads, auditors and anything that writes code; Sonnet 5.5 for research and engineering; Haiku 5.5 for metadata, extraction and link checks. |

Deferred: when to move Supabase to Pro; host for large map tiles; chart library licence; agent path allow-list (step 12B);
agent transcript retention (step 12B).

## Consequences
- Agent pull requests are authored by the owner's identity, so GitHub "required reviews" cannot be satisfied by the same person;
  CI checks are the enforced gate instead.
- The $10 cap bounds Agents-page experiments; raise it deliberately, not reactively.

## Correction (2026-12-10, step 8)
Decision 3 ("previews off for `agent/*` branches") cannot be configured as written: Netlify's documented setting turns Deploy
Previews off for all pull requests, not per branch (`knowledge/netlify-engineer/docs/03-*`). To keep the intent (no preview
build ever runs agent code with production keys), the setting is: **Deploy Previews off for all pull requests**. Revisit if
Netlify adds per-branch control or the project moves to a plan with deploy-context-scoped secrets.
