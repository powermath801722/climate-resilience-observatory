# ADR-0016: Change proposals are immutable, and approval is bound to the exact diff the human saw by `diff_sha256`

- Status: proposed (2026-12-10, Rowan); revised in Wave 4 (2026-12-10) for Vera's conditions S1, S4, S5, S6 and S7
  (`docs/security/design-review-security-review-2026-12-10.md`). Reviewers: Vera, Kai. Sol (supabase-auth-engineer) and
  Ezra implement at 12B.
- Amends ADR-0001 (adds checks to its steps 1-2; the PR-based flow itself is not reopened). Implements TM-F3, TM-P5, TM-P6
  (by denial, S7).

## Context
- ADR-0001 and security-architecture.md T10 guard double approval with `WHERE status='pending_review'`, but nothing ties
  the approval to the content the human reviewed, and `change_proposals` rows can be updated after insert (TM-F3).
- The repository is public: PR bodies, diffs and CI logs are public (TM-P5).
- PR status sync back to the app (`pr_open` to `merged` or `closed`) was unspecified (design review 1D item 6).
- Vera (Wave 3): `diff_sha256` hashes `files` but the UI renders `diff_text`, whose producer was unstated (S5); on Netlify
  Free the production build reads every secret, so an allow-listed code file (MDX, TS) could inline one into the public
  bundle (S1); a proposal could weaken a prompt's untrusted-data clause (S7, TM-P6).

## Decision
0. **Content model and server-rendered diff** (Vera S5; gate: step 12B, before `change_proposals` insert code is written):
   - `files[]` holds full new content only (`operation` add or modify) or a delete marker; never a patch.
   - The server computes `diff_text` at insert from the file contents at `base_commit_sha` (read with
     `GITHUB_TOKEN_AGENT`) and the new content. A model-supplied diff is never stored or shown.
   - `tests/e2e/**` accepts new files only: at insert **and** at approval the path must be absent at `base_commit_sha`;
     modify and delete under `tests/e2e/**` are rejected.
   - Test: a proposal whose supplied diff text differs from the server-computed diff is rejected (the supplied text is
     discarded and never displayed).
1. **Hash at insert.** The server computes `diff_sha256 = SHA-256(canonical JSON of {base_commit_sha, files[] sorted by
   path, each {path, operation, mode, content_sha256}})` when the proposal is inserted, after the allow-list, deny-list,
   size caps and a secret scan of the content pass.
2. **Immutable rows.** A database trigger rejects any UPDATE of `files`, `diff_text`, `diff_sha256`, `base_commit_sha`,
   `title`, `rationale` or `agent_job_id`. Status and GitHub fields change only through `security definer` RPCs.
   A correction is a new proposal.
3. **Bound approval.** The UI sends the `diff_sha256` it rendered with `POST /api/proposals/:id/approve`. After the
   ADR-0012 guard and the authoritative allow-list re-run, one statement approves:
   `UPDATE change_proposals SET status='approved', approved_by=$u, approved_at=now()
    WHERE id=$1 AND status='pending_review' AND diff_sha256=$2`. Zero rows updated means `409`, nothing invoked.
4. **PR worker re-checks** the status is `approved` and recomputes `diff_sha256` from the stored files before creating
   blobs; a mismatch fails the proposal.
5. **PR body** holds ids, paths, `diff_sha256`, agent, model id, job id and the rationale only (length-capped, secret
   scanned); never raw fetched text.
6. **Status sync by polling.** When a `super_admin` opens a proposal in `pr_open`, the server calls `GET pulls/{n}` with the
   existing token and updates `merged`/`closed`. No webhook and no new secret. The route is
   `GET /api/proposals/:id/pr-status` with the rules in ADR-0017 item 5 (Vera S6): `super_admin` only, scope `proposals`,
   PR number from the database row, only the mapped state enum stored.
7. **Allow-list by extension as well as path** (Vera S1 fix 1 and S7; gate: step 12B, before `allowlist.ts` is written;
   applied at insert, at approval and in the CI `allowlist-check`, `security-architecture.md` §5):
   - `src/content/**` may hold only `.md`, `.txt`, `.json`, `.yaml` and `.csv`. MDX, JS, TS, Svelte and JSX are denied.
   - `src/agents/prompts/**` is **denied** to proposals until owner decision 10 (prompt location, step 12B). If the owner
     later allows it: the same text-only extensions; prompts are loaded as text data, never imported as modules; the diff
     UI flags a prompt change "high risk"; a CI test checks every prompt still contains the untrusted-data clause; the
     adversarial set runs against changed prompts (TM-P6).
   - `tests/e2e/**` is never imported by the Netlify build (build config and a CI check that the production bundle graph
     contains no `tests/` path).
8. **Status and approval RPCs** follow ADR-0017 item 6 (Vera S4; gate: before the step-11 migrations): `security definer`,
   `SET search_path = ''`, `is_super_admin()` checked inside, not executable by `anon`.

## Consequences
- A time-of-check/time-of-use swap after viewing is detected; an edited proposal cannot be approved.
- Proposal status in the app can lag GitHub until someone looks; acceptable for one owner.
- The approval now binds to content the server rendered itself, not to text a model produced. GitHub's own diff before
  merge remains the second check.
- A merged allow-listed file can still be harmful if a human approves it; extension limits and server-rendered diffs
  narrow this, they do not remove it (Vera §7 residual).
- Tests (none has run; GitHub `[mock]`): hash stability across key order; approve with a stale hash gives `409`; UPDATE
  of `files` raises; worker mismatch fails; PR body contains no fetched text; supplied diff text differing from the
  server diff is rejected; a `tests/e2e/` modify is rejected at insert and at approval; `src/content/x.mdx`,
  `src/content/x.ts` and any `src/agents/prompts/**` path are rejected.

## Alternatives
- Hash `diff_text` only: a renderer change could alter text without changing content. Rejected.
- GitHub webhook for status: needs a webhook secret and a public endpoint. Rejected for the pilot.

## Sources (retrieved 2026-12-10)
- ADR-0001; `security-architecture.md` T5, T10, T11, §5; `docs/security/threat-model-2026-12-10.md` §4.5 (TM-F3, TM-P5,
  TM-P6)
- `docs/security/design-review-security-review-2026-12-10.md` S1, S4, S5, S6, S7 (Vera, Wave 3)
- `platform-limits.md` §4 (GitHub REST permissions)
