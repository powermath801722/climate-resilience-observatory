# ADR-0020: Only a human `super_admin`, through one audited RPC, can move a record to `published`; a trigger rejects every other path; the PR-based publish path waits for decision D

- Status: proposed (2026-12-10, Rowan; step-10 follow-up). Reviewers: Vera (security sign-off, binding), Kai. Which
  role publishes besides `super_admin` is owner decision P3 (report template); where the canonical copy lives is P2;
  how urgent withdrawal overrides immutability is P11. This ADR fixes the enforcement mechanism only.
- Amends ADR-0007 (publication right), `data-architecture.md` §1 principle 6, §2 and §5. Carries the methodology
  auditor's blocking finding B1 on `docs/research/report-template-and-flow.md` (S10 required controls 1-4) and red-team
  item 6 fix 2 (`docs/research/audits/red-team.md`).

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

## Decision
1. **Scope.** The rule covers every table with a `review_status` column: `sources`, `claims`, and the report tables if
   P2 puts reports in the database (`report_versions`, not designed yet). Data products (`dataset_versions`,
   `tract_metrics`) do not use `review_status`; they are published by the human-merged `data/releases/CURRENT` PR
   (ADR-0014), whose gate is decision D (item 6).
2. **Who may set which state** (vocabulary in `data-architecture.md` §2a):
   - `draft`, `in_review`, `ready`: server code, agents (through server code) and humans with write rights.
   - `published`, `superseded`, `retracted`, `withdrawn` ("public states"): only the RPCs in item 3.
3. **Publication RPCs (gate: step-11 migrations, with ADR-0017 item 6).** `publish_records(table, ids[], note)`,
   `retract_record(table, id, reason)`, `withdraw_record(table, id)` in an exposed schema, `SECURITY DEFINER`,
   `SET search_path = ''`, `REVOKE EXECUTE ... FROM PUBLIC, anon` and granted to `authenticated` only. Inside, before any
   write, each RPC checks, and rejects with one generic error if any check fails:
   - the request's JWT `role` claim is `authenticated` (not `service_role`, not `anon`);
   - `auth.uid()` is not null and `is_super_admin()` is true (or, after P3, a publishing role an ADR grants per
     ADR-0017 item 2);
   - recent sign-in, using the same claim Sol specifies for ADR-0017 item 6 (*unverified*); MFA (`aal2`) if the owner
     makes MFA required (STATUS decision 3);
   - for `published`: every row is `ready`; for reports, the caller is not the human submitter (BUILD-PLAN step 11);
     `verification <> 'unverified'` (security-architecture T14).
   It then sets a transaction-local marker (`set_config('app.publication_rpc', 'on', true)`), writes the state,
   `reviewed_by = auth.uid()`, `reviewed_at = now()`, marks the previous published version `superseded` in the same
   transaction, and writes `audit_log` (`publish`, `retract`, `withdraw`) through the insert-only function.
4. **Trigger (gate: step-11 migrations).** `BEFORE INSERT OR UPDATE` on each table in item 1:
   - rejects any insert whose `review_status` is a public state, and any update that changes `review_status` to or from a
     public state, unless the marker is `on` **and** the JWT `role` claim is `authenticated` **and** `is_super_admin()`
     (checks repeated, so a direct `UPDATE` by a signed-in `super_admin` that skips the RPC also fails);
   - rejects any change to content columns, `content_sha256` or provenance columns of a row in a public state; corrections
     are new rows with `supersedes` (§1 principle 4). The one exception is `withdraw_record`, which may redact content
     (P11);
   - checks transitions against `data-architecture.md` §2a.
   Consequence: the secret key (`service_role`), and therefore every agent job, the worker, `db-sync` and the SQL editor
   used through the API, cannot publish. Agent and background code never receives a user's access token (ADR-0015 item 2
   passes ids only), so it cannot act as the `authenticated` caller.
5. **pgTAP tests (gate: step-11 CI; none has run).** For each table in item 1, as {`anon`, every role in `user_roles`, an
   unknown role, `service_role`, `super_admin` by direct `UPDATE`, `super_admin` through the RPC with a stale sign-in,
   `super_admin` through the RPC with a recent sign-in}: only the last may reach a public state. Plus: insert with
   `published` rejected for every caller; content update on a published row rejected; `published` from a non-`ready` row
   rejected; RPC called with a `service_role` JWT rejected; one `audit_log` row per successful call. This test is the
   "agent-runner credentials cannot publish" proof the report template's §11 enforcement line links to.
6. **PR-based publish path (P2 options a and c). Precondition: decision D.** Under (a) or (c) the repository copy is
   what Netlify serves, so the merge itself publishes and no database trigger can gate it. That path may be offered only
   when decision D is enabled with: PR required, required CI checks, code-owner review on the published-reports path
   (name set by P2), no bypass actors (no Actions or agent token). Until then the only publish path is item 3. Under (c)
   the database mirror never becomes `published` by `db-sync`: the mirrored row stays `ready` and the human publishes it
   with item 3, recording the merge commit SHA. Repository-sourced `sources` and `claims` follow the same rule:
   `db-sync` loads them as `ready`; the owner publishes each import batch with one `publish_records` call.
7. **Screen text.** The report template's "Enforcement: not yet technically enforced" line stays until items 3-5 are
   built, the pgTAP test has run in CI, and Vera has signed off; for the PR path, also until item 6 holds.

## Consequences
- An agent job, `db-sync` or any secret-key path cannot publish, even with a bug; publishing costs one human action per
  report or import batch.
- **Residual for Vera:** the secret key may also reach the Supabase Auth admin API, which could let its holder sign in
  as the `super_admin` (for example by generating a sign-in link). Whether that is possible with `sb_secret_` keys, and
  whether required MFA blocks it, is *unverified*. Mitigations if it is: required MFA (`aal2`) on the RPCs, and an
  owner-visible `audit_log` entry per publication.
- Whether `service_role` can disable triggers or set `session_replication_role` is *unverified*; it is not reachable
  through the Data API, but Sol confirms at step 11. The `migrate` workflow (human-gated Environment) can, by design.
- Whether PostgREST lets a caller set the `app.publication_rpc` setting is *unverified* (expected no, because
  `set_config` is not in an exposed schema); the trigger's repeated role checks hold either way.
- One more `SECURITY DEFINER` family to keep in the ADR-0017 pgTAP grant matrix.

## Alternatives
- **RLS only (no trigger).** `service_role` bypasses RLS, so this does not stop the secret key. Rejected.
- **Let `db-sync` write `published` after a merge.** Needs `db-sync` to be distinguishable from other secret-key callers,
  i.e. a separate Postgres login role and a new secret (a security-boundary change for Vera and the owner). Not chosen;
  reopen if per-batch publishing proves too costly.
- **Column privileges only** (revoke `UPDATE (review_status)`). Does not cover inserts or `service_role`. Kept as a
  defence in depth option for Sol, not relied on.
- **Database-only publication (P2 b) as the sole path.** Simplest and independent of decision D, but the owner and the
  research director prefer (c). This ADR supports both; (c) waits for D.

## Sources (retrieved 2026-12-10)
- `docs/research/report-template-and-flow.md` S10, sign-off map, P2, P3, P11, auditor finding B1 (project file)
- `docs/research/audits/red-team.md` item 6; `docs/research-governance.md` §3; `docs/STATUS.md` decision D
- ADR-0007, ADR-0014, ADR-0015 item 2, ADR-0017 items 2 and 6; `data-architecture.md` §1, §2, §2a, §5;
  `security-architecture.md` T14
- No platform page was read for this ADR; every Supabase or PostgreSQL behaviour above is marked *unverified*.
