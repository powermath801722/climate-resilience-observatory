---
title: GitHub fine-grained personal access tokens - scoping, permissions per endpoint, and the agent-PR token
agent: security-engineer
sources:
  - url: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
    retrieved: 2026-12-10
    institution: GitHub Docs
  - repo: docs/architecture/platform-limits.md (section 4, GitHub REST permission rows, verified 2026-12-10), docs/architecture/decisions/ADR-0001-pr-based-change-approval.md, docs/architecture/decisions/ADR-0009-owner-decisions-2026-12-10.md, docs/architecture/security-architecture.md
summary: What a fine-grained PAT can and cannot be limited to, the exact repository permissions the PR creator needs, and
  the residual risks of using the owner's own token.
related: [knowledge/security-engineer/methods/permission-audit.md, .claude/skills/github-pr-flow/SKILL.md]
---

# Fine-grained personal access tokens

## From the GitHub page (retrieved 2026-12-10)

- A token "has the same capabilities ... that the owner of the token has", further limited by its permissions; it cannot
  grant more than the owner has. Fine-grained and classic tokens are tied to the user and become inactive if the user
  loses access.
- GitHub recommends fine-grained tokens over classic. Fine-grained: limited to one resource owner (user or organisation);
  can be limited to specific repositories; granted specific permissions; organisation owners can require approval.
- "Under **Repository access** ... Tokens always include read-only access to all public repositories on GitHub." Choose
  "Only select repositories" and the minimal permissions; each REST endpoint's reference page states which permission it
  needs.
- Expiration is chosen at creation; "Infinite lifetimes are allowed" but may be blocked by an organisation policy.
  GitHub removes tokens unused for a year and "highly recommend[s] adding an expiration".
- Limit of 50 fine-grained tokens per user. "For long-lived integrations, you should use a GitHub App."
- Gaps versus classic tokens include: contributing to repos where the user is an outside collaborator, multiple
  organisations at once, Packages, the Checks API, user-owned Projects.

## Permissions the PR creator needs (platform-limits.md §4, from each endpoint's reference page)

| Call | Permission |
|---|---|
| `POST git/blobs`, `POST git/trees`, `POST git/commits` | Contents: write |
| `POST git/refs`, `PATCH git/refs/{ref}` | Contents: write; Contents **and Workflows** write when workflow files change |
| `POST pulls` | Pull requests: write |

Decision (ADR-0001 item 3, ADR-0009 item 1): the owner's fine-grained PAT, this repository only, Contents RW + Pull
requests RW, **no Workflows, Actions or Administration**, with expiry. Without Workflows, GitHub itself refuses ref
updates that change workflow files (security-architecture.md T5).

## Residual risks

1. The token acts as the owner: PR author = approver, so "required approving review" cannot be satisfied by the same
   person (ADR-0009); CI and the ruleset are the enforced gate, and the ruleset is not enabled yet (STATUS.md D).
2. Read access to all public repositories is always included; it adds no write capability, and since this repository is
   public (ADR-0009) it exposes nothing that is not already public.
3. Contents write on this repository covers every non-workflow path: the server-side allow-list (security-architecture.md
   §5) is the only path restriction.
4. Expiry causes outages if not rotated; record the expiry date in the secrets inventory.
5. A GitHub App gives a bot identity and short-lived installation tokens (security-architecture.md §6); move before
   enabling required reviews.

## Not verified

The permission needed for `workflow_dispatch`; whether PRs opened with a PAT trigger `pull_request` workflows
(platform-limits.md "Not verified").
