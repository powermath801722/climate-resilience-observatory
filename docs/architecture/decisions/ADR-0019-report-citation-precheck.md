# ADR-0019: Citations in agent research reports are pre-checked inside the worker; `verify_citations.py` in CI stays the only authoritative check; the app never dispatches workflows

- Status: proposed (2026-12-10, Rowan); Wave 4 (2026-12-10) adds the CI hardening rule in item 2 (Vera S8,
  approval-flow row). Reviewers: Vera, Kai. Owner decision G (Crossref contact address) stays open.

## Context
- `docs/BUILD-PLAN.md` 12B item 3 wants citations checked in research reports. The checker is Python
  (`scripts/verify_citations.py`) and runs in CI from the base branch (`citations.yml`, exists).
- Nico (W1-T5 row 9) offered a TypeScript port inside `agent-step-background`, or a `workflow_dispatch` to Actions.
- The agent token is limited to Contents and Pull requests, without Actions or Workflows (ADR-0001, ADR-0009). The
  permission needed to call the `workflow_dispatch` endpoint is **not verified** (`platform-limits.md` §4).
- Anything a report changes in the repository reaches `main` only as a PR, where CI runs the real checker.

## Decision
1. The worker runs a **pre-check**, not a port: every `[source-id]` in a draft must exist in the `sources` mirror
   (database lookup), and any new DOI is resolved with the worker's existing read-only Crossref or OpenAlex tool
   (research-pipeline.md §4 step 2). Results are stored with the draft artifact as `citation_precheck` and shown to the
   reviewer.
2. The authoritative check remains `verify_citations.py` in CI on the PR. Two implementations of the full rules are not
   maintained. Every checker CI runs on a PR (`verify_citations.py`, the allow-list check, the secret scan) runs from the
   **base branch's** copy, with `python3 -I`, in a job with `permissions: contents: read` and no secrets (Vera S8; gate:
   before `ci.yml` is written). `citations.yml` already uses `contents: read` (Vera checked, 2026-12-10).
3. The app never calls `workflow_dispatch`; the agent token gains no Actions permission.
4. Crossref contact: the worker reads `CROSSREF_MAILTO` from Netlify function configuration, empty by default (public
   pool, 1 request per second, sequential). No address is committed (decision G open).

## Consequences
- Fast feedback inside the job; the PR may still fail CI on a rule the pre-check does not cover (stated in the UI).
- No change to a security boundary.
- Tests (none has run; Crossref `[mock]`): unknown id flagged; DOI not found flagged; empty `CROSSREF_MAILTO` sends no
  `mailto`.

## Alternatives
- TypeScript port of the full checker: two codebases drift; a divergence would be a silent gap. Rejected.
- `workflow_dispatch` from the app: needs a broader token (Actions permission, unverified), which widens what a leaked
  token can do. Escalation item, not adopted.

## Sources (retrieved 2026-12-10)
- ADR-0001, ADR-0009; `research-pipeline.md` §4; `platform-limits.md` §4; `docs/plans/design-review/netlify-engineer.md` §1
  row 9; `docs/plans/design-review/data-pipeline-engineer.md` §11
- `docs/security/design-review-security-review-2026-12-10.md` §5 approval-flow row, S8 (Vera, Wave 3)
