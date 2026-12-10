# ADR-0013: Data release files are served from the repository through Netlify and archived as GitHub Release assets; Supabase Storage is opt-in

- Status: **proposed** (2026-12-10, Rowan). **Owner to approve**: it resolves a conflict between two accepted ADRs, which
  the architect may not settle alone. Until approved, ADR-0010 (the later owner instruction) is followed, as every Wave 1
  section already does. Wave 4 (2026-12-10): Vera has no security objection to approval provided the draft-release rule
  (item 5, her S3) is included (`docs/security/design-review-security-review-2026-12-10.md` §8 item 6); it is.
- Supersedes, once approved: the "uploads it to Supabase Storage" clause of ADR-0002 and step 10(a) of
  `research-pipeline.md`; the "Supabase Storage bucket `releases` ... when larger" row of `data-architecture.md` §6.

## Context
- ADR-0002 (accepted) and `research-pipeline.md` §3 step 10(a): the pipeline uploads every bundle to Supabase Storage.
- ADR-0010 (accepted later, owner instruction): bundles live "in the repository or GitHub Releases"; Storage is opt-in,
  only when a file cannot live in the repository, nothing over 50 MB.
- Supabase Free: 1 GB storage, 50 MB per file, 5 GB egress (`platform-limits.md` §2). Netlify Free: bandwidth 20
  credits/GB, each production deploy 15 credits (§1).
- The browser must load release files at run time. Same-origin files need no CORS and no extra CSP host. Whether GitHub
  Release asset URLs send CORS headers a browser can use is **not verified**.
- Dev (W1-T2) caps repository files at about 5 MB each as a working policy (not a platform limit) to keep git history small.

## Decision
1. **Served files** (what the app fetches) live in the repository and are published by the Netlify build of `main`:
   display geometry, per-layer display metrics, `manifest.json`, `qa_report.json`, `README.md`, and the `CURRENT` pointer
   (layout and pointer rules in ADR-0014). Each served file is at most 5 MB (working cap; CI checks it).
2. **Archived files** (needed to reproduce, not to display) are attached to a GitHub Release tagged `data-<version>`:
   full layer Parquet files and `raw-<version>.tar.zst` (small raw responses with their `fetch_record`s). The manifest
   records each asset's URL, size and SHA-256. Large bulk inputs (TIGER, NRI, SVI) are re-fetched and hash-checked, not
   archived; Landsat scenes are never stored.
3. **Supabase Storage** is used only if a served file cannot meet rule 1 (for example a PMTiles archive once ADR-0003's
   trigger fires; owner decision 8). Nothing over 50 MB. Opening a bucket needs a new ADR or the owner's decision 8.
4. The browser never fetches from GitHub Release URLs.
5. **Draft until merged** (Vera S3; gate: before `pipeline.yml` is written). The pipeline's `publish` job (ADR-0014 item 3)
   creates the `data-<version>` Release as a **draft**; a post-merge job publishes it after the release PR merges. Unreviewed
   archives are not published under the owner's name. If the PR is closed unmerged, the draft is deleted.
6. **Every consumer checks hashes** (Vera S12; gate: before `db-sync.yml` and the `verify` job are written). Release assets
   are public once published and can be replaced afterwards, so `db-sync`, `verify` and any re-run compare each asset's
   SHA-256 with the value in the merged `manifest.json` and stop on a mismatch.

## Consequences
- Every release reaches users only through a merge to `main`, which costs one production deploy (15 credits). At one
  release a month this is inside Nico's "Expected" scenario (8 deploys).
- Repository size grows with each release; served files stay small by design. Re-assess when the repository passes a
  size the owner sets (not set; GitHub repository and release-asset size limits are **not verified**, docs.github.com
  did not resolve on 2026-12-10).
- No Supabase Storage egress or quota is used by the pilot.
- Creating a GitHub Release from the pipeline needs the workflow token to have `contents: write` on that job
  (permission behaviour **not verified**). Only the `publish` job, which holds no secret and runs nothing from the
  artifact, gets that permission (ADR-0014 item 3).

## Alternatives
- Supabase Storage for all bundles (ADR-0002 as written): uses the 1 GB and 5 GB egress budget the owner asked to spare,
  adds a cross-origin host to CSP and the service worker, and a public bucket would expose unmerged candidates. Rejected.
- Everything in git, no Release assets: Parquet and raw archives would bloat history. Rejected.
- Another object store: a new vendor, account and secret. Rejected for the pilot (decision 8 may revisit for tiles).

## Sources (retrieved 2026-12-10)
- ADR-0002, ADR-0003, ADR-0010; `research-pipeline.md`; `data-architecture.md` §6; `platform-limits.md` §1-§2
- `docs/plans/design-review/data-pipeline-engineer.md` §0.5 (Dev), `netlify-engineer.md` §1 row 10 and §8 item 4 (Nico)
- `docs/security/design-review-security-review-2026-12-10.md` S3, S12, §8 item 6 (Vera, Wave 3)
