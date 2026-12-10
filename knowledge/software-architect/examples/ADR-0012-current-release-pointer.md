# ADR-0012: The current data release is defined by `data/releases/CURRENT` on `main`; the database only mirrors it

- Status: illustrative example (written as a knowledge example on 2026-12-10; not filed in `docs/architecture/decisions/`,
  not proposed to the owner)
- Deciders: would be the project owner, on Rowan's proposal, after Vera's review

## Context
Two documents name different sources of truth for which data release the app shows:
- ADR-0002 and `research-pipeline.md` §3 step 10: the pipeline uploads a bundle, upserts `dataset_versions` with status
  `candidate`, and "opens a PR that moves `data/releases/CURRENT`. A human merge makes the release current."
- `system-architecture.md` §4 flow 4: "The front end reads the release pointed to by `app_settings.current_data_release`."
If both exist and disagree, the map could show a release no human approved through a merge, or keep showing an old one
after a merge. `app_settings` is updatable through an admin RPC (data-architecture.md §5), which is a second, non-PR path
to change what the public sees. ADR-0001's principle is that production changes have a reviewable diff, CI evidence and
a human merge. Every merge to `main` costs a production deploy (15 Netlify credits, platform-limits.md), which argues for
releases being infrequent and batched.

## Decision
1. `data/releases/CURRENT` on `main` (one line: the version id) is the single source of truth for the current release.
   It changes only through a pull request that passes CI (data contract tests, ADR-0008) and a human merge.
2. The build embeds the version id from `CURRENT` into the front end; the front end loads
   `data/releases/<version>/manifest.json` (or the Storage copy for large files) for that id.
3. `app_settings.current_data_release` is retained only as a **mirror**, written by a post-deploy step from `CURRENT`,
   for server-side code that needs it. It is not updatable through the admin RPC; a pgTAP test asserts that.
4. The `dataset_versions` row for the merged version moves `candidate -> current` in the same post-deploy step; the
   previous one moves to `superseded`.
5. Rollback = a PR that sets `CURRENT` to an earlier version (or Netlify one-click rollback of the deploy, which also
   restores the embedded id).

## Consequences
- One path changes what the public sees, with a diff, CI and a human merge (consistent with ADR-0001 and ADR-0002).
- Switching releases costs a production deploy (15 credits); batching is required on Netlify Free.
- A post-deploy mirror step is new code that must be idempotent and tested; if it fails, the front end still shows the
  correct release (it reads the embedded id), and server-side consumers read a stale mirror until rerun.
- `system-architecture.md` §4 flow 4 and data-architecture.md must be updated in the same change.

## Alternatives considered
- **Database pointer only** (`app_settings.current_data_release`): instant switches without a deploy, but bypasses the
  PR/CI/human-merge path and needs its own audit and approval flow. Rejected for public data.
- **Both, with the database authoritative and `CURRENT` informational:** two sources of truth persist. Rejected.

## Sources (retrieved 2026-12-10)
- Repository documents only: ADR-0001, ADR-0002, `research-pipeline.md`, `system-architecture.md`, `data-architecture.md`,
  `platform-limits.md` (whose Netlify rows cite https://www.netlify.com/pricing/).
