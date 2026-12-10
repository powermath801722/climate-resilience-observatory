# Data architecture

Status: proposed (2026-12-10). Database: Supabase Postgres with RLS on every table in exposed schemas; PostGIS enabled in schema
`extensions` ([ADR-0004](decisions/ADR-0004-postgis-yes-limited.md)). Free-tier database cap is 500 MB, so large rasters and
documents live in Storage or static release bundles, never in Postgres (see [platform-limits.md](platform-limits.md)).

> Pending changes from the 2026-12-10 design review ([design-review.md](design-review.md)), not yet applied below:
> `dataset_versions` becomes one row per layer with `release_version`, `source_version`, `source_last_modified`, `licence`,
> `attribution`, `variable_kind`, `quantity_kind`, `spatial_support`, `geography_vintage`, `status_flags[]`, and stores
> `manifest_path` + `manifest_sha256` instead of full manifests; `retrieval_method` gains pipeline values;
> `app_settings.current_data_release` is dropped, and `agents_resumed_at`, `dispatcher_last_run_at` are added;
> `agent_jobs.requeued_at` is added; `change_proposals` gains `diff_sha256` and becomes immutable; `geographies.geom` holds
> lookup-grade geometry with `simplify_tolerance_m`; `tract_metrics` holds only published metrics for two releases;
> release files live in the repo and GitHub Release assets, not Storage (ADR-0013 to ADR-0018, proposed).
> Wave 4 additions (2026-12-10): `dataset_versions.uncertainty_text` (required) and `variable_kind` as a controlled
> vocabulary (`observation`, `satellite_retrieval`, `reanalysis_model_estimate`, `projection`, `survey_estimate`,
> `model_based_estimate`); LST loads into `tract_metrics` as long-format rows `lst_mean_degC`, `lst_p90_degC`, `clear_frac`,
> `st_unc_mean_K`, `n_valid_px`, and no LST row loads without its `clear_frac` and `n_valid_px` rows (ADR-0014 items 4,
> 6); `change_proposals.files` holds full new content only, never a patch, and `diff_text` is computed by the server
> (ADR-0016 item 0); a trigger on `app_settings` sets `agents_resumed_at` and cancels jobs on every flag change
> (ADR-0015 item 3); RPC EXECUTE grants per ADR-0017 item 6.
> Step-10 follow-up (2026-12-10): `review_status` gains `ready`, `superseded`, `withdrawn` (§2a); public states are set
> only by the publication RPCs and enforced by a trigger and pgTAP tests (ADR-0020, proposed; gate: step-11 migrations).
> Vera's review (2026-12-10, `docs/security/step10-followup-review-2026-12-10.md`): approve with conditions C1-C10, now in
> ADR-0020 and §2a below; `user_roles` cannot gain a `super_admin` row from the secret key (C1, §3).
> Step-11 alignment (2026-12-10, security condition K10, `docs/security/step11-security-review-2026-12-10.md`): §2a C1/RC2,
> §3 (`user_roles`, `profiles`, `submissions`, `audit_log`, `app_settings`) and §5 now describe what
> `supabase/migrations/` builds. Built, tested only on a local PostgreSQL 16 shim, **not applied to the live project**
> (`supabase/README.md`).

## 1. Principles

1. **Every number has provenance.** Any metric shown on the map or in a claim traces to a `dataset_version` (inputs, code commit,
   parameters, hashes) and any claim traces to a `source` and a location in that source.
2. **Observation vs projection vs model output** is an explicit column, never inferred from a name.
3. **Area-level only.** Tract metrics describe areas, not individuals (ecological-fallacy guard); the schema has no person-level
   health data.
4. **Immutable versions.** Dataset versions and claims are append-only; corrections create a new row that `supersedes` the old one.
5. **Region is data.** `regions` and `geographies` make the pilot counties one configuration among many.
6. **Agents write drafts, humans publish.** Agent-created rows enter with `review_status = 'draft'`; agents may advance them to
   `ready` at most. Only a human `super_admin` (or a publishing role a later ADR grants, owner decision P3) can set `published`,
   and only through the publication RPCs; a trigger rejects every other **code path**, including server code holding the
   secret key (ADR-0020). Outside it (Vera F1): a person deliberately holding the secret key, and the owner's SQL editor,
   which runs as the database owner (*unverified*) and is an owner root of trust.

## 2. Provenance fields (shared column set)

Applied to `sources`, `datasets`, `dataset_versions`, `claims`, `tract_metrics` where meaningful:

| Column | Type | Meaning |
|---|---|---|
| `created_by` | uuid | `auth.users.id` of human, or null when created by an agent |
| `created_by_agent` | text | agent id + prompt version, e.g. `heat-health-expert@2026-12-10` |
| `agent_job_id` | uuid | job that produced the row |
| `model_id` | text | exact Claude model id used, e.g. `claude-sonnet-5-5` |
| `retrieved_at` | timestamptz | when the external content was fetched |
| `retrieval_method` | text | `openalex`, `crossref`, `europepmc`, `pubmed`, `url_fetch`, `pipeline`, `manual` |
| `verification` | text | `crossref` / `openalex` / `url` / `unverified` (same vocabulary as the research brief) |
| `content_sha256` | text | hash of the fetched bytes (documents) or file (datasets); for `sources`/`claims`, the value the publisher must pass back to publish (ADR-0020 C6) |
| `review_status` | text | `draft` / `in_review` / `ready` / `published` / `superseded` / `retracted` / `withdrawn` (§2a) |
| `reviewed_by`, `reviewed_at` | uuid, timestamptz | human who made the last public-state change; writable only by the publication RPCs (`publication_owner` context; ADR-0020 F7) |
| `supersedes` | uuid | previous version of the same logical record |

### 2a. `review_status` states and transitions

Used by `sources`, `claims` and, if owner decision P2 puts reports in the database, the report tables. Data products
(`dataset_versions`, `tract_metrics`) do not use it; their status follows the release pointer (ADR-0014). Matches the
report template's front-matter `status` and its "Status labels the user sees" table.

| State | Meaning | Set by | Allowed next | Who can read (RLS, §5) |
|---|---|---|---|---|
| `draft` | Written, not reviewed | server, agents, author | `in_review` | `super_admin` (author access waits for a role ADR, ADR-0017 item 2) |
| `in_review` | Checks running; reviewers named | server, agents; the trigger, when a `ready` row's content changes (C6) | `draft` (returned: "Revise"), `ready` | `super_admin` (reviewer access: same) |
| `ready` | Audit passed, marked ready; waiting for a human | server (the research director's ready mark) | `published`, `draft`, `in_review` (automatic on any content or `content_sha256` change, C6) | `super_admin` (publisher role: P3) |
| `published` | Published by a human; immutable | `publish_*` RPC only, with the reviewer's `content_sha256` per id (C6) | `superseded`, `retracted`, `withdrawn` | everyone |
| `superseded` | Replaced by a newer published version (`supersedes` on the new row) | `publish_*`, in the same transaction that publishes the successor; target must be the same table and logical record (F6) | `withdrawn` | everyone, with banner |
| `retracted` | Withdrawn with a public reason; text stays readable | `retract_*` RPC only | `withdrawn` | everyone, with banner |
| `withdrawn` | Urgent withdrawal for possible disclosure of restricted data; content redacted | `withdraw_*` RPC only | none (re-issue is a new row) | everyone sees id, version, status and the generic reason only |

Not states: "Revise" is a return to `draft` with a review record; "Contested" is an attribute of the content (answer type,
`claim_links`), and a published report can be contested; "Researcher note" is a separate record kind (owner decision P7).
Public states (`published`, `superseded`, `retracted`, `withdrawn`) are terminal for content: corrections are new rows.
How `withdrawn` overrides the immutable-snapshot rule is owner decision P11; the redaction mechanism waits for it.

**Enforcement conditions (Vera, 2026-12-10; ADR-0020; gate: step-11 migrations; nothing built, no test run).** RPC names
above are per table (`publish_sources`, `publish_claims`, ...) or take a closed enum; never a table-name string (C7).

| Id | Rule for these states |
|---|---|
| C1 | As built at step 11 (stricter than first written): the trigger `user_roles_guard` rejects **every** insert, update or delete on `user_roles` unless `current_user` is the table owner, except an insert of the literal role `user` (sign-up, §3). Every role change, `super_admin` and the other roles alike, is made only by the owner-run scripts `supabase/manual/promote-super-admin.sql` and `supabase/manual/set-role.sql` (or a migration); never by an RPC, API route or the secret key (RC1, ADR-0020 item 4). |
| RC2 | Every trigger function is `SECURITY INVOKER` (a definer trigger sees its own owner as `current_user`); pgTAP (`tests/auth/01_catalog.sql`) asserts `prosecdef = false`. Privileged work a trigger needs is in a separate definer function that the API cannot call (`private.provision_new_user`, `private.audit_write`). |
| C2 | Publication RPCs require `aal2` and a verified factor at least 7 days old (owner confirms; ADR-0020 decisions). |
| C3 | Every public-state change writes one `audit_log` row; the owner compares it weekly with the Auth logs; `withdraw_*` contains. |
| C4 | RPCs are owned by the `NOLOGIN` role `publication_owner`; the trigger requires `current_user = 'publication_owner'` plus the JWT role and `is_super_admin()` checks. No GUC marker. |
| C5 | Trigger also fires `BEFORE DELETE`: no row in a public state can be deleted. `TRUNCATE` revoked from `anon`, `authenticated`, `service_role`; none of them owns these tables. |
| C6 | Publication binds the `content_sha256` the reviewer saw; a content change on a `ready` row returns it to `in_review`. |
| C7 | No dynamic SQL from caller text in the RPCs. |
| C8 | Only the browser calls the publication RPCs; functions never forward a user JWT to PostgREST. |
| C9 | Recent sign-in from the `amr` timestamp plus a live `auth.sessions` row; fails closed (claim names *unverified*, Sol confirms). |
| C10 | The report's "Enforcement" line changes only after the pgTAP suite has run in CI and Vera re-checked it, and it names what is not covered: "a person holding the server key or the database owner account". |
| F7 | `reviewed_by` and `reviewed_at` change only in the `publication_owner` context. |
| F8 | pgTAP finds every table with a `review_status` column and asserts the trigger is on it. |

`db-sync` loads repository-sourced `sources` and `claims` as `draft` or `ready` only; a row whose hash matches is skipped
even if it is now `published`, and a trigger rejection fails the run (Vera U2).

## 3. Tables

### Reference and geography

- **regions** `(id text pk, name, state_fips, county_fips text[], crs, bbox geometry(Polygon,4326), config jsonb)`
- **geographies** `(geoid text, vintage int, region_id fk, geo_type text check in ('tract','block_group','county'), name,
  geom geometry(MultiPolygon,4326) simplified, area_land_m2, pk (geoid, vintage))` — tract boundaries change by census vintage, so
  vintage is part of the key.

### Evidence library

- **sources** — one row per citable work or dataset descriptor. CSL-JSON-compatible: `id text pk` (e.g. `lastname2019-keyword`),
  `type`, `title`, `authors jsonb`, `institution`, `issued_year`, `container_title`, `doi` (lowercase, unique when present), `url`,
  `study_design`, `evidence_class` (primary / systematic-review / meta-analysis / assessment / official-report / dataset /
  technical-doc / commentary), `geography`, `findings_summary`, `limitations`, `division`, `retraction_status` (from Crossref
  `update-to`), `storage_path` (PDF in Storage, if licence allows), plus provenance fields. Loaded from
  `docs/research/_sources/*.json` by a CI-validated import.
- **claims** — `claim_id text pk` (e.g. `heat-health-001`), `division`, `claim_text`, `source_id fk`, `location` (abstract / section),
  `evidence_class`, `confidence` (high/moderate/low), `claim_type` (association / causal / descriptive / projection / intervention_effect),
  `spatial_scope`, `temporal_scope`, `caveats`, provenance fields. Loaded from `docs/research/_claims/*.csv`.
- **claim_links** `(claim_id, related_claim_id, relation in ('supports','contradicts','qualifies'))` for live disagreements.

### Data products

- **datasets** — logical dataset: `id`, `name`, `publisher`, `licence`, `url`, `variable_kind` (`observation` / `projection` /
  `model_estimate` / `survey_estimate`), `measure` (e.g. `land_surface_temperature` vs `air_temperature` — never conflated),
  `spatial_resolution`, `temporal_coverage`, `known_limitations`.
- **dataset_versions** — `id uuid`, `dataset_id`, `version` (semver or `YYYY.MM.N`), `pipeline_commit_sha`, `pipeline_run_url`
  (GitHub Actions run), `parameters jsonb`, `input_manifest jsonb` (each raw input URL + hash + retrieved_at), `output_manifest jsonb`
  (files, hashes, sizes, storage paths), `qa_report jsonb`, `status` (`candidate` / `current` / `deprecated`), provenance fields.
- **tract_metrics** — long format: `(dataset_version_id, geoid, vintage, metric, value numeric, moe numeric null, ci_low, ci_high,
  n_obs, unit, period_start, period_end, flags text[])`. `moe` is required for ACS-style survey estimates; `flags` carry QA notes
  (e.g. `cloud_contaminated`, `small_population`). Size is small (a few metrics x a few thousand tracts x few periods).

### Projects and agents

- **projects** — research projects/questions: `id`, `title`, `question`, `owner`, `status`, `region_id`.
- **agents** — catalogue: `id`, `name`, `tier` (`lead` / `synthesis` / `extraction`), `default_model_id`, `effort`, `system_prompt_path`
  (in repo), `prompt_version`, `allowed_tools text[]`, `can_propose_changes bool`.
- **agent_conversations / agent_messages** — `role`, `content jsonb` (full Claude content blocks), `model_id`, `usage jsonb`
  (input/output/cache tokens), `stop_reason`, `cost_usd_estimate`, `created_at`.
- **agent_jobs** — see §4.
- **agent_job_artifacts** — outputs of jobs: drafts, tables, candidate sources/claims (`kind`, `storage_path` or `content jsonb`).
- **fetched_documents** — every external document an agent read: `url`, `final_url`, `http_status`, `content_type`, `content_sha256`,
  `retrieved_at`, `bytes`, `storage_path`, `untrusted bool default true`, `injection_scan jsonb`. Lets reviewers see exactly what text
  could have influenced an agent.

### Change management and governance

- **change_proposals** — `id uuid`, `agent_job_id`, `title`, `rationale`, `files jsonb` (path, operation add/modify/delete, new content
  or patch, sha256), `diff_text`, `base_commit_sha`, `allowlist_check jsonb` (server result), `status` (`pending_review` / `rejected` /
  `approved` / `pr_open` / `merged` / `closed` / `failed`), `approved_by`, `approved_at`, `github_branch`, `github_pr_number`,
  `github_pr_url`, `ci_status`, `last_error`.
- **audit_log** — append-only: `id bigserial`, `at timestamptz default now()`, `actor_user_id`, `actor_agent`, `action` (e.g.
  `job.enqueue`, `proposal.approve`, `pr.create`, `kill_switch.on`, `role.grant`, `secret.rotate.noted`), `target_table`, `target_id`,
  `request_ip`, `details jsonb`, `prev_hash`, `row_hash` (hash chain for tamper evidence). No UPDATE/DELETE grants to any role;
  `actor_user_id` has no FK so the log outlives the account; no email or token in any row. Two insert paths, both
  `SECURITY DEFINER` (step 11): `public.audit_append` for the server key only (rejects `anon`/`authenticated` JWTs), and
  `private.audit_write`, callable only from inside a trigger (`pg_trigger_depth() > 0`), granted to `authenticated`,
  `service_role` and, where the role exists, `supabase_auth_admin` (so deleting an auth user can fire the `user_roles`
  audit trigger; role name *unverified* on the live project). Known gap: Vera V10, a direct SQL login can forge rows via a
  temp-table trigger; to close before step 12B.
- **app_settings** — singleton row (step 11): `agents_enabled`, `proposals_enabled` (both default `false`, fail closed),
  `require_mfa_super_admin` (default `true`; changeable by the table owner only, trigger), `agents_resumed_at` (set by
  trigger only), `updated_at`, `updated_by`. `max_concurrent_jobs`, `daily_token_budget`, `current_data_release` are
  planned for 12B. Read by every function on every request (kill switch). Writes: the server key (`service_role` has
  `UPDATE`) or owner SQL; `super_admin` RPCs come in 12B.
- **user_roles** (step 11) — `(user_id pk, role in ('user','researcher','reviewer','super_admin'), granted_at)`; one role
  per user. The step-11 schema does not use the earlier `editor`/`viewer` names (check constraint). `service_role` has `SELECT` only; `authenticated` may read
  its own row (`super_admin`: all rows); no API role has a write grant or policy. The guard trigger
  (`private.guard_user_roles`, `SECURITY INVOKER`, ADR-0020 C1) rejects every write not made as the table owner, the secret
  key included, with one exception: an insert of the literal role `user`. That insert comes only from sign-up:
  the `auth.users` insert trigger `private.handle_new_user` (`SECURITY INVOKER`) calls `private.provision_new_user`
  (`SECURITY DEFINER`, `search_path = ''`, EXECUTE only for the owner and `supabase_auth_admin`), which writes the
  profile and `user`, never reads a role from user or app metadata, and takes no role argument. **All role changes**
  (to `researcher`, `reviewer`, `super_admin`, or back to `user`) are owner-run scripts in the Supabase SQL editor:
  `supabase/manual/promote-super-admin.sql` and `supabase/manual/set-role.sql` (the latter refuses `super_admin` and
  refuses to demote one). There is no role RPC: the optional one in ADR-0020 item 4 was not built and would now be
  rejected by the trigger. Every change is audited by an `INVOKER` trigger through `private.audit_write`. Which routes the
  non-`super_admin` roles may use is still ADR-0017 item 2 (deny by default).
- **profiles** (step 11) — `user_id`, `display_name` (≤ 100), `created_at`. No role column, no email. Users may update
  only their own `display_name` (column grant).
- **submissions** (step 11) — `created_by`, `title`, `body` (≤ 20 000 chars, ADR-0010), `status` (`pending` /
  `approved` / `rejected`), `reviewed_by`, `reviewed_at`, `review_note`. `researcher` (or `super_admin` with `aal2`)
  inserts; `reviewer` (or `super_admin` with `aal2`) approves or rejects. **Nobody, `super_admin` included, reviews their
  own submission** (RLS and the `INVOKER` guard trigger); this tightening is open owner decision **D2** (Vera recommends
  keeping it). `reviewed_by` has **no FK** to `auth.users` (attribution outlives the account, like `audit_log`), and is
  forced to the caller by the trigger. The server key has `SELECT` only and no uid, so it cannot approve.
- **rate_limit_counters** — `(user_id, bucket, window_start, count)` for per-user limits beyond Netlify's per-IP rules.

## 4. agent_jobs (queue) columns

`id uuid pk, project_id, agent_id, requested_by, kind ('research'|'synthesis'|'proposal'|'pipeline_dispatch'),
status ('queued'|'running'|'waiting_review'|'succeeded'|'failed'|'cancelled'), priority int, input jsonb, state jsonb (checkpoint),
step int, max_steps int, attempts int, max_attempts int default 3, lease_owner text, lease_expires_at timestamptz,
budget_tokens int, spent_input_tokens, spent_output_tokens, spent_usd numeric, idempotency_key text unique, last_error text,
created_at, updated_at, finished_at`. Claiming uses an RPC with `FOR UPDATE SKIP LOCKED` (details in
[ADR-0006](decisions/ADR-0006-job-queue-postgres-leases.md)).

## 5. RLS summary

| Table | anon | authenticated | super_admin | server (secret key) |
|---|---|---|---|---|
| regions, geographies, datasets, dataset_versions(status=current), tract_metrics, sources/claims (`published`, `superseded`, `retracted`) | select | select | all | all |
| sources/claims (`withdrawn`) | id, version, status, generic reason only (view) | same | select | select |
| sources/claims (`draft`, `in_review`, `ready`) | - | - | select/update | all |
| projects | - | own rows | all | all |
| agents, agent_* , fetched_documents, change_proposals | - | - | select (+ update status via RPC) | all |
| audit_log | - | - | select | insert via function only |
| app_settings | - | - | select (update via 12B RPCs that check `aal2` and write audit_log; `require_mfa_super_admin`: owner SQL only) | select, update (trigger-audited; `require_mfa_super_admin`: no) |
| user_roles | - | own row (select) | select all; **no writes** (C1) | select only; **no writes** (C1) |
| profiles | - | own row; update own `display_name` | select all | select |
| submissions | - | own rows; `researcher` inserts; `reviewer` reads all and reviews others' pending rows | all with `aal2`; never reviews own (D2) | select |

**Public states are not covered by "all" above.** For `super_admin` and the server (secret key) alike, moving a row into
or out of a public state, editing or deleting a row in one, or truncating the table, is rejected (ADR-0020 trigger and
C5 privileges) unless it comes through a publication RPC called by a human `super_admin`. RLS cannot do this alone,
because the secret key bypasses RLS. Every `user_roles` write, any role, is made only as the table owner (C1): a
migration or the owner's scripts `supabase/manual/promote-super-admin.sql` and `set-role.sql`, never an RPC (RC1). The
only other write is the sign-up insert of `user` by `private.provision_new_user` (§3).
The owner's SQL editor (database owner) is outside these controls (F1).

Role check helper: `is_super_admin()` SQL function reading `user_roles` for `auth.uid()`; index `user_roles(user_id)`. RLS policies are
tested with pgTAP in CI (Supabase recommends pgTAP for policy tests).

## 6. Files outside Postgres

| Artifact | Location | Why |
|---|---|---|
| Release bundles (GeoJSON/PMTiles, CSV, manifest) | `data/releases/<v>/` in repo when small; Supabase Storage bucket `releases` (public read) when larger | static, cacheable; 50 MB per file on Supabase Free |
| Raw satellite scenes, intermediates | not stored; re-fetched by pipeline (cached in Actions cache, 10 GB/repo) | reproducibility from manifest, storage limits |
| Evidence PDFs | Storage bucket `evidence` (private), only when licence allows | copyright |
| Agent artifacts | Storage bucket `agent-artifacts` (private) | size |
