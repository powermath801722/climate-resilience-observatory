# ADR-0017: Agent and approval routes are `super_admin` only; every other or unknown role is denied until an ADR grants it

- Status: proposed (2026-12-10, Rowan); revised in Wave 4 (2026-12-10) for Vera's conditions S4 and S6 and the role-name
  conflict found in revision (design-review.md §12, item R-1). Reviewers: Vera, Kai. Which roles exist beyond
  `super_admin`, and what they may do, is an owner decision (with Miriam, research director, and Sol,
  supabase-auth-engineer); this ADR only fixes the default.
- Amends ADR-0007 (adds a role-to-route rule). Implements TM-A1, TM-A4 / TM-F6; carries S4 and S6 from
  `docs/security/design-review-security-review-2026-12-10.md`.

## Context
- `data-architecture.md` defines `user_roles.role in ('super_admin','editor','viewer')`. `docs/BUILD-PLAN.md` (owner
  adaptation "Step 11 roles") keeps the guide's roles "user by default, researcher, reviewer, super_admin" in
  `user_roles`, and step 12B item 5 adds a workspace for "researchers and reviewers". The two role vocabularies disagree,
  and `research-governance.md` and data-architecture.md disagree on who may publish
  (`knowledge/software-architect/open-questions.md` item 2). A role added later could silently gain agent or approval
  rights (TM-A4).
- Vera (S6): the anonymous live-weather proxies and the PR-status poll were in no scope or route table.
- Vera (S4): new RPCs have no EXECUTE-grant rule, so a signed-in browser could call queue and admin RPCs through the
  Supabase API.

## Decision
1. **Role-to-route table** (server-checked after `ENV_OK` and JWT, ADR-0012). "Other role" means every role in
   `user_roles` other than `super_admin` (as built at step 11: `user`, `researcher`, `reviewer`) and any unknown
   string. The codes shown apply while both switches allow; when `AGENTS_ENABLED` is off,
   every `agents` and `proposals` route returns the generic `503` to every caller first (ADR-0012 item 6).

| Route | Scope (ADR-0012 item 5) | `super_admin` | other role | anonymous |
|---|---|---|---|---|
| `POST /api/agents/chat`, `/api/jobs` (enqueue, status) | `agents` | allow | 403 | 401 |
| `POST /api/proposals/:id/approve` | `proposals` | allow | 403 | 401 |
| `GET /api/proposals/:id/pr-status` (**new**, S6) | `proposals` | allow (GET only) | 403 | 401 |
| `GET`/`POST /api/admin/kill-switch` | `exempt` | allow | 403 | 401 (S10 pre-filter) |
| Live weather proxies, e.g. `GET /api/public/nws-alerts`, `nws-forecast`, `openmeteo-forecast` (names proposed) | `public` | allow | allow | allow |
| Published data and evidence (RLS, publishable key) | n/a | read | read | read |

2. **Roles.** Step 11 may create the roles the owner's BUILD-PLAN names. None of them gains any right on an agent,
   approval or admin route, or on any RPC in item 6, until a new ADR lists it in this table with its RLS policies and its
   per-user daily limits. Mapping `researcher`/`reviewer` onto `editor`/`viewer` is not done here (owner decision 8).
   **As built at step 11 (2026-12-10, Vera K10):** `user_roles.role` is one of `user` (sign-up default), `researcher`,
   `reviewer`, `super_admin`; `editor`/`viewer` are not in the schema. The non-`super_admin` roles have rights only on
   `submissions` (`researcher` submits, `reviewer` reviews others' submissions; nobody reviews their own, owner decision
   D2) and on their own `profiles` row; no agent, approval or admin route or RPC. Role changes are owner SQL scripts only
   (ADR-0020 item 4; `data-architecture.md` §3).
3. The role check compares against an explicit allow-set per route; it never uses "role is not viewer".
4. **`public` scope** (Vera S6; gate: before the first `public` function is written, step 12A or 12B, whichever builds
   the live-weather proxies first):
   - A function may declare `public` only if its name is in an explicit allow-list in `_lib/killSwitch` (proposed).
   - It imports none of `_lib/anthropic`, `_lib/github` or any Supabase client built with the secret key (static import
     test in CI).
   - It calls only upstream hosts fixed in code; every parameter is validated (latitude and longitude inside the region
     bbox from `data/regions/<region>.yaml`, enums for products); no URL or host is read from the request.
   - It sets `config.rateLimit` and `Cache-Control` (alerts 60 s, forecasts 15-60 min, design-review §3) in code.
   - It makes no database write.
   - Residual (S1): on Free it still runs with every secret in its environment; only its code limits what it reads.
5. **PR-status route** (Vera S6, amends ADR-0016 item 6; gate: step 12B): `super_admin` only, scope `proposals`, GET
   only. The PR number is read from the `change_proposals` row, never from the request. The server stores only the mapped
   state enum (`pr_open`, `merged`, `closed`); PR bodies, comments and review text are never stored (threat model §4.6).
   It runs in a sync function that reads `GITHUB_TOKEN_AGENT` for one `GET pulls/{n}`, so it is listed in the secrets
   inventory as a reader of that token.
6. **RPCs follow the same deny-by-default rule** (Vera S4; gate: **before the step-11 migrations**):
   - Worker and queue RPCs (`claim_job`, `dispatch_candidates`, checkpoint, finish and requeue RPCs) live in a schema that
     the Supabase API does not expose, or carry `REVOKE EXECUTE ... FROM PUBLIC, anon, authenticated` followed by a
     `GRANT` to the server role only.
   - RPCs the browser may call (the `super_admin` actions, ADR-0015 and ADR-0016) check `is_super_admin()` and, where
     required, recent authentication **inside** the function. They are `SECURITY DEFINER` with `SET search_path = ''`.
   - The lookup RPCs (`tracts_containing`, `tracts_in_bbox`, ADR-0018) are the only RPCs granted to `anon`; they are
     read-only.
   - The publication RPCs (`publish_*`, `retract_*`, `withdraw_*` per table, owned by `publication_owner`, ADR-0020) are `super_admin` RPCs under
     this item, with the extra human-caller checks in ADR-0020 item 3.
   - pgTAP test: every RPC × {anon, every role in `user_roles`, an unknown role, `super_admin`} gives the expected allow or
     deny.
   - Sol specifies which JWT claim carries "recent sign-in" (*unverified*). Vera (ADR-0020 C9): not `iat`; use the `amr`
     timestamp plus a live `auth.sessions` row for `session_id`, failing closed; Sol records the verified names here.
   - Both platform facts behind S4 (new PostgreSQL functions are executable by `PUBLIC` by default; Supabase exposes
     functions in exposed schemas through its API) are *unverified* today (Vera, from memory); Sol re-reads the official
     pages at step 11. The rule holds either way.
7. **Realtime** (TM-A5): no Realtime subscription on `agent_jobs`, `change_proposals` or `audit_log` until a pgTAP or
   integration test shows a `viewer` (and every other role) subscription receives no rows. Until then the UI polls.

## Consequences
- Nothing changes for the pilot (one owner). BUILD-PLAN 12B item 5 cannot give researchers or reviewers agent rights
  until the owner decides the roles and an ADR lists them.
- The public heat-alert feed keeps working during an agent incident, at the cost of one more class of anonymous function
  that holds every secret in its environment on Free.
- Tests (none has run): the T2 caller matrix in the kill-switch decision includes every non-`super_admin` role and an
  unknown role string, all `403`; Vera T7 coverage test accepts `public` only for allow-listed names; the static import
  test for `public` functions; the S4 RPC grant matrix in pgTAP; a PR-status test that ignores a PR number in the request.

## Alternatives
- Map researcher to `editor` and reviewer to `viewer` now: guesses at governance the owner has not decided. Rejected.
- Put the weather proxies under the `agents` scope: the public heat-alert feed would go dark in an incident. Rejected.
- Mark the weather proxies `exempt`: widens a set Vera limited to one admin endpoint. Rejected (her S6 chose a new scope).
- Rely on the Netlify function role check alone for RPCs: the browser can call RPCs directly with its JWT. Rejected (S4).

## Sources (retrieved 2026-12-10)
- ADR-0007; `data-architecture.md` §3, §5; `docs/BUILD-PLAN.md` ("Step 11 roles", 12B item 5);
  `docs/security/threat-model-2026-12-10.md` TM-A1, TM-A4, TM-A5, TM-F6, §4.6
- `docs/security/design-review-security-review-2026-12-10.md` S4, S6, S10 (Vera, Wave 3)
