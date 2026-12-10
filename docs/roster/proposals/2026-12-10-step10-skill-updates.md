# Proposal: two skill text fixes after step 10 (secure-development, remote-sensing)

- Date: 2026-12-10. Author: Ada (agent-builder). Status: proposed; the owner applies. Reviewers: security-engineer (Vera), qa-accessibility-engineer (Quinn).
- Both files are owner-only (`.claude/skills/`). No tools, reviewers, models or guard change. Skill files are not generated from the roster, so no render or build script is needed; run `python3 scripts/validate_agents.py` after editing.

## 1. `.claude/skills/secure-development/SKILL.md`, Procedure step 2

**Problem.** The step says to check `app_settings.agents_enabled` / `proposals_enabled` "first". ADR-0012 (Vera, binding) puts the environment variable `AGENTS_ENABLED` first, before authentication, exact match `true`, fail-closed; the database flags come after authentication and the role check; the egress wrappers re-check.

**Evidence.** `docs/architecture/decisions/ADR-0012-kill-switch-env-before-auth.md` Decision items 1, 3, 4, 5, 6; its Consequences list this skill as conflicting text.

**Old text (lines 25-26):**

```
2. Authorisation: every function verifies the Supabase access token server-side and reads the role from `user_roles` on every
   request; UI hiding is cosmetic. Check `app_settings.agents_enabled` / `proposals_enabled` (kill switch) first.
```

**New text:**

```
2. Kill switch and authorisation (ADR-0012), in this order: (a) the first statement of every covered function reads the
   environment variable `AGENTS_ENABLED`; it allows only if the value is exactly `true`, anything else or an error means
   stopped, and the function returns `503 {"error":"unavailable"}` with no call to Supabase, Postgres, Anthropic or GitHub;
   (b) verify the Supabase access token server-side; (c) read the role from `user_roles` on every request (UI hiding is
   cosmetic); (d) then check `app_settings.agents_enabled` / `proposals_enabled`, both must allow. Declare `killSwitch`
   (`agents`, `proposals`, `exempt` or `public`) on every function, and call Anthropic and GitHub writes only through the
   wrappers, which re-check `AGENTS_ENABLED` before every outbound call.
```

**Risk.** Wording only. If ADR-0012 changes, this text must follow it; the ADR and `docs/security/kill-switch-decision-2026-12-10.md` win over the skill.

## 2. `.claude/skills/remote-sensing/SKILL.md`, Procedure step 8

**Problem.** "coarsen with area-weighted average" resamples the raster before tract aggregation. The Round B decision (relayed by the orchestrator from the remote-sensing specialist's report): for published tract values, do not resample the raster; move the tract vectors to the raster CRS; compute areas in EPSG:5070; use resampling only for hexagon/MAUP sensitivity grids and display.

**Evidence.** Coordinator message of 2026-12-10 quoting the Round B rule. I did not re-read the Round B decision file in this session; the owner should check the wording against it before applying.

**Old text (lines 47-49):**

```
8. Reproject in UTM 17N (EPSG:32617, native) or EPSG:5070; coarsen with area-weighted average. Do not treat 30 m pixels as
   independent: native thermal resolution is 60-120 m. Aggregate to tracts: mean, P90, pixel count, clear-pixel fraction,
   mean ST uncertainty; water excluded from the denominator.
```

**New text:**

```
8. For published tract values, do not resample the raster: move the tract vectors to EPSG:32617 (the raster's native UTM 17N)
   and compute areas in EPSG:5070. Resample or coarsen only for hexagon/MAUP sensitivity grids and for display, and label
   those outputs as such. Do not treat 30 m pixels as independent: native thermal resolution is 60-120 m. Aggregate to
   tracts: mean, P90, pixel count, clear-pixel fraction, mean ST uncertainty; water excluded from the denominator.
```

**Risk.** Tract statistics change slightly versus the old resample-then-aggregate route; any figures already produced that way need a note. Reviewers should check no other remote-sensing text (knowledge notes, examples) still says "coarsen" for tract values; I searched `.claude/skills/` only.

## Validation

- `grep -n "first" .claude/skills/secure-development/SKILL.md` shows no remaining "kill switch first" wording.
- `grep -n "coarsen" .claude/skills/remote-sensing/SKILL.md` shows it only in the sensitivity-grid and display sentence.
- `python3 scripts/validate_agents.py` passes.
