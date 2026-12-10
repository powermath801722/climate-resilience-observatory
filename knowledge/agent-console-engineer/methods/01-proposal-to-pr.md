---
title: From approved change proposal to agent/* pull request (how WE do it)
agent: agent-console-engineer
sources:
  - {url: "https://docs.github.com/en/rest/git/trees", retrieved: "2026-12-10", institution: "GitHub"}
  - {url: "https://docs.github.com/en/rest/git/refs", retrieved: "2026-12-10", institution: "GitHub"}
  - {url: "https://docs.github.com/en/rest/pulls/pulls", retrieved: "2026-12-10", institution: "GitHub"}
summary: Approve atomically, re-run the allow-list, then one serialised background job walks the six Git Data calls with base_tree, never force-updates, and records every step in audit_log.
related: [docs/03-github-git-data-api.md, examples/01-pr-flow-mocked.mjs, docs/architecture/security-architecture.md §3 T5 T10 T11 §5, .claude/skills/github-pr-flow/SKILL.md]
---

# Proposal -> PR

1. **Approve (sync function `proposals-approve`).** Authenticate and require `super_admin` (knowledge/supabase-auth-engineer
   methods/01); check `proposals_enabled`. Then one statement:
   `update change_proposals set status='approved', approved_by=$uid, approved_at=now() where id=$id and status='pending_review' returning id`.
   Zero rows -> 409 "already handled" (T10). Enqueue the PR job; return 202.
2. **Re-validate (background `proposal-pr-background`).** Load the proposal; run `allowlist.ts` again (authoritative):
   deny wins (`.github/**`, `netlify.toml`, `netlify/**`, `supabase/**`, `pipeline/**`, `package.json`, lockfiles,
   `public/sw.js`, env files), no `..`, no absolute paths, no leading `/`, <= 20 files, <= 200 KB each, UTF-8 text only,
   operation `add`/`modify`/`delete`. Any failure -> `failed` with reason; no GitHub call made.
3. **Base.** Use the stored `base_commit_sha` (T11). `GET git/commits/{base}` to read its `tree.sha`. If you also read
   `heads/main`, only record whether main moved; do not rebase silently.
4. **Blobs.** One `POST git/blobs` per added/modified file, `encoding: utf-8`. Deletions get no blob.
5. **Tree.** `POST git/trees` with `base_tree` = base tree sha and entries `{path, mode:'100644', type:'blob', sha}`;
   deletions `{path, mode:'100644', type:'blob', sha:null}`. A unit test asserts `base_tree` is present (ADR-0001).
6. **Commit.** `POST git/commits` with `parents: [base_commit_sha]`, message `agent(<agent-id>): <title> [proposal <id>]`.
7. **Branch.** `POST git/refs` `refs/heads/agent/<proposal-id>` at the new commit. Any 409/422 -> stop, status `failed`,
   `last_error` = status + message; do not retry with a new name, never `PATCH ... force:true`.
8. **PR.** `POST pulls` `{head: 'agent/<id>', base: 'main', title, body}`; body lists proposal id, agent, model id, job id,
   sources touched, rationale, expected Netlify credit impact (one production deploy = 15 credits when merged).
9. **Record.** `github_branch`, `github_pr_number`, `github_pr_url`, status `pr_open`; every step -> `audit_log`
   (`pr.create` etc.). Process one PR job at a time (secondary rate limits).
10. **Gate.** CI on the PR (no secrets), ruleset on `main`, human merge. The app never merges.

Failure handling: a step that fails after a blob/tree/commit was created leaves only unreferenced objects; that is harmless.
A failure after the ref exists leaves a branch without a PR: the retry path must detect `agent/<id>` exists and create only
the PR, never a second branch (idempotency).
