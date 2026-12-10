---
title: GitHub Git Data API sequence for an agent pull request
agent: agent-console-engineer
sources:
  - {url: "https://docs.github.com/en/rest/git/refs", retrieved: "2026-12-10", institution: "GitHub (API version 2026-03-10 shown on page)"}
  - {url: "https://docs.github.com/en/rest/git/blobs", retrieved: "2026-12-10", institution: "GitHub"}
  - {url: "https://docs.github.com/en/rest/git/trees", retrieved: "2026-12-10", institution: "GitHub"}
  - {url: "https://docs.github.com/en/rest/git/commits", retrieved: "2026-12-10", institution: "GitHub"}
  - {url: "https://docs.github.com/en/rest/pulls/pulls", retrieved: "2026-12-10", institution: "GitHub"}
summary: get ref -> create blobs -> create tree WITH base_tree -> create commit (parent = base) -> create ref refs/heads/agent/<id> -> create PR. Contents (write) covers git objects and refs; Pull requests (write) covers the PR; workflow files additionally need Workflows (write), which we never grant.
related: [methods/01-proposal-to-pr.md, examples/01-pr-flow-mocked.mjs, docs/architecture/decisions/ADR-0001-pr-based-change-approval.md, .claude/skills/github-pr-flow/SKILL.md, docs/architecture/security-architecture.md §5 §6]
---

# Git Data API sequence

All examples on the pages carry headers `Accept: application/vnd.github+json`, `Authorization: Bearer <TOKEN>` and
`X-GitHub-Api-Version: 2026-03-10` (the version shown on the pages read 2026-12-10).

| Step | Endpoint | Fine-grained permission (docs) | Key facts (docs) | Success |
|---|---|---|---|---|
| 1 | `GET /repos/{o}/{r}/git/ref/heads/main` | Contents (read) | `:ref` formatted `heads/<branch>`; 404 if no match | 200, `object.sha` |
| 1b | `GET /repos/{o}/{r}/git/commits/{sha}` | Contents (read) | gives `tree.sha` of the base commit | 200 |
| 2 | `POST /repos/{o}/{r}/git/blobs` | Contents (write) | body `content`, `encoding` `utf-8` (default) or `base64` | 201, `sha` |
| 3 | `POST /repos/{o}/{r}/git/trees` | Contents (write) | `tree[]` of `path`, `mode`, `type`, `sha` or `content`; `base_tree` | 201, `sha` |
| 4 | `POST /repos/{o}/{r}/git/commits` | Contents (write) | `message`, `tree` required; `parents` array | 201, `sha` |
| 5 | `POST /repos/{o}/{r}/git/refs` | Contents (write), or Contents + **Workflows** (write) | `ref` must start with `refs` and have at least two slashes; cannot create refs in an empty repository | 201 |
| 6 | `POST /repos/{o}/{r}/pulls` | Pull requests (write) | `head`, `base` required; `title` unless `issue`; `body`, `draft` | 201 |

## Details that matter (quoted or paraphrased from the pages)
- **`base_tree`:** "If not provided, GitHub will create a new Git tree object from only the entries defined in the `tree`
  parameter. If you create a new commit pointing to such a tree, then all files which were a part of the parent commit's
  tree and were not defined in the `tree` parameter will be listed as deleted by the new commit." Always pass it.
- **Tree modes:** `100644` file, `100755` executable, `040000` subdirectory, `160000` submodule, `120000` symlink. We allow
  only `100644` with `type: blob` (security §5).
- **Deleting a file:** a tree entry with `sha: null` deletes it; "Returns an error if you try to delete a file that does not
  exist." Using both `sha` and `content` in one entry is an error.
- **Commit `parents`:** "If omitted or empty, the commit will be written as a root commit." Always one parent:
  `base_commit_sha`. Author defaults to the authenticated user.
- **Update ref** `PATCH /git/refs/{ref}` has `force` default `false` ("make sure you're not overwriting work"). We never send
  `force: true`.
- **Status codes:** create-ref and create-commit list `409 Conflict` and `422 Validation failed, or the endpoint has been
  spammed`. The pages do not say that 422 on create-ref means "branch exists"; ADR-0001/T10 treat it that way. Treat any
  422 as "stop, do not retry, record `last_error`", which is safe whatever the cause.
- **Pull request:** "Creating content too quickly using this endpoint may result in secondary rate limiting." Serialise.
  Opening a PR in a public repo needs write access to the head branch.
- **Blob size:** the get-blob endpoint supports blobs up to 100 MB; no create-blob size limit was stated. Our own limit is
  200 KB per file (security §5).
- **Recursive get-tree** is limited to 100,000 entries / 7 MB (`truncated: true` beyond).

## Token (ADR-0001, ADR-0009, security §6)
Fine-grained PAT, this one repository only ("Only select repositories"), Contents read/write + Pull requests read/write,
**no Workflows, Actions or Administration**, expiry set. Because create-ref lists "Contents (write) and Workflows (write)"
as the alternative permission set for workflow changes, a commit touching `.github/workflows/**` should be refused by
GitHub for our token (security T5). Not tested live.

## Limitations
- Not verified: whether a PR opened with a PAT triggers `pull_request` workflows (platform-limits.md §4 lists it as
  unverified); exact secondary-rate-limit thresholds; the precise 422 message for an existing ref.
- The GitHub pages were read through a scraping service; examples and code tabs may be partially missing.

## How this applies to the Observatory
`netlify/functions/_lib/github.ts` implements exactly steps 1-6, in that order, with the allow-list check before step 2
and again in CI (`allowlist-check`). See methods/01 and the mocked walk-through in examples/01.
