# Open questions (agent-console-engineer)

Last updated 2026-12-10. Each names who can resolve it.

1. **Refusal fallback.** Anthropic documents server-side fallback (`fallbacks: "default"`, beta header
   `server-side-fallback-2026-07-01`) and client-side retry on another model; Haiku 5.5 has neither server-side fallback nor
   fallback credit. Enabling it changes the serving model away from the ADR-0005 tier and spends against the $10 cap.
   Resolve: project owner, on advice from software-architect and security-engineer; record as an ADR-0005 amendment.
2. **Base for the PR: stored `base_commit_sha` vs fresh `heads/main`.** ADR-0001 lists `GET ref heads/main` first; T11 and
   methods/01 build on the stored base so the diff the human approved is exactly what is committed. Resolve:
   software-architect (Rowan); update ADR-0001 wording if needed.
3. **Does a PR opened with the owner's fine-grained PAT trigger `pull_request` workflows?** Unverified (platform-limits.md
   §4). If not, CI never runs and the ruleset blocks merge. Resolve: first real throwaway PR, recorded by Ezra; GitHub docs
   to be read by an agent with docs.github.com access.
4. **What does 422 on create-ref mean exactly?** Docs say "Validation failed, or the endpoint has been spammed". We treat
   every 422 as stop-and-record. Resolve: observe on the first real run.
5. **Fencing on checkpoint** (`WHERE lease_owner = $me`) is recommended in docs/04 but not in ADR-0006. Resolve:
   software-architect.
6. **`anthropic-version` header value.** Pages read show `2026-10-21` in cURL examples; the accepted set was not verified.
   Use the SDK default. Resolve: Ezra, from the SDK release notes when the SDK is added.
7. **Who writes the `claim_job` migration** (`supabase/**` is Sol's write path)? Resolve: orchestrator assigns.
8. **Transcript retention** (default 90 days, ADR-0010) and the path allow-list are deferred to step 12B. Resolve: owner.

## Sources to add (for the evidence librarian)
None. This role cites official documentation URLs, not literature.
