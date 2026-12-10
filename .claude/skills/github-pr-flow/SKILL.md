---
name: github-pr-flow
description: "Turn an approved change proposal into an agent/* branch, commit and pull request through the GitHub Git Data API, never a direct commit to main, with CI as the gate and a human merge. Apply to the PR creator, the token, rulesets and CI gate."
---

# GitHub PR flow

## Purpose
Implement ADR-0001 and ADR-0009: approval in the app opens a pull request on `agent/<proposal-id>`; CI must pass and a
human merges; Netlify deploys `main`. Nothing in the app ever commits to `main`.

## When to use
- Writing `netlify/functions/proposal-pr-background.mts`, `proposals-approve.mts` or `_lib/github.ts`, `_lib/allowlist.ts`.
- Changing token permissions, the `main` ruleset, required checks or the `allowlist-check` CI job.
- Investigating a failed, duplicated or stale agent PR.

## Inputs
- An approved `change_proposals` row: files, diff, rationale, `base_commit_sha`, server `allowlist_check` result.
- `GITHUB_TOKEN_AGENT`: fine-grained token, this repository only, Contents and Pull requests read/write, **no Workflows,
  Actions or Administration**, expiry set. Stored only as a Netlify function env var.
- The path allow-list and deny-list in security-architecture.md §5 (human to confirm at step 12B).

## Procedure
1. Approval: in one SQL statement move `pending_review -> approved` with a `WHERE status='pending_review'` guard, so a double
   click cannot create two PRs (T10). Check `proposals_enabled` and the `super_admin` role server-side first.
2. Re-validate paths and sizes in `allowlist.ts` (authoritative): deny wins; max 20 files, 200 KB per file, no binaries,
   symlinks, submodules or executable modes (tree mode `100644` only), no `..` or absolute paths.
3. Create the change with the Git Data API, in order: `GET ref heads/main` -> `POST git/blobs` per file -> `POST git/trees`
   **with `base_tree`** (omitting it deletes every unlisted file) -> `POST git/commits` with parent = `base_commit_sha` ->
   `POST git/refs` `refs/heads/agent/<proposal-id>` -> `POST pulls` with base `main`.
4. PR body: proposal id, agent, model id, job id, sources touched, rationale. Store branch, PR number and URL on the proposal,
   status `pr_open`.
5. Never force-update refs. A 422 on create-ref means the branch exists: stop, do not overwrite. If `main` moved, let GitHub
   show the PR as behind and CI re-run (T11).
6. Serialise PR creation (one at a time) to avoid secondary rate limits; write every step to `audit_log`.
7. Gate: ruleset on `main` requires a PR and passing status checks (build, typecheck, unit, pgTAP, Playwright + axe,
   `allowlist-check` run from `main`'s copy of the list, secret scan, data contract tests), blocks force push and deletion,
   empty bypass list. The token identity is not a bypass actor.
8. A human reviews and merges on GitHub. Because the owner's token authors the PRs, required approving reviews cannot be met
   by the same person; CI is the enforced gate (ADR-0009).
9. Engineering agents in Claude Code follow the same principle: never force-push; never commit secrets; follow CLAUDE.md for
   what goes on `main` versus a PR.

## Quality bar
- Every merged agent change has a PR, a green CI run and a human merger in GitHub history.
- A test proves `base_tree` is always passed (no file deletions outside the proposal).
- Changes to `.github/**` are impossible with the token: GitHub refuses workflow edits without Workflows permission.

## Common failure modes
- Granting Workflows "to make it work"; that lets agent code alter CI.
- Validating the allow-list only at proposal time; it must run again at approval and in CI.
- Assuming PRs opened with a PAT trigger `pull_request` workflows; not verified (platform-limits.md §4); confirm on the
  first real PR and record the result.
- Retrying a failed PR job with force-updated refs.

## Validate
- Unit tests for `allowlist.ts` (allowed, denied, oversize, `..`, mode) and the Git Data call sequence against recorded
  responses (label as mocks).
- One end-to-end run against the real repository creating a throwaway `agent/test-*` PR; show the PR URL and CI result, then
  close it and delete the branch.
- Reviewer: security-engineer.

## Knowledge
- docs/architecture/decisions/ADR-0001-pr-based-change-approval.md, ADR-0009-owner-decisions-2026-12-10.md
- docs/architecture/security-architecture.md §3-§6, docs/architecture/deployment-architecture.md §2
- docs/architecture/platform-limits.md §4, docs/architecture/data-architecture.md (change_proposals, audit_log)
- knowledge/security-engineer/, knowledge/agent-console-engineer/ (step 8)
- https://docs.github.com/en/rest/git/trees
- https://docs.github.com/en/rest/git/refs
- https://docs.github.com/en/rest/pulls/pulls
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
