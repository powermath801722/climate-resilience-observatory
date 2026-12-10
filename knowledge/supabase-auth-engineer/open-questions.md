# Open questions (supabase-auth-engineer)

Last updated 2026-12-10. Do not paper over these; each names who can resolve it.

1. **SMTP provider** (deferred to step 11 by ADR-0009 decision 4). Until chosen, only team members receive mail, 2/hour.
   Resolve: project owner, with security-engineer on DKIM/SPF/DMARC and data handling. If configured by Management API, the
   limit stays at 2/hour until `rate_limit_email_sent` is set (docs/03).
2. **getUser vs getClaims.** Default is `getUser` per request (docs/01). Switching trades revocation lag for latency.
   Resolve: security-engineer (Vera) after a latency measurement.
3. **Kill switch before or after authentication?** The secure-development skill says check the kill switch "first";
   methods/01 authenticates first so anonymous callers cannot learn the switch state. Both stop the action. Resolve:
   security-engineer; then the agent-builder proposes the skill wording to the owner.
4. **Does `set local request.jwt.claim.sub` drive `auth.uid()` on our CLI/Postgres version?** Confirm on the first local
   `supabase test db` run (docs/04). Resolve: supabase-auth-engineer, recorded in the hand-off.
5. **JWT signing keys.** Is the project on asymmetric signing keys? Determines whether `getClaims` verifies locally.
   Resolve: owner (dashboard) or supabase-auth-engineer with dashboard access.
6. **Legacy keys.** Are `anon`/`service_role` enabled on "Climate Research Observatory"? If unused, disable them before early
   2027. Resolve: owner.
7. **MFA for `super_admin`** (optional per T1). Needs a restrictive `aal2` policy and UI. Resolve: owner and security-engineer.
8. **Auditing denials.** Should 401/403 on admin routes be written to `audit_log` (tamper-evident) or only counted
   (cheaper, ADR-0010)? Resolve: security-engineer.
9. **Redirect allow list** for local development port and any future preview contexts (Deploy Previews are off for all pull requests, ADR-0009 correction).
   Resolve: netlify-engineer with supabase-auth-engineer.

## Added 2026-12-10 (step-10 decisions)
10. **Question 3 is settled by ADR-0012:** `ENV_OK` first, then authentication. methods/01 is updated; the secure-development
    skill still needs rewording (agent-builder proposes, owner applies).
11. Verify the claim names `amr`, `aal`, `session_id` and `auth.sessions`/`auth.mfa_factors` columns (review C2, C9). Resolve: Sol on the local stack.
12. Verify default EXECUTE privileges and API exposure of functions (S4). Resolve: Sol, official pages, at step 11.
13. Can the secret key reach the Auth admin API and mint a `super_admin` session (review R-a)? Resolve: Sol, then Vera.
14. Roles `researcher` and `reviewer`: test-strategy §4.2 says they are not tested; they are created at step 11. Resolve: Quinn.

## Added 2026-12-10 (step-11 follow-up)
15. **Question 4, partly answered:** in the local test shim, `request.jwt.claims` drives `auth.uid()`. This holds for the shim
    only; behaviour on the live Supabase stack is unverified. Resolve: supabase-auth-engineer on a real `supabase test db` run.
16. **Test harness:** pgTAP via `bash tests/auth/run_local.sh` (local Postgres 16 plus the shim). Mutants serve as negative
    controls. Design choice: `user_roles` holds a single role per user.
17. **Deferred items:** C2/C9 (factor age and session checks) move to 12B; S9 (job cancellation) waits for `agent_jobs`;
    the ADR-0020 publication RPCs wait for the sources and claims tables.

## Sources to add (for the evidence librarian)
None. This role cites official documentation URLs, not literature.
