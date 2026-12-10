# Limitations (software-architect)

1. **Everything is "proposed" until built.** No function, table or pipeline exists yet (Supabase: no tables before step
   11, ADR-0010); interfaces may change on contact with code.
2. **Unverified platform facts** (platform-limits.md): private-repo runner prices; the permission for the
   `workflow_dispatch` REST endpoint; whether PAT-opened PRs trigger `pull_request` workflows; HTTP Range support of the
   eventual tile host; Python runtime absence on Netlify is "not shown in the reviewed docs", not a confirmed negative.
3. **Limits change.** All values were verified on 2026-12-10; Netlify credit rates and Supabase key deprecation dates are
   the most likely to move.
4. **Docs-only web access** (allow-list) and a best-effort-guarded shell with no network (guard): re-verification of
   pages outside the allow-list (for example netlify.com/pricing, which is not on the allow-list; docs.netlify.com is)
   must be routed to another agent.
5. **Documents drift.** Eight inconsistencies were found on 2026-12-10 (`docs/architecture-decisions.md`).
6. **Rowan cannot sign security off** and is reviewed by Vera and Kai.
