# ADR-0001: Agent code changes are approved in-app and delivered only as GitHub pull requests

- Status: accepted (proposed by architecture agent, 2026-12-10; human to confirm)
- Amended by: [ADR-0016](ADR-0016-proposal-integrity.md) (proposed 2026-12-10: immutable proposals, `diff_sha256` bound approval) and [ADR-0012](ADR-0012-kill-switch-env-before-auth.md) (kill-switch checks before ref and PR). Until ADR-0016 is accepted, this ADR stands unchanged.
- Deciders: super_admin

## Context
Agents on the Agents page can propose edits (dossiers, evidence CSV/JSON, prompts, content, later code). The product requirement
is that an approval in the app must never commit directly to `main`; CI must pass and a human merges; Netlify deploys `main`.
GitHub's Git Data API lets a server create a branch, blobs, a tree, a commit and a pull request with a fine-grained token that has
Contents (write) and Pull requests (write); changing workflow files additionally requires Workflows (write). Rulesets can require
a pull request and passing status checks before merge, and block force pushes and deletions.

## Decision
1. Agents write `change_proposals` rows (files, diff, rationale, `base_commit_sha`); no GitHub call happens at proposal time.
2. On approval, a Netlify background function re-validates the path allow-list and size caps, then:
   `GET ref heads/main` -> `POST git/blobs` (per file) -> `POST git/trees` with `base_tree` -> `POST git/commits` (parent = base) ->
   `POST git/refs` `refs/heads/agent/<proposal-id>` -> `POST pulls` (base `main`, body includes proposal id, agent, model id, job id,
   sources touched). Refs are never force-updated.
3. Token: fine-grained PAT limited to this one repository with Contents RW + Pull requests RW, **without** Workflows, Actions or
   Administration; expiry set. Migrate to a GitHub App when a separate bot identity is needed.
4. Ruleset on `main`: require PR; required status checks; block force pushes and deletions; bypass list empty.
5. Every step is written to `audit_log`.

## Consequences
- Production changes always have a reviewable diff, CI evidence and a human merge.
- Omitting `base_tree` would delete unlisted files; the implementation must always pass `base_tree` and test this.
- With a PAT the PR author is the human, so "required approving reviews" by that same person cannot be used; see open decision.
- PR creation can hit GitHub secondary rate limits if done in bursts; proposals are serialised.
- Each merge triggers a production deploy (15 Netlify credits), which argues for batching small proposals.

## Alternatives considered
- Direct commit to `main` from the app: rejected by requirement and risk.
- Contents API (`PUT /repos/{o}/{r}/contents/{path}`) one file per commit: simpler but one commit per file and noisier history; acceptable fallback.
- Patch files attached to an issue for a human to apply: safest, but manual and slow.

## Sources (retrieved 2026-12-10)
- https://docs.github.com/en/rest/git/refs
- https://docs.github.com/en/rest/git/blobs
- https://docs.github.com/en/rest/git/trees
- https://docs.github.com/en/rest/git/commits
- https://docs.github.com/en/rest/pulls/pulls
- https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
- https://www.netlify.com/pricing/
