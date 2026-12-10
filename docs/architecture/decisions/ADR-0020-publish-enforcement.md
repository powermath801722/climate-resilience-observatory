# ADR-0020: Only a human `super_admin`, through audited per-table RPCs, can move a record to `published`; a trigger rejects every other code path; the PR-based publish path waits for decision D and a second reviewer identity

- Status: proposed (2026-12-10, Rowan; step-10 follow-up). Reviewers: Vera (security sign-off, binding), Kai. Which
  role publishes besides `super_admin` is owner decision P3 (report template); where the canonical copy lives is P2;
  how urgent withdrawal overrides immutability is P11. This ADR fixes the enforcement mechanism only.
- **Security review (Vera, 2026-12-10): approve with conditions C1-C10** (`docs/security/step10-followup-review-2026-12-10.md`
  §1). The step-11 migrations do not ship until every condition is met, and the report template's "Enforcement" line does
  not change until C10 holds. **Item 6 is blocked** (finding F9). Revised the same day to write every condition and
  finding F1-F9 into the items below; each is tagged with its id. **Re-check residuals RC1-RC3 (Vera, 2026-12-10)**
  written the same day: RC1 and RC2 in items 4-5, RC3 in `design-review.md` §12.8.
- **Step-11 alignment (Rowan, 2026-12-10, Vera K10, `docs/security/step11-security-review-2026-12-10.md`).** Item 4's
  `user_roles` guard, grant path and trigger-function bullets now record what `supabase/migrations/` built: the guard
  rejects every non-owner write except the sign-up insert of `user`; there is no role RPC; sign-up goes through
  `private.provision_new_user`; every trigger function is `SECURITY INVOKER`. Items 1-3 and 5-8 (publication RPCs,
  publication trigger, `publication_owner`) are **not built**: no table has `review_status` yet (`supabase/README.md`).
- Amends ADR-0007 (publication right; C1: the secret key cannot grant `super_admin`; RC1: its "migration/admin RPC"
  grant path becomes "migration or owner SQL editor script only"), `data-architecture.md` §1
  principle 6, §2, §2a, §3 (`user_roles`) and §5. Carries the methodology auditor's blocking finding B1 on
  `docs/research/report-template-and-flow.md` (S10 required controls 1-4) and red-team item 6 fix 2
  (`docs/research/audits/red-team.md`).

## Context
- Governance §3: agents never publish. The report template (S10) states this rule is **not technically enforced**: in
  `data-architecture.md` §5 the server role (secret key) has all rights on draft and published `sources`/`claims` rows,
  and agent jobs run server-side with that key. Agent code, a compromised dependency or a mis-scoped server path could
  write `review_status = 'published'`.
- The auditor required four controls before readers may be told the rule is enforced: (1) a publish RPC that checks a
  human `super_admin` `auth.uid()`; (2) a trigger rejecting `published` writes from the secret-key or agent-job context;
  (3) a pgTAP test that agent-runner credentials cannot publish; (4) for P2 options (a) or (c), decision D (`main`
  ruleset with code-owner review on the published-reports path).
- The report flow needs `ready`, `superseded` and `withdrawn` states that `review_status` lacked (now added,
  `data-architecture.md` §2a).
- **What this ADR can and cannot stop (F1, R-a).** It stops secret-key **code paths**: agent jobs, the worker,
  `db-sync`, sync functions and any bug or compromised dependency in them. It does **not** stop (a) a person who holds
  the secret key and acts on purpose, who can mint a `super_admin` identity through the Auth admin API or `user_roles`
  (Vera R-a; C1-C3 raise the cost and make it visible), or (b) the owner's Supabase dashboard SQL editor, which runs as the
  database owner (*unverified*, Vera from memory) and can disable the trigger. The SQL editor is an **owner root of
  trust**, like the Netlify account (kill-switch K4), protected by owner MFA (TM-K6).

## Decision
1. **Scope.** The rule covers every table with a `review_status` column: `sources`, `claims`, and the report tables if
   P2 puts reports in the database (`report_versions`, not designed yet). Data products (`dataset_versions`,
   `tract_metrics`) do not use `review_status`; they are published by the human-merged `data/releases/CURRENT` PR
   (ADR-0014), whose gate is decision D (item 6). **F8:** the scope is not a hand-kept list: a pgTAP test enumerates
   `information_schema.columns` where `column_name = 'review_status'` and asserts the item-4 trigger exists on each table.
2. **Who may set which state** (vocabulary in `data-architecture.md` §2a):
   - `draft`, `in_review`, `ready`: server code, agents (through server code) and humans with write rights.
   - `published`, `superseded`, `retracted`, `withdrawn` ("public states"): only the RPCs in item 3.
3. **Publication RPCs (gate: step-11 migrations, with ADR-0017 item 6).**
   - **Shape (C7, F4).** One function per table (`publish_sources`, `publish_claims`, `retract_source`, ...;
     `withdraw_*` likewise), or one function taking a closed enum checked against literals. No `EXECUTE` of caller text;
     no `table text` argument. In an exposed schema, `SECURITY DEFINER`, `SET search_path = ''`,
     `REVOKE EXECUTE ... FROM PUBLIC, anon`, granted to `authenticated` only.
   - **Owner (C4).** Every publication RPC is owned by a dedicated `NOLOGIN` role, `publication_owner`, with no members.
     Inside a `SECURITY DEFINER` function `current_user` is the function owner (PostgreSQL behaviour, *unverified*; the
     item-5 direct-`UPDATE` case proves it). The transaction-local GUC marker (`app.publication_rpc`) in the first draft
     is **dropped** (R-c): a caller might be able to set it, and nothing should rest on it.
   - **Caller (C8, F5).** Only the browser calls these RPCs. Netlify functions use a user's JWT only for `auth.getUser`
     and never forward it to PostgREST (test: no function sets the outgoing `Authorization` header from the request).
   - **Checks before any write**, rejected with one generic error if any fails:
     - the JWT `role` claim is `authenticated` (not `service_role`, not `anon`);
     - `auth.uid()` is not null and `is_super_admin()` is true (or, after P3, a publishing role an ADR grants per
       ADR-0017 item 2);
     - **MFA (C2):** the JWT is `aal2`, and the caller's verified factor is at least 7 days old
       (`auth.mfa_factors.created_at`, column name *unverified*). This is required for publication whatever STATUS
       decision 3 says about general sign-in; the owner confirms it (decision below);
     - **recent sign-in (C9, R-d):** not `iat` (it marks the last refresh). The most recent `totp` entry in the `amr`
       claim (the most recent entry of any method only if the owner rejects C2) is no older than N minutes (owner sets N;
       Vera suggests 15), and the `session_id` claim exists in `auth.sessions`, so a signed-out or revoked session is
       refused while its JWT is unexpired. Claim and table names are *unverified*; Sol confirms them on the local stack
       before the step-11 migrations and records them in ADR-0017 item 6. If either is missing, the RPC fails closed;
     - for `published`: every row is `ready`; for reports, the caller is not the human submitter (BUILD-PLAN step 11);
       `verification <> 'unverified'` (security-architecture T14);
     - **content binding (C6, F3):** the caller passes, per id, the `content_sha256` the reviewer saw; any mismatch
       rejects the whole call;
     - **supersede target (F6):** the row to be marked `superseded` is in the same table and has the same logical key
       (same `claim_id` lineage or source id); the UI lists it before the human confirms.
   - **Writes**, in one transaction: the new state, `reviewed_by = auth.uid()`, `reviewed_at = now()`; the previous
     published version `superseded`; one `audit_log` row (`publish`, `retract`, `withdraw`) through the insert-only
     function, listing the ids published and superseded and the bound hashes (C3, F6).
4. **Trigger (gate: step-11 migrations).** `BEFORE INSERT OR UPDATE OR DELETE` on each table in item 1 (C5, F2):
   - rejects any insert whose `review_status` is a public state, and any update that changes `review_status` to or from a
     public state, unless `current_user = 'publication_owner'` **and** the JWT `role` claim is `authenticated` **and**
     `is_super_admin()` (C4; checks repeated, so a direct `UPDATE` by a signed-in `super_admin` that skips the RPC also
     fails);
   - rejects any `DELETE` where `OLD.review_status` is a public state (F2);
   - rejects any change to `reviewed_by` or `reviewed_at` outside the `publication_owner` context (F7);
   - rejects any change to content columns, `content_sha256` or provenance columns of a row in a public state;
     corrections are new rows with `supersedes` (§1 principle 4). The one exception is the `withdraw_*` RPC, which may
     redact content (P11);
   - moves a `ready` row back to `in_review` when its content or `content_sha256` changes (C6, F3);
   - checks transitions against `data-architecture.md` §2a.
   - **Privileges (C5):** `TRUNCATE` is revoked from `anon`, `authenticated` and `service_role` on these tables (row
     triggers do not fire on `TRUNCATE`). None of them owns any table in item 1.
   - **`user_roles` guard (C1, R-a; as built at step 11, stricter than first proposed).** The trigger
     `user_roles_guard` (`private.guard_user_roles`, migration `20261210120100_roles_and_helpers.sql`) rejects **every**
     insert, update or delete on `user_roles` unless `current_user` is the table owner, whatever the role, with one
     exception: an `INSERT` of the literal role `user` (sign-up). `user_id` is immutable. `service_role` has `SELECT` only
     on `user_roles`, and no API role has a write grant or policy, so the secret key can grant no role at all (ADR-0007).
     Cascade deletes from `auth.users` run as the table owner and pass.
   - **Sign-up provisioning.** The `auth.users` insert trigger `private.handle_new_user` (`SECURITY INVOKER`) calls
     `private.provision_new_user` (`SECURITY DEFINER`, `search_path = ''`, in the unexposed `private` schema, EXECUTE
     revoked from `PUBLIC`, `anon`, `authenticated`, `service_role` and granted only to `supabase_auth_admin`, the role
     believed to insert into `auth.users`, *unverified* on the live project; if wrong, sign-up fails closed). It writes the
     profile and the literal role `user`, takes no role argument and never reads a role from user or app metadata (RC1).
   - **Role grant path (RC1; as built).** **Every** role change, `super_admin` and `researcher`/`reviewer`/back to `user`
     alike, is made only by a migration or by the owner-run SQL editor scripts `supabase/manual/promote-super-admin.sql`
     and `supabase/manual/set-role.sql` (the latter refuses `super_admin` and refuses to demote one), running as the
     table owner. **No RPC, API route or function writes `user_roles`**, apart from the sign-up insert above. The optional
     `super_admin`-only role RPC that the first draft of this item allowed (own `NOLOGIN` owner role) was **not built**,
     and the guard would now reject it; adding one needs a new ADR and Vera's review. Reason for the owner-only rule: a
     `SECURITY DEFINER` function owned by the migration owner (`postgres` on Supabase, *unverified*) runs with that owner as
     `current_user` and would pass the trigger, reopening the grant path for any caller, including XSS in a
     `super_admin` session. Each change is audited by an `INVOKER` trigger on `user_roles` through `private.audit_write`.
   - **Trigger functions are `SECURITY INVOKER` (RC2; as built: every step-11 trigger function).** So `current_user` is
     the role that ran the statement. A `SECURITY DEFINER` trigger function would always see its own owner and the check
     would always pass (PostgreSQL behaviour, *unverified*). Privileged work a trigger needs sits in a separate definer
     function that the API cannot call: `private.provision_new_user` (above) and `private.audit_write` (runs only inside a
     trigger; granted to `authenticated`, `service_role` and `supabase_auth_admin`, so an auth-user delete can fire the
     audit trigger). Vera V10 (an `audit_write` forgery path by direct SQL login) is open, to close before step 12B.
   - **Review attribution (step 11, `submissions`).** `submissions.reviewed_by` has **no FK** to `auth.users` (B3b:
     attribution outlives the account, like `audit_log.actor_user_id`) and is forced to the caller by an `INVOKER`
     trigger. Nobody, `super_admin` included, reviews their own submission; whether to keep that tightening is open owner
     decision **D2** (Vera recommends keeping it). The item-3 rule "the caller is not the human submitter" follows the
     same principle for reports.

   Consequence: secret-key **code paths** (`service_role`: every agent job, the worker, `db-sync`, sync functions)
   cannot publish, delete a public row, or grant any role (`super_admin` included). Agent and background code never receives a user's access
   token (ADR-0015 item 2 passes ids only), and sync functions never forward one (C8). A deliberate secret-key holder and
   the owner's SQL editor are outside these controls (Context; F1).
5. **pgTAP tests (gate: step-11 CI; none has run).** For each table in item 1, as {`anon`, every role in `user_roles`, an
   unknown role, `service_role`, `super_admin` by direct `UPDATE`, `super_admin` through the RPC with a stale sign-in,
   with a revoked session, with `aal1`, with a factor younger than 7 days, and with a recent `aal2` sign-in}: only the
   last may reach a public state. Plus:
   - insert with `published` rejected for every caller; content update on a published row rejected; `published` from a
     non-`ready` row rejected; RPC called with a `service_role` JWT rejected; one `audit_log` row per successful call;
   - C5/F2: `DELETE` of a public-state row rejected for every caller; `TRUNCATE` denied to `anon`, `authenticated`,
     `service_role`; no item-1 table owned by those roles; `service_role` cannot `ALTER TABLE` or set
     `session_replication_role`; no exposed function is `SECURITY DEFINER` with dynamic SQL except a reviewed list;
   - C1: a `service_role` insert of a `super_admin` row into `user_roles` fails, and so does an update that changes a
     row to or from `super_admin`;
   - C1 as built (required): a `service_role` or `authenticated` insert, update or delete of any `user_roles` row
     fails, `super_admin` included; only the table owner and the sign-up insert of `user` pass. Step-11 cases are in
     `tests/auth/01_catalog.sql`, `02_roles_rls.sql`, `03_signup.sql`, `08_auth_role_paths.sql`; they ran only on the
     local shim (`supabase/README.md`), not in CI against Supabase;
   - RC1: no function in an exposed schema writes `user_roles`; `provision_new_user` is not executable by `anon`,
     `authenticated` or `service_role`;
   - RC2: every trigger function has `pg_proc.prosecdef = false` (step 11: `tests/auth/01_catalog.sql`);
   - C6/F3: a stale `content_sha256` is rejected; a content edit on a `ready` row returns it to `in_review`;
   - F6: a `supersedes` pointer to another logical record or table is rejected;
   - F7: a `service_role` write to `reviewed_by` or `reviewed_at` is rejected;
   - C7: if the enum form is chosen, a hostile table name is rejected;
   - F8: every table with a `review_status` column has the trigger.
   This suite is the "agent-runner credentials cannot publish" proof the report template's §11 enforcement line links to.
6. **PR-based publish path (P2 options a and c). BLOCKED (F9).** Under (a) or (c) the repository copy is what Netlify
   serves, so the merge itself publishes and no database trigger can gate it. That path may be offered only when **both**
   hold:
   - decision D is enabled with: PR required, required CI checks, code-owner review on the published-reports path (name
     set by P2), no bypass actors (no Actions or agent token); **and**
   - agent PRs come from a GitHub App identity, or a second human code owner exists. With one human and a PAT acting as
     that human, the PR author cannot be the approving reviewer, so the gate would be either unmergeable or bypassed
     (`security-architecture.md` §6).
   Meanwhile the published-reports path is on the proposal **deny-list** (`security-architecture.md` §5), so agents cannot
   propose into it. Until both conditions hold, the only publish path is item 3 (P2 option b in effect). Under (c), once
   allowed, the database mirror never becomes `published` by `db-sync`: the mirrored row stays `ready` and the human
   publishes it with item 3, recording the merge commit SHA. Repository-sourced `sources` and `claims` follow the same
   rule: `db-sync` loads them as `draft` or `ready` only, skips rows whose hash matches even when now `published`, and
   treats a trigger rejection as a failure, never a retry (Vera U2); the owner publishes each import batch with one call.
7. **Screen text (C10).** The report template's "Enforcement: not yet technically enforced" line stays until items 3-5 are
   built, the item-5 suite (including the C1, C5, C6 and F8 cases) has **run in CI**, and Vera has re-checked it. Only then
   may it link to this ADR, and it must also state what is not covered: "a person holding the server key or the database
   owner account". For the PR path, also until item 6 holds.
8. **Detection (C3).** The owner checks publications in `audit_log` against the Supabase Auth logs (admin link
   generation, factor changes, new users) in the weekly STATUS ledger. Containment is the `withdraw_*` RPC.

## Consequences
- Secret-key code paths (agent jobs, worker, `db-sync`, sync functions) cannot publish, delete a published row or grant
  any role, even with a bug or a compromised dependency; publishing costs one human action per report or import
  batch.
- **Not covered (F1, R-a; residuals Vera accepts):** a person deliberately holding the secret key can still publish by
  minting an identity through the Auth admin API (Vera: assume yes, *unverified*); C1 and C2 raise the cost and C3 makes
  it visible. The owner's SQL editor is a root of trust. XSS in a `super_admin` session can publish (TM-A3; CSP, required
  MFA, recent sign-in). No document may say "the secret key cannot publish" without this qualification.
- **C2 cost:** a newly enrolled or replaced MFA factor cannot publish for 7 days; the owner plans factor changes around
  releases.
- R-b (can `service_role` disable triggers or set `session_replication_role`) becomes **verified by test** (C5), not by
  memory. The `migrate` workflow (human-gated Environment) can, by design.
- R-c is closed by design: the GUC marker is gone (C4).
- One more `SECURITY DEFINER` family, and one more owner role, to keep in the ADR-0017 pgTAP grant matrix.

## Alternatives
- **RLS only (no trigger).** `service_role` bypasses RLS, so this does not stop the secret key. Rejected.
- **Transaction-local GUC marker as the RPC proof.** A caller might set it; rejected for the `NOLOGIN` owner role (C4).
- **One `publish_records(table, ...)` function.** Invites dynamic SQL in a definer function; rejected (F4, C7).
- **Let `db-sync` write `published` after a merge.** Needs `db-sync` to be distinguishable from other secret-key callers,
  i.e. a separate Postgres login role and a new secret (a security-boundary change for Vera and the owner). Not chosen;
  reopen if per-batch publishing proves too costly.
- **Column privileges only** (revoke `UPDATE (review_status)`). Does not cover inserts or `service_role`. Kept as a
  defence in depth option for Sol, not relied on.
- **Database-only publication (P2 b) as the sole path.** Simplest and independent of decision D; it is the only
  enforceable path until item 6's two conditions hold. The owner and the research director prefer (c).

## Decisions for the owner (open; recorded, not decided here)
- **C2:** MFA required for publication (Vera recommends), independent of STATUS decision 3; and N for the recent-sign-in
  window (Vera suggests 15 minutes).
- **F9:** a GitHub App identity for agent PRs, or a second code owner, before any PR-based publish path; otherwise P2(b).

## Sources (retrieved 2026-12-10)
- `docs/security/step10-followup-review-2026-12-10.md` §1 (R-a to R-d, F1-F9, C1-C10), residual risks, owner decisions
- `docs/research/report-template-and-flow.md` S10, sign-off map, P2, P3, P11, auditor finding B1 (project file)
- `docs/research/audits/red-team.md` item 6; `docs/research-governance.md` §3; `docs/STATUS.md` decision D
- ADR-0007, ADR-0014, ADR-0015 item 2, ADR-0017 items 2 and 6; `data-architecture.md` §1, §2, §2a, §3, §5;
  `security-architecture.md` §5, §6, T14, T15
- No platform page was read for this ADR; every Supabase or PostgreSQL behaviour above is marked *unverified*.
