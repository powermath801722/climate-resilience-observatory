# Security review: step-10 follow-up (ADR-0020, deployment §7, U-3, red-team item 10)

- **Reviewer:** Vera (security-engineer), independent. I wrote none of the reviewed text. I review Rowan, Dev and Nico,
  and none of them reviews me (no reciprocal pair).
- **Date:** 2026-12-10. Routed by Kai under the owner's instruction "address each step fully".
- **Verdict:** **approve with conditions** (design stage). Conditions C1-C10 apply to ADR-0020. The step-11 migrations
  must not ship without them, and the report template's "Enforcement" line must not change until they are met. The PR
  publish path (ADR-0020 item 6) stays **blocked** until decision D is enabled and finding F9 is resolved. Deployment §7,
  U-3 and the item-10 recommendation are accepted, subject to the conditions in their sections.

## Scope

| Reviewed in full | Read for context |
|---|---|
| `docs/architecture/decisions/ADR-0020-publish-enforcement.md` | ADR-0007, ADR-0014 items 3 and 5, ADR-0017 item 6, ADR-0018 |
| `docs/architecture/data-architecture.md` §1, §2, §2a, §5 | `security-architecture.md` §5 and the T1 row |
| `docs/architecture/deployment-architecture.md` §3, §6, §7 | `docs/research/report-template-and-flow.md` S10 and the sign-off map |
| `docs/plans/2026-12-10-step10-followup.md` U-3 | `docs/product/information-architecture.md` §3.3 and decision 2 |
| `docs/research/audits/red-team.md` items 1, 6 and 10 | `platform-limits.md` (log retention); `design-review.md` §11 |
| | my earlier reviews in `docs/security/` (S2, S3, S4, TM-A3) |

**Out of scope:** feature design, P2/P3/P11 content, the U-4 map answer (no security surface beyond what item 10
covers), and the Landsat wording edit in U-3 task 1.

## Tests and commands run

Nothing is built, so **no executable test exists and none ran**. I ran only document checks:

- `grep -n -i "DELETE" docs/architecture/decisions/ADR-0020-publish-enforcement.md` returned no match (exit 1). The
  trigger does not cover deletes (F2).
- `grep -n -i "content_sha256\|expected" ADR-0020...` matched only line 48, the immutability of public rows. Nothing
  binds the published content to the content the human reviewed (F3).
- `grep -rn "review_status" docs --include=*.md`: the vocabulary outside ADR-0020 and `data-architecture.md` is consistent
  with §2a. Only `research-pipeline.md:76` still says "the `super_admin` publishes" without naming the RPC (minor).

**Platform facts.** I have no web access, and my knowledge folder covers none of the following: the Supabase Auth admin
API, the JWT claims `amr`/`aal`/`session_id`, `auth.sessions`, `auth.mfa_factors`, Postgres log contents, and Supabase API
gateway logging. Every statement about them below is **UNVERIFIED (from memory)**. Each such statement is a reason to test
or a question for Sol, not a finding of fact. Where a control has to hold whichever way the fact turns out, I say so.

---

## 1. ADR-0020 and data-architecture §2a

The design is sound for its main purpose. A bug, a prompt-injected agent job, a compromised dependency in a worker, or
`db-sync` cannot write a public state **through the ordinary data path**. The repeated role checks in the trigger are the
right call: they do not depend on the marker. I support the ADR, subject to the findings and conditions below.

### Residuals Rowan asked me to rule on

**R-a. Can the secret key use the Auth admin API to act as `super_admin`?**
My position: **assume yes**, and design for it. UNVERIFIED (from memory): the Auth admin endpoints accept the server key
and can create users, generate sign-in links for an existing user, change a user's password or email, and delete MFA
factors.

There is also a path that needs no Auth call at all. `user_roles` is "writable only via migration or secret-key admin
path" (`data-architecture.md` §3), and the secret key bypasses RLS. A secret-key holder could therefore:

1. create a user;
2. insert a `super_admin` row for that user;
3. sign in with a generated link;
4. enrol their own TOTP factor;
5. call `publish_records`.

Required MFA does **not** block this on its own. The holder deletes the factor, or enrols one on a fresh user, and reaches
`aal2`. The consequence is the real security boundary: **ADR-0020 stops accidental and indirect publication by
secret-key code. It does not stop a person who holds the secret key and acts on purpose.** The ADR's "Consequences"
section and the report's enforcement line must not claim more than this. Conditions C1, C2 and C3 raise the cost of
deliberate misuse and make it visible.

**R-b. Can `service_role` disable triggers or set `session_replication_role`?**
Through the Data API, my position is **no**, provided three things hold. UNVERIFIED, from PostgreSQL behaviour as I
recall it:

- `ALTER TABLE ... DISABLE TRIGGER` needs table ownership.
- `session_replication_role` needs superuser or an explicit `GRANT SET`.
- PostgREST issues no DDL.

The three things that must hold: `service_role` owns none of these tables; no exposed function runs dynamic SQL built from
caller input; and `TRUNCATE` is revoked. Condition C5 turns these into pgTAP assertions, so the answer becomes
**verified by test**, not by memory.

**R-c. Can a caller set `app.publication_rpc` through the API?**
Probably not (UNVERIFIED): `set_config` lives in `pg_catalog`, which is not an exposed schema. But a GUC marker is the
weaker design, and nothing should rest on it. Even if it were spoofed, it would only let a signed-in `super_admin` skip
the RPC's checks (ready state, not-the-submitter, `verification`, recent sign-in, `audit_log`). The trigger already
blocks everyone else. Condition C4 replaces the marker with something a caller cannot forge.

**R-d. Which claim marks a recent sign-in?**
**Not `iat`.** UNVERIFIED (from memory): access tokens are re-issued on every refresh (about hourly by default), so `iat`
marks the last refresh, not the last sign-in. Use the `amr` claim (an array of `{method, timestamp}`), and require:

- the most recent `totp` entry, or, if MFA is not required, the most recent entry, to be no older than N minutes (I
  suggest 15; the owner sets N);
- inside the function, the `session_id` claim to exist in `auth.sessions`, so a signed-out or revoked session is refused
  even while its JWT is still unexpired.

Sol confirms on the local stack that both claims exist, and their exact names, before the step-11 migrations. If either
is missing, the RPC fails closed.

### Findings

| # | Severity | Location | Problem | Fix |
|---|---|---|---|---|
| F1 | **Major** | ADR-0020 Consequences ("cannot publish"); item 4 ("the SQL editor used through the API, cannot publish") | Overclaims. (a) The secret key can publish deliberately by minting a `super_admin` identity (R-a). (b) The Supabase dashboard SQL editor runs as the database owner (UNVERIFIED, from memory). It can set any JWT GUC, set the marker, or disable the trigger. That is an owner root of trust, like the Netlify account (kill-switch K4), not a path the trigger blocks. | Reword: the controls stop secret-key **code paths**; a deliberate secret-key holder and the owner's SQL console are outside them. Record both in the threat model (Rowan, `security-architecture.md`). |
| F2 | **Major** | ADR-0020 item 4 | The trigger is `BEFORE INSERT OR UPDATE`. `DELETE` is not covered, so the secret key, and therefore any agent or worker bug, can silently delete `published`, `superseded` or `retracted` rows. `TRUNCATE` skips row triggers entirely. | C5: also `BEFORE DELETE` (reject when `OLD.review_status` is a public state); revoke `TRUNCATE` from `anon`, `authenticated` and `service_role`; pgTAP covers both. |
| F3 | **Major** | ADR-0020 item 3; §2a `ready` | Time-of-check to time-of-use. The human reviews a `ready` row, then server or agent code edits its content while it is still `ready`, and the human publishes the edited text. This is the same class as TM-F3 for proposals. | C6: `publish_records` takes the `content_sha256` the reviewer saw for each id and rejects on any mismatch. The trigger moves a `ready` row back to `in_review` when its content changes. |
| F4 | Major | ADR-0020 item 3 signature `publish_records(table, ...)` | A `table` text argument in a `SECURITY DEFINER` function invites dynamic SQL, which is an injection and privilege risk. | C7: one function per table, or a closed enum checked against literals, with no `EXECUTE` of caller text. pgTAP passes a hostile table name. |
| F5 | Major | ADR-0020 item 4 "JWT role is `authenticated`"; ADR-0015 item 2 | Confused deputy. Background code never holds a user's token, but **sync** functions do: every `super_admin` call to `/api/*` carries an `aal2`, recently signed-in JWT. A compromised dependency in any sync function could replay that token to `publish_records`. | C8: only the browser calls the publication RPCs. Functions use the user's JWT only for `auth.getUser` and never forward it to PostgREST (test: function code never sets the `Authorization` header from the request). Accept the remaining XSS risk under TM-A3 (CSP, MFA). |
| F6 | Minor | ADR-0020 item 3 (marks the previous version `superseded`) | `supersedes` is set by server or agent code on the draft. A wrong or hostile pointer makes publishing row B hide unrelated row A. | The RPC checks that the target has the same logical key (same `claim_id` lineage or source id) and the same table. The UI shows the rows to be superseded before the human confirms. `audit_log` records them. |
| F7 | Minor | ADR-0020 item 3 | `reviewed_by` and `reviewed_at` can be written by the server outside the RPC, which allows forged attribution on non-public rows. | The trigger rejects changes to these columns unless the change comes from the RPC owner context (C4). |
| F8 | Minor | ADR-0020 item 1 | Scope is a hand-kept list of tables. A new table with `review_status` would escape silently. | pgTAP enumerates `information_schema.columns` where `column_name = 'review_status'` and asserts the trigger exists on each table. |
| F9 | **Blocking for item 6 only** | ADR-0020 item 6 | The PR path requires code-owner review with no bypass actors. The skill and ADR-0009 note that the PAT acts as the owner, so the PR author cannot be the approving reviewer. With one human, every PR to the published-reports path would be either unmergeable or approved only by bypassing. The gate cannot be both real and usable until a second human reviewer exists or agent PRs come from a GitHub App identity (my open question 6). | Item 6 stays unavailable until decision D, **plus** either a GitHub App or a second code owner. Add the published-reports path to the proposal **deny-list** (`security-architecture.md` §5), so agents cannot even propose into it. Owner decision (below). |

### Conditions on ADR-0020 (gate: step-11 migrations)

- **C1.** A trigger on `user_roles` rejects any insert, update or delete of a `super_admin` row unless it runs as the
  migration owner role. The secret key cannot grant `super_admin`, which matches ADR-0007. pgTAP proves a `service_role`
  insert fails.
- **C2.** MFA (`aal2`) is **required** for the publication RPCs, whatever STATUS decision 3 says about general sign-in.
  The RPC also rejects a caller whose verified factor was created less than 7 days ago (`auth.mfa_factors.created_at`,
  UNVERIFIED column name). This defeats "delete the factor and enrol a new one" with the secret key.
- **C3.** Detection: every publication writes an `audit_log` row through the insert-only function. The owner checks
  publications against `audit_log` and the Auth logs (admin link generation, factor changes) in the weekly STATUS ledger.
  Withdrawal (`withdraw_record`) is the containment step.
- **C4.** Replace the GUC marker, or back it, with an unforgeable one. The RPCs are owned by a dedicated `NOLOGIN` role
  (for example `publication_owner`) with no members, and the trigger requires `current_user = 'publication_owner'` as
  well as the JWT checks. Inside a `SECURITY DEFINER` function, `current_user` is the function owner (PostgreSQL
  behaviour, from memory; the pgTAP direct-`UPDATE` case proves it).
- **C5.** Add `BEFORE DELETE` to the trigger; revoke `TRUNCATE`. pgTAP asserts:
  - no table in item 1 is owned by `anon`, `authenticated` or `service_role`;
  - `service_role` cannot `ALTER TABLE` or set `session_replication_role`;
  - no exposed function is `SECURITY DEFINER` with dynamic SQL, except the reviewed list.
- **C6.** Bind content: expected `content_sha256` per id at publication, and a `ready` row returns to `in_review` on any
  content change.
- **C7.** No dynamic SQL from caller text in the publication RPCs.
- **C8.** Only the browser calls the publication RPCs; functions never forward user JWTs to PostgREST.
- **C9.** The recent-sign-in check uses the `amr` timestamp plus a live `auth.sessions` row, and fails closed (R-d). Sol
  records the verified claim names in ADR-0017 item 6.
- **C10.** Fix the F1 wording. The template's enforcement line may link to this ADR only after the item-5 pgTAP suite,
  extended by C1, C5, C6 and F8, has **run in CI**, and I have re-checked it. The line must also say what is not
  covered: "a person holding the server key or the database owner account".

---

## 2. Deployment §7: heat-wave credit exhaustion

**Accept, with conditions.** The design keeps the safety-critical path (the NWS link) static and secret-free. It reuses
the database kill-switch flag, which costs 0 credits, consistent with `kill-switch-decision-2026-12-10.md`. It labels
paused-site behaviour as unverified. I agree with not adopting browser calls to `api.weather.gov` (item 7) for now.

| # | Severity | Finding | Condition |
|---|---|---|---|
| D1 | Major | Credit exhaustion is also an **attack**, not only a usage accident. Anyone can burn credits with requests or bandwidth and pause every project on the account during a heat wave. §7 frames it only as our own usage. | Name the deliberate path in §7 and in the threat model (cost and abuse, T13 family). Controls: `config.rateLimit` on every public function; `Cache-Control` on public proxies; no large unauthenticated downloads served from Netlify (release assets are on GitHub Releases, ADR-0013); a pre-agreed upgrade trigger. Whether Netlify counts rate-limited requests is UNVERIFIED (S10). |
| D2 | Minor | The heat-event rule holds "every merge that is not a safety fix". A security fix or key rotation needs a production deploy (15 credits, §3) and may be impossible once the account is paused. | Reserve at least 45 credits (3 deploys) for security fixes and rotation. "Safety fix" explicitly includes security fixes. Rotation that matters during a pause happens at the provider (revoke), which needs no deploy (§6 step 5). |
| D3 | Minor | NWS links "for the area" could be built from the user's point (for example a point-forecast URL with latitude and longitude). That would send the user's location to NWS, and through the `Referer` header, outside our control. | Links are fixed per county or zone and written into the shell at build time, never built from a user point or a typed place. `rel="noopener noreferrer"` (secure-development step 7). If item 7 is ever proposed, the request uses zone or county codes, never `point=` (NWS parameters UNVERIFIED), and adds exactly one `connect-src` host. |
| D4 | Minor | Item 6 adds a dedicated Netlify account. | The new account gets owner MFA (TM-K6) and its own credit-alert address. Owner evidence. |

---

## 3. U-3: data-pipeline engineer's answers

**Accept the direction**; Dev states correctly that no code ran. Three security conditions apply, and each needs a test
that fails without the control.

| # | Severity | Topic | Finding and condition |
|---|---|---|---|
| U1 | **Major** | Artifact sha check in `publish` | If `publish` checks the artifact against a manifest **inside the same artifact**, the check detects corruption only, not substitution. The trust anchor must travel by a separate channel. Condition: `build` computes the sha256 of the artifact archive and of `manifest.json` and emits them as **job outputs**. `publish` verifies the downloaded artifact against those outputs before reading anything else, and then each file against the manifest. `db-sync` already anchors on `CURRENT.manifest_sha256` on `main` (ADR-0014 item 3), which is correct; keep it that way and never trust a hash read from a Release asset alone. Test: tamper with one byte of the artifact, then with the artifact and its manifest together; both must fail. |
| U2 | Major | Idempotent `db-sync` | "Same rows on re-run" must not become "upsert and overwrite". Condition: insert with `ON CONFLICT DO NOTHING` keyed on `(dataset_version_id, ...)`, then compare stored hashes. On any mismatch, **fail loudly**; never update rows of a `current` or `deprecated` version. The `candidate` to `current` flip, and the demotion of the previous `current`, happen in one transaction guarded by `WHERE status = 'candidate'`. For `sources` and `claims`, `db-sync` loads only `draft` or `ready` (ADR-0020 item 6). It skips rows whose hash matches, even when the row is now `published`, and treats any trigger rejection as a failure, never as something to retry. Tests on local Supabase: double run gives identical row counts and hashes; a changed hash fails the run; a re-run over a published row makes no write and does not error. |
| U3 | Minor | Manifest token scan in `qa.py` | Widen it from manifests to **every text file in the artifact** (manifests, sidecars, QA reports, logs, CSV and JSON). Patterns: `key=`, `sig=`, SAS parameters (`se=`, `sv=`, `sp=`; names UNVERIFIED, design-review §11), `token`, `Authorization`, `sb_secret_`, `sk-ant-`, `github_pat_`, `ghp_`, and JWT `eyJ...`. Also compare against the **exact value** of `CENSUS_API_KEY` in-process (the `build` job holds it), plus its URL-encoded form, and never print the match. GitHub log masking does not cover encoded variants (UNVERIFIED). Test: a fixture artifact with a planted fake key in each form must fail. |

No new secret, permission or trigger is introduced by U-3. The S2 and S3 conditions still apply unchanged.

---

## 4. Red-team item 10: typed addresses and precise points

**This is my recommendation; the decision is the owner's (IA decision 2).** Wren writes the privacy line, and only from
what the tests below have verified.

### Recommendation: Option A, no place text and no point leaves the device

1. **Lookup in the browser.** Use a static gazetteer shipped with the release (municipalities, neighbourhood and place
   names; whether street-level entries fit the size budget is Juno's call), a map tap, and an optional "use my location"
   button. Each of these resolves to a tract by point-in-polygon against the static geometry, in the browser.
   `near_boundary` is computed client-side at the display tolerance (ADR-0018 honesty kept). Street-address geocoding is
   **not offered**; the user taps the map instead.
2. **The `tracts_containing` anon RPC becomes optional.** If kept (for example as a precise check near boundaries), it is
   called only by `POST` with a JSON body, never `GET` with query parameters. It never raises errors that echo its
   inputs. It is `STABLE` and writes nothing (ADR-0018 item 4).
3. **Geolocation** is requested only on an explicit tap and processed locally.

**Option B (only if the owner wants street-address search).** Use a third-party geocoder only after I have reviewed its
retention and terms of use; I need the text routed to me by a research agent. Prefer a Netlify proxy that sends the text
in a `POST` body, logs no body, returns `no-store`, and adds no IP forwarding. Calling directly from the browser exposes
the user's IP to the geocoder and needs a CSP `connect-src` change that I review. Candidate services, including the US
Census geocoder, are unassessed.

### What may go where (Option A)

| Data | Allowed | Never |
|---|---|---|
| Typed text | Browser memory, for the lookup only | URL (path, query, fragment), history, share links, `localStorage`, IndexedDB, cookies, Cache Storage, analytics, error reports, `console` output, any network request |
| Point (tap, GPS) | Browser memory; the `tracts_containing` POST body if that RPC is kept | URLs, storage, logs, `audit_log`, any other host |
| Resolved GEOID | URL (`/atlas/tract/:geoid`), share link, in-session carry-over (IA 3.3.7) | Being presented as "your address" |
| Carry-over Atlas to Table to Export (IA 3.3.7) | The GEOID only, in memory or `sessionStorage` | The typed text |

### What logs may contain

- **Netlify function logs** (24 h on Free, `platform-limits.md`): route, status, duration and request id only. Functions
  never log request bodies, query strings, the `Authorization` header or coordinates. The NWS alert proxy accepts only a
  county or zone code. Whether Netlify CDN access logs record full URLs on Free is UNVERIFIED. Since URLs never contain
  place text, the most they can hold is the GEOID path.
- **Supabase API gateway logs:** method, path, query string, client IP and status (UNVERIFIED, from memory; request bodies
  are expected not to be logged). Hence POST-only for any point. Postgres logs: no statement logging of RPC arguments,
  and no `RAISE` with inputs. Retention on Free is UNVERIFIED.
- **Residual to state in the privacy line:** standard web and API logs record the visitor's IP address and which tract
  page was opened. A tract page view from an IP is a coarse location hint, at the same sensitivity as browsing that page.

### Tests (none written or run; gate: 12A, before the P09 privacy copy ships)

1. **Playwright (Chromium and WebKit).** Type a sentinel string (for example `ZZSENTINEL 4417 Test Ave`) and tap a
   sentinel point. Capture every request with `page.on('request')`. Assert the sentinel text, and the coordinates at 3, 4,
   5 and 6 decimal places, appear in no URL, header or body to any host. Under Option A with the RPC kept, the point may
   appear only in the body of the `tracts_containing` POST.
2. **URL and share link.** After search, `location.href`, the share link and the `history` entries contain the GEOID
   and no sentinel.
3. **Storage.** After search and reload, `localStorage`, `sessionStorage`, IndexedDB, Cache Storage and cookies contain no
   sentinel text or coordinate.
4. **Service worker.** No Cache Storage entry exists for the RPC or for any geocoder origin.
5. **Function logger unit test.** Send a request with a sentinel body and query; the captured log output contains no
   sentinel. A lint rule bans logging `req.body`, `req.url` or headers.
6. **pgTAP.** `tracts_containing` is `STABLE` and executable by `anon` only, as in ADR-0018; it writes nothing (row counts
   unchanged in every table after a call); its error path does not echo the arguments.
7. **CSP check.** `connect-src` contains no geocoder host unless Option B is approved.
8. **Manual, recorded (owner evidence, dev project, step 12A or 13).** Run one sentinel lookup. Search the Supabase Logs
   Explorer and the Netlify function logs for the sentinel. Record the result. This is the only way to verify platform
   logging; until it is done, the privacy line says nothing about platform logs beyond the residual above.

---

## Residual risks (accepted or for the owner)

- A deliberate secret-key holder can publish (R-a); C1-C3 raise the cost and make it visible, but do not remove it.
- The owner's database console is a root of trust (F1); protect it with owner MFA (TM-K6).
- XSS in a `super_admin` session can publish (TM-A3); mitigated by CSP, required MFA and recent sign-in.
- The first visit to a paused site is outside our control (§7 item 3).
- IP and tract-path logging at the platforms (item 10).

## Decisions for the owner

1. **Item 10 / IA decision 2:** Option A (my recommendation) or Option B (street-address geocoder, after a retention
   review).
2. **ADR-0020 item 6 (F9):** a GitHub App identity for agent PRs, or a second code owner, before any PR-based publish
   path. Otherwise P2(b), database-only publication, is the only enforceable path.
3. **C2:** MFA required for publication (my recommendation), independent of STATUS decision 3.
4. **D2:** a reserved credit budget for security fixes during a heat-event hold.

## What I could not verify

Every Supabase Auth, JWT-claim, Postgres-privilege and logging behaviour marked UNVERIFIED above; Netlify CDN logging
and paused-site behaviour; NWS API parameters; SAS parameter names; geocoder terms. To close them, Kai can route
official-documentation reads to a research agent, or to Sol for Supabase and Nico for Netlify. Until then, the pgTAP and
Playwright tests listed above are the intended proof.

---

## Re-check (Vera, 2026-12-10): conditions as written by Rowan

**Scope.** I checked only that each condition and finding is written faithfully and gated correctly. I read the working-tree
diffs of ADR-0020, ADR-0014 item 3, ADR-0017 item 6, `data-architecture.md` §1, §2, §2a, §3, §5,
`deployment-architecture.md` §6-§7, `security-architecture.md` §1, T8, T15, §5, §6, §8, `design-review.md` §12.6-§12.8,
`research-pipeline.md` step 5, `system-architecture.md` §7 and the plan file. Nothing is built, so **no test ran**.
Commands: `git diff` on those files; `grep` for `TM-J8` (it exists, threat model line 112), for "enforce" in
`report-template-and-flow.md`, and for the role-grant path in ADR-0007; `git diff --quiet` on the report template and
ADR-0007 (both unchanged).

**Verdict: faithful.** C1-C10, F1-F9, D1-D4, U1-U3 and the item-10 recommendation appear in the named documents with
their ids, my wording and the *unverified* labels intact. The design-review §12.8 table maps every id correctly. Gates are
correct: the step-11 migrations for C1-C9; CI run plus my re-check for C10 (the template's "not yet technically enforced"
line is unchanged, as it must be); ADR-0020 item 6 **blocked** until decision D plus a GitHub App or second code owner;
the published-reports path is on the §5 deny-list; item 10 is recorded as a recommendation only, with ADR-0018 item 4
correctly left unamended until the owner decides. The minor `research-pipeline.md` wording is fixed. My conditions stand
as written. I am not signing off the controls themselves, because nothing has been built or tested.

**Residuals found on re-check (precision gaps in my own C1/C4 wording; gate: step-11 migrations).**

| # | Severity | Problem | Fix (Sol at step 11; pgTAP) |
|---|---|---|---|
| RC1 | Major | C1 says "unless it runs as the migration owner role". ADR-0007 (unchanged) and `data-architecture.md` §5 still allow a `super_admin` grant through an "admin RPC with audit". A `SECURITY DEFINER` RPC owned by the migration owner (`postgres` on Supabase, *unverified*) runs with that owner as `current_user`, so it passes the C1 trigger. Any such function that writes `user_roles` reopens the grant path, including for an XSS in a `super_admin` session. | Choose one rule. Either `super_admin` rows change **only** by migration, so the admin RPC handles `editor` and `viewer` only, and ADR-0007 line 16 is amended. Or role grants use a dedicated `NOLOGIN` owner, as C4 does. pgTAP: no exposed function owned by the migration owner writes `user_roles`. |
| RC2 | Minor | C1 and C4 test `current_user` inside trigger functions. If a trigger function is itself `SECURITY DEFINER`, `current_user` is always that function's owner, and the check always passes (PostgreSQL behaviour, *unverified*). | The trigger functions are `SECURITY INVOKER`. pgTAP asserts `prosecdef = false` for them. |
| RC3 | Minor | The item-10 summary in §12.8 drops two conditions from my recommendation. The tests must pass before the P09 privacy copy ships, and Wren writes the privacy line only from what those tests verified. | Add both conditions when the owner decides item 10. |
