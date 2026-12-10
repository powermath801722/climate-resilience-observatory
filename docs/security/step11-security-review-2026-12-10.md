# Step 11 security review: auth migrations, roles, RLS, authorize.mjs, client.mjs

- **Reviewer:** Vera (security-engineer, independent). **Date:** 2026-12-10. **Author reviewed:** Sol (supabase-auth-engineer);
  tests also by Quinn (QA). I wrote none of the reviewed files.
- **Verdict: BLOCK**, narrowly. The block is on B1-B3 below. The controls are otherwise strong and well tested, and once
  B1-B3 are fixed and I have re-run my probes, this becomes **sign-off with conditions K1-K8**. Until then the migrations must
  not be applied to the live project, and the promote script must not be presented to the owner as working.
- **Why block rather than condition:**
  - B1 contradicts the owner's explicit rule ("only a SQL script run by the owner promotes anyone"), and a test enshrines
    the contradiction.
  - B2: that one sanctioned script cannot run at all, so the owner would have to improvise SQL by hand.
  - All three fixes are small, and none of these files has been applied anywhere yet.

## 1. Scope

**Read in full:**
- `supabase/migrations/20261210120100..120500`, `supabase/manual/promote-super-admin.sql`, `supabase/README.md`;
- `netlify/functions/_auth/authorize.mjs`, `src/auth/client.mjs` and `README.md`;
- `tests/auth/` (all pgTAP files, shim, helpers, runner, the 16 SQL mutants, `node_mutants.mjs`; the node tests by name).

**Checked against:**
- my conditions S4, S9 (design review), R1-a/b/c, C1-C10, RC1, RC2 (step-10 follow-up);
- ADR-0007, ADR-0012, ADR-0015 item 3, ADR-0017, ADR-0020 (working-tree versions);
- the owner's step-11 prompt (`docs/BUILD-PLAN.md` step 11 and "Step 11 roles").

**Not reviewed:**
- the Supabase dashboard settings (Google provider, redirect URLs, SMTP, legacy keys, Data API exposed schemas);
- the agent-builder's agent and knowledge changes;
- any doc diffs beyond ADR-0007, ADR-0020 and `data-architecture.md`.

## 2. Tests run (2026-12-10, local sandbox; no network; nothing against Supabase)

| Command | Class | Result |
|---|---|---|
| `bash tests/auth/run_local.sh` | PostgreSQL 16.15 + pgTAP 3.36 + **Supabase shim** (not Supabase) | 7 files, **194/194 pass**; **16/16 mutants killed**, each with a named assertion |
| `node --test tests/auth/client.test.mjs tests/auth/authorize.test.mjs` | **MOCKED** (Auth and DB faked) | **106/106 pass** |
| `node tests/auth/node_mutants.mjs` | **MOCKED** | **5/5 mutants killed** by their named test |
| `bash tests/security/step11/run_step11_security.sh` (mine, new) | same shim | 4 probe files, 25 assertions pass (they assert **current** behaviour, including the defects); 1 TODO is expected red until B3 is fixed; P2/P2b promote-script runs **fail** (B2) |
| `grep -rn "sb_secret_\|SUPABASE_SECRET_KEY" src/` | static | no match |

QA's earlier "weak mutant 16" finding is resolved: `07_audit_chain.sql` now turns red on a named assertion.

**Shim caveat (applies to every row above).**
- Every pgTAP session's `session_user` is the cluster superuser.
- `auth.users` is owned by `postgres`, and sign-up and deletion run as the superuser.
- My probe_02 re-creates the Supabase arrangement (`auth` schema and `auth.users` owned by `supabase_auth_admin`), which is
  *unverified* for the live project. B3 surfaced only there.

## 3. Findings

### B1. HIGH (blocking): the secret key can promote and demote any non-`super_admin` role

- **Location:**
  - migration 1: `grant select, insert, update, delete on table public.user_roles to service_role`;
  - `guard_user_roles()` checks only `super_admin`;
  - `tests/auth/02_roles_rls.sql` asserts "service_role can grant reviewer (server admin path)".
- **Evidence:** `probe_01_service_key_role_grants.sql` (pass = defect present):
  - `service_role` promotes a `user` to `reviewer`, demotes a `reviewer` and deletes a `researcher` row;
  - the promoted user then approves a submission;
  - the audit row has `actor_user_id = null`.
- **Rules broken:**
  - owner's prompt: "only a SQL script run by the owner promotes anyone";
  - ADR-0020 item 4 (RC1): other roles go through an optional `NOLOGIN`-owned `super_admin` RPC, or "without that RPC,
    by migration or the owner's script";
  - least privilege: under ADR-0009 every Netlify function and agent job holds the secret key (S1), so a dependency
    compromise or a model-driven bug can mint reviewers.
  - `data-architecture.md` §5 ("all", non-`super_admin` rows) conflicts with ADR-0020 and with the owner. The owner's
    rule wins.
- **Impact today:** low, because no function has been deployed and approval has no downstream effect yet. It becomes real at
  step 12B.
- **Fix:**
  1. Revoke INSERT, UPDATE and DELETE on `user_roles` from `service_role` (keep SELECT, which `authorize.mjs` needs).
  2. Extend the guard so that only the table owner may insert a role other than `user`, update any row, or delete any row.
     Cascades already run the BEFORE trigger as the owner.
  3. Add an owner-only script for `researcher` and `reviewer`: generalise the promote script with a role variable checked
     against a literal set.
  4. Flip probe_01 and the 02 test to `throws_ok`.
  5. Add a catalog test: no API role has a write grant on `user_roles`.
  6. Any future role RPC needs an explicit owner decision, because it would contradict the prompt.

### B2. MAJOR (blocking): the owner's promote script cannot run, and nothing tests it

- **Evidence:** I ran `supabase/manual/promote-super-admin.sql` exactly as committed, with `ON_ERROR_STOP`, after
  creating one confirmed user.
  1. `ERROR: function min(uuid) does not exist` (line 11).
  2. With only that line patched (in a scratch copy), the next error is `audit_write may only be called from a trigger`:
     the script calls `private.audit_write` from a `DO` block, where `pg_trigger_depth() = 0`.
  3. The role stays `user`. The script fails closed, so there is no security hole, but the only sanctioned promotion path
     is broken.
- **Fix:**
  1. Replace `min(u.id)` (for example `(array_agg(u.id))[1]` after the count check).
  2. Drop the direct `audit_write` call. The `user_roles_audit` trigger already writes `role.grant` or `role.change` with
     `db_user`. If a "via script" marker is wanted, write it through a path that runs inside the trigger.
  3. Add a test that runs the committed file, not a copy. Positive case: role is `super_admin` and exactly one audit row
     exists. Negative cases: unconfirmed email, no match, two matches, and the same run as `service_role` fails.

### B3. MAJOR (blocking): account deletion through Supabase Auth fails

The arrangement is *unverified* on live Supabase, but the defects reproduce on the shim with Supabase-like ownership.

- **B3a.** Every Auth-side deletion fails (`probe_02` V3b). The `AFTER DELETE` audit trigger on `user_roles` fires in the
  deleting role's context (`supabase_auth_admin`), not in the cascade's owner context. That role has no EXECUTE on
  `private.audit_write`, so the delete fails with `permission denied for function audit_write`. The auth suite misses this
  because it deletes as the superuser.
- **B3b.** A reviewer who has reviewed anything can never be deleted, not even by the owner (`probe_02` V3).
  `submissions.reviewed_by ... on delete set null` issues an UPDATE, and `submissions_guard` rejects it ("only pending
  submissions can be approved or rejected").
- **Impact:** no security bypass (fails closed). However, users cannot be removed: erasure requests, abuse removal, and
  removal of a compromised account all fail. Once you can no longer delete an account, the remaining option is a manual
  trigger disable.
- **Fix:**
  1. Grant EXECUTE on `private.audit_write` to `supabase_auth_admin`, conditionally, as for provisioning. It stays
     guarded by trigger depth. Update the catalog test.
  2. Drop the foreign key on `reviewed_by`. Attribution should outlive the account, as `audit_log.actor_user_id` already
     does. Alternatively, let the guard allow exactly the FK action (only `reviewed_by` changing to null).
  3. Add auth-suite tests that delete users as `supabase_auth_admin` owning `auth.users` (the probe_02 pattern), including
     a reviewer and a `super_admin`. The `super_admin` case should be audited, not blocked (residual R-a).

### Minor (fix with the B items or before step 12B)

| # | Finding | Evidence | Fix |
|---|---|---|---|
| V6 | A researcher sets `created_at` (and `id`) on insert, so the submission timeline is client-controlled | probe_03 | Column-level INSERT grant without `created_at`, or force `now()` in a BEFORE INSERT trigger |
| V7 | A `super_admin` deleting a submission writes no `audit_log` row (TM: accountability for privileged actions) | probe_03 | Audit `submission.delete` in an INVOKER trigger |
| V8 | `authorize()` defaults `requireAal2 = false`; deny-by-default and ADR-0020 C2 favour aal2 for `super_admin` routes | code read | Default to `true` whenever `allowedRoles` includes `super_admin` (explicit opt-out), with a test. Gate: before the first privileged function (12B) |
| V9 | `authenticated` has USAGE on `private` and EXECUTE on the helpers and `audit_write` | catalog | Safe only while `private` is not exposed by the Data API **or pg_graphql** (*unverified*). Covered by K1 |

## 4. Conditions status

| Condition | Status | Evidence |
|---|---|---|
| S4 (EXECUTE grants) | **Met** for step 11 | catalog: anon has no EXECUTE; PUBLIC none; no `public` function for authenticated; exact allow-lists per role; mutants 07 and 12 |
| S9 (no automatic resume) | **Met in part.** The resume stamp works on every write path (06, mutant 13). The "true to false cancels jobs" half is deferred to the 12B migration (no `agent_jobs` yet), as recorded in the README | Gate K4 |
| R1-a explicit allow-sets | **Met** | catalog policy tests; `has_role(array[...])` everywhere; mutants 02 and 15 |
| R1-b default role server-side | **Met** | literal `'user'`; metadata ignored (03 and my probe_02 on the Auth-role path); mutant 08 |
| R1-c CHECK = roles that exist | **Met** | catalog |
| C1 `super_admin` rows owner-only | **Met** for `super_admin`; **B1** extends it to all roles | 02, mutant 04 |
| C2 MFA | **Met in part**: aal2 for `super_admin` writes, flag owner-only (06). Factor age waits for the publication RPCs | K5 |
| C3 audit | **Met** for role changes, kill switch and reviews (hash chain, append-only, tamper detection); V7 open | 05, 07 |
| C4, C6-C9, F2-F8 | **Not applicable yet**: no `review_status` table exists. They apply to the migration that creates `sources` and `claims` | K5 |
| C5 (TRUNCATE, ownership, no trigger bypass) | **Met on the shim**: no API role has TRUNCATE or owns objects; `service_role` and `authenticated` cannot set `session_replication_role` or disable the C1 trigger (my probe_04). Live behaviour unverified | K1 |
| C10 | **Holds**: the template's "not yet technically enforced" line is unchanged (`git diff --quiet`) | n/a |
| RC1 | **Met**: no API-callable function writes `user_roles`; see decision 1 | catalog |
| RC2 | **Met**: every trigger function is `prosecdef = false` | catalog, mutant 11 |
| ADR-0012 / ADR-0017 | **Met** in `authorize.mjs`: explicit known-role allow-sets, unknown roles dropped, 401/403/503 fail closed, issuer and audience checks. Kill-switch ordering is left to the caller (12B) | mocked tests and node mutants |

**Owner's rules:**

| Rule | Status | Evidence |
|---|---|---|
| Roles are never trusted from the browser | **Met** | The database reads `user_roles` live. `authorize` ignores metadata and JWT roles. The client never sends a role |
| Users never change their own role | **Met** | 02, mutant 03 |
| Only the SQL script promotes | **Not met** | B1, B2 |
| Secret keys never reach the browser | **Met in code** | The client refuses any non-`sb_publishable_` key, and `src/` has no secret names. There is no bundle yet, so the CI bundle scan (K8) is still required |

## 5. The auth engineer's open items: my decisions

**(1) `private.provision_new_user` owned by the migration role: ACCEPTABLE, with pins (K2).**

- **What RC1 guards against:** a `SECURITY DEFINER` function, owned by the migration owner and *callable by a caller*,
  that can write a `super_admin` row.
- **Why this function is different:**
  - it is not in an exposed schema;
  - EXECUTE is revoked from every API role (catalog test) and granted only to `supabase_auth_admin`;
  - it takes no role argument and writes the literal `'user'`;
  - `ON CONFLICT DO NOTHING` means it never changes an existing row (my probe_02: an existing `super_admin` is unchanged
    when the Auth role calls it).
- It meets ADR-0020's text ("no function ever writes a `super_admin` row"), and the RC1 pgTAP line is about exposed
  schemas.
- **Pins required** (because the C1 trigger would let it pass if its body ever changed):
  - pgTAP asserts its exact signature `(uuid, jsonb)`;
  - its EXECUTE ACL is exactly the owner plus `supabase_auth_admin`;
  - the existing-`super_admin`-unchanged behaviour (move my probe into the auth suite);
  - Rowan amends ADR-0020 item 4 to name this single exception.
- **Optional, not required:** a `NOLOGIN` owner with an insert policy `role = 'user'`. It would hold even if the body
  regressed, at the cost of an extra role and a policy.

**(2) Nobody, `super_admin` included, reviews their own submission: I RECOMMEND KEEPING THE TIGHTENING. The owner decides.**

- **For keeping it:**
  - separation of duties is the point of review;
  - the owner's prompt states it for reviewers;
  - ADR-0020 item 3 already requires "not the submitter" for publication;
  - an exception for the most powerful role is the exception an attacker with an XSS in a `super_admin` session would use.
- **Cost:** in a one-human pilot the owner cannot approve their own submissions. A second account with the `reviewer`
  role is the workaround, and it should be a different person.
- **What would change my mind:** an owner decision that `super_admin` submissions are not research outputs. Even then I
  would want it audited as `submission.self_approve`.

## 6. Unverified live-Supabase facts (each needs evidence on a real stack: K1)

1. The migration role (`postgres`) holds BYPASSRLS. Migration 1 asserts it and stops otherwise, so this fails closed.
2. `supabase_auth_admin` is the role that inserts into and deletes from `auth.users` and owns the `auth` schema, so the
   INVOKER sign-up trigger and the B3 deletion path run as it.
3. Supabase's default privileges grant EXECUTE and ALL on new objects to API roles. The migrations revoke explicitly, and
   the catalog test would catch a regression **only if it runs on the real stack**.
4. The SQL editor runs as the table owner, so the C1 owner check and the promote script pass there.
5. `private` is not exposed by the Data API or by pg_graphql.
6. Neither `service_role` nor `authenticator` can `SET ROLE postgres` or set `session_replication_role`. The shim cannot
   test `SET ROLE`, because its session user is the superuser.
7. GoTrue `getUser` rejects tokens of revoked sessions. Otherwise a signed-out JWT is accepted until `exp`, at PostgREST
   too, until C9 lands.
8. pg_graphql reflects only schemas on the request `search_path` (assumed; this is the same question as item 5).

## 7. Conditions after unblocking (gates)

- **K1.** Before any account other than the owner's is created, and before step 12B: run `01_catalog.sql`, the B3 deletion
  tests and probe_04 against a real Supabase stack (CLI local stack in CI with Docker, or the live project after apply).
  The owner records evidence for items 1-8 in §6. Until then, every claim here holds for the shim only.
- **K2.** Pins for decision 1 (above). Gate: with the B fixes.
- **K3.** V8 (`requireAal2` default). Gate: before the first privileged Netlify function.
- **K4.** S9 second half in the 12B migration (redefine `app_settings_guard`, plus a pgTAP test), as the README says.
- **K5.** C2 factor age, C4-C9 and F2-F8, built and tested with the first `review_status` table. C10 stays until then.
- **K6.** V6 and V7. Gate: before step 12B.
- **K7.** Optional hardening H1: `ENABLE ALWAYS` on the guard triggers, only if K1 shows a non-owner role can enter
  replica mode.
- **K8.** Bundle secret scan in CI (`sb_secret_`, `sk-ant-`, `github_pat_`) from the first build. Vite inlines every
  `VITE_*` variable, so a mis-named secret would ship.

## 8. Residual risks (accepted, stated)

- **R-a.** A person holding the secret key can delete any account, including the owner's `super_admin`, through the Auth
  admin API. That is removal, not escalation. After B3 it is audited as `role.revoke`; recovery is the promote script.
- **Owner root of trust.** The SQL editor and table owner can disable any trigger. `verify_audit_chain()` detects later
  edits, but not truncation of the newest rows (the weekly ledger hash covers that).
- **Revoked sessions.** A revoked session's JWT stays valid at PostgREST until it expires (C9 later). `current_uid()`
  enforces `exp`.
- **Tokens in `localStorage`.** `persistSession` stores tokens there. An XSS can steal them (TM-A3: CSP, MFA).

## Re-check request
After B1-B3, I re-run `bash tests/security/step11/run_step11_security.sh` (with the V1, V3 and V6 assertions flipped
to the fixed behaviour) and `bash tests/auth/run_local.sh`, then convert this verdict to sign-off with conditions.

## Re-check (2026-12-10, Vera)

**Verdict: block cleared. SIGN-OFF WITH CONDITIONS** (below). The migrations may be applied to the live project. K1 must
pass before any account other than the owner's exists. Every result below comes from the shim, not from Supabase.

### What changed in my probes (`tests/security/step11/`, my path)

- **probe_01 (B1):** flipped to `throws_ok`. It now checks:
  - `service_role` cannot promote, demote, delete or upsert a role;
  - the user it tried to promote approves nothing;
  - a catalog check using `has_table_privilege` (no write privilege on `user_roles` for anon, authenticated,
    `service_role` or `supabase_auth_admin`);
  - my own copy of the "regressed grant" check: with the grants re-added, the trigger still refuses, including an
    `insert role 'user' ... on conflict do update set role='super_admin'` upsert.
- **probe_02 (B3):** flipped. It now checks:
  - owner-side and Auth-side deletion of reviewers who reviewed something; attribution is kept;
  - deletion of a plain user;
  - deletion of a `super_admin`, audited as `role.revoke`;
  - a direct `audit_write` call by `supabase_auth_admin` is still refused.
- **probe_03 (V6, V7):** flipped. It now checks:
  - `created_at` and `id` cannot be inserted, and `created_at` cannot be updated;
  - a delete is audited with the human actor.
- **New probe_05 (V10):** see below.
- **Runner:** P2 now expects the committed promote script to succeed: role `super_admin`, exactly one audit row. P2c runs
  the same script as `service_role` and expects it to fail with no change. The runner now exits non-zero on failure.
- **Bug in my own probe, fixed:** the first version of the probe_01 catalog check ran after my own grant/revoke, so it could
  not see mutant 17. I moved it first. Mutant 17 now kills it.

### Tests run (local sandbox, PostgreSQL 16.15 + pgTAP 3.36 + SHIM; node v22.23.5)

| Command | Result |
|---|---|
| `bash tests/security/step11/run_step11_security.sh` | 5 files, **40/40 pass**; P2 ok (super_admin, 1 audit row); P2c ok (refused as service_role, role unchanged) |
| Negative control (scratch script, not committed): auth mutants 17-21 plus a "drop `submissions_audit_delete`" mutant applied before my probes | **6/6 killed**, each by a named probe assertion |
| `bash tests/auth/run_local.sh` | 8 files, **229/229 pass**; manual scripts **22/22**; **21/21 mutants killed** |
| `node --test tests/auth/client.test.mjs tests/auth/authorize.test.mjs tests/auth/bundle_secret_scan.test.mjs` | **MOCKED**, 111/111 pass |
| `node tests/auth/node_mutants.mjs` | **MOCKED**, 6/6 killed, including the K3 aal2 default |
| `node tests/auth/bundle_secret_scan.mjs src` | no match. On `netlify/` it flags one comment in `authorize.mjs` line 7. This is expected for server code, and it shows the scan must target `dist/`, not sources |

P2c caveat: the refusal comes from `permission denied for table users` (`auth.users`), not from the guard. The guard
layer is proven separately by probe_01 layer 2 and by 02 test 33.

### Findings status

| Item | Status |
|---|---|
| B1 | **Resolved.** `service_role` is SELECT-only. The guard is owner-only for every role except the sign-up insert of `user`. `set-role.sql` exists and excludes `super_admin`. Catalog test and mutants 17 and 18 cover it |
| B2 | **Resolved.** The committed file runs. `manual_scripts.sh` covers the positive case, re-run, unconfirmed, no match, duplicate, `service_role` and `authenticated` |
| B3 | **Resolved on the shim.** `audit_write` is granted to `supabase_auth_admin` (still trigger-gated). The `reviewed_by` FK is dropped. `08_auth_role_paths.sql` covers it, with mutants 19 and 20 |
| V6, V7 | **Resolved.** Column insert grant; delete audit trigger |
| V8 / K3 | **Resolved.** `requireAal2` defaults to true for `super_admin` matches (mocked test + node mutant) |
| K2 pins | **Tests met** (signature, ACL, behaviour). **ADR-0020 item 4 is not yet amended** (K10) |

### New finding V10 (LOW today; gate before step 12B)

- **Problem:** `private.audit_write`'s only gate is `pg_trigger_depth() > 0`. probe_05 shows that an `authenticated` or
  `service_role` session with direct SQL can create a temp table with a `pg_temp` trigger and forge audit rows with any
  actor and action. `verify_audit_chain()` still reports the log as intact.
- **Not reachable through PostgREST today:** there is no DDL and no dynamic-SQL RPC. It is reachable by any direct
  database login for those roles, or by a future RPC that runs caller-supplied SQL.
- **Already present at the first review:** the grants to `authenticated` and `service_role` were there (V9). The B3 fix
  adds `supabase_auth_admin`, which owns the `auth` schema and can create triggers there. That role is Supabase-managed,
  and the secret key cannot reach it as SQL (*unverified*).
- **Options** (architect/auth engineer; owner decides if RC2 must bend):
  - (a) revoke TEMP on the database from `anon`, `authenticated` and `service_role` (*unverified* that Supabase allows it);
  - (b) inside `audit_write`, refuse unless the action is in a literal per-caller allow-set and `p_actor` equals
    `auth.uid()` when called by `authenticated`;
  - (c) a CI rule: no RPC executes dynamic SQL.

### Conditions after the re-check

| # | Condition | Who / gate |
|---|---|---|
| K1 | On a real Supabase stack: `01_catalog.sql`, `08_auth_role_paths.sql`, probe_02, probe_04 and probe_05. Record the evidence for §6 items 1-8, plus whether API roles have TEMP or any direct login | **Owner / live project.** Before any second account and before 12B |
| K4 | S9 cancel-on-disable in the 12B migration | Auth engineer, 12B |
| K5 | C2 factor age, C4-C9 and F2-F8 with the first `review_status` table; C10 stays until then | Auth engineer, that migration |
| K7 | Optional `ENABLE ALWAYS` on the guards, only if K1 shows replica mode is reachable | After K1 |
| K8 | Wire `bundle_secret_scan.mjs dist/` into CI as a required check. Also: make it fail rather than silently skip files of 5 MB or more; legacy JWT `service_role` keys are not matched, so confirm the legacy keys are disabled (K1) | **Owner** (`.github/` is owner-only). Before the first deployed build |
| K9 | V10: one of options (a)-(c), with a test that flips probe_05 | Auth engineer + architect. Before 12B |
| K10 | Doc drift. `data-architecture.md` §3 and §5 still say `user_roles` is writable by the "secret-key admin path" / server "all". ADR-0020 item 4 still offers a NOLOGIN role RPC (the guard now rejects it) and does not name the `provision_new_user` exception | Architect (Rowan). Before 12B |
| D2 | Open owner decision: nobody, `super_admin` included, reviews their own submission (my recommendation is unchanged) | **Owner** |

Residual risks in §8 are unchanged. R-a is now verified as audited on the shim (probe_02, 08).
