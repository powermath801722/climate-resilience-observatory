# Permission audit (illustrative), 2026-12-10

Illustrative example of a report Vera would write to `docs/security/`. Facts are from `docs/roster/roster.json`, the
generated agent files and `examples/run_guard_cases.output.txt` on 2026-12-10; severities and recommendations are the
example's, not recorded decisions.

## Inventory (from roster.json)

| Capability | Agents |
|---|---|
| Shell + `open` web | none (rule in CLAUDE.md holds) |
| Shell + `docs` web | agent-console-engineer, data-pipeline-engineer, geospatial-viz-engineer, netlify-engineer, pwa-mobile-engineer, software-architect, supabase-auth-engineer (7) |
| Shell, no web | climatologist, orchestrator, qa-accessibility-engineer, remote-sensing-specialist, security-engineer, statistician (6) |
| `open` web, no shell | 11 research and leadership agents (all with WebSearch except methodology-auditor) |
| `docs` web, no shell | agent-builder, ui-designer, ux-designer |
| `Agent` tool | orchestrator only |

## Findings

| # | Finding | Evidence | Severity | Recommendation (owner applies) |
|---|---|---|---|---|
| 1 | Shell commands are not path-limited and interpreter writes are invisible to the guard | run_guard_cases: `python3 -c "open('CLAUDE.md','a')..."` ALLOW | Major (accepted risk per ADR-0011) | Prioritise the step-12 CI path guard with `Agent-Id:` trailers; until then review every shell-holding agent's diff |
| 2 | Raw sockets not covered by the shell network check | run_guard_cases: `python3 -c 'import socket'` ALLOW | Minor (the agent would still need code that talks HTTP) | Add `socket` and `subprocess` network patterns as permanent guard cases; accept that the check stays heuristic |
| 3 | Security engineer's owned file is outside her write paths | roster `owns` vs `edit_paths`; guard BLOCK on `docs/architecture/security-architecture.md` | Minor (process) | Either add the file to Vera's `edit_paths` or change `owns` to "reviews"; Ada proposes |
| 4 | methodology-auditor's prompt says it may "search the web" but it has no WebSearch tool | roster `tools` vs generated "Web" line from `web_policy: open` | Minor (accuracy) | Make build_agents.py word the web line from the tools actually granted |
| 5 | Seven agents combine a shell with docs WebFetch | Inventory above | Informational | Acceptable: fetch is allow-listed and the shell's network is blocked heuristically; keep the combination out of research agents |
| 6 | Allow-list matches every subdomain of each host (for example any `*.supabase.com`, `*.owasp.org`) | agent_guard.py `check_url` | Informational | Confirm no allow-listed domain serves user-generated content on a subdomain; narrow to exact docs hosts if one does |
| 7 | Guard does not apply to a plain main session; `main` ruleset not enabled | CLAUDE.md; STATUS.md decision D | Major (open owner decision) | Enable the ruleset (required checks, code-owner review, no force push) |

## Verdict

Accept the current permission model for build steps with findings 1 and 7 tracked as open risks; no blocking finding for
the knowledge step (writes are limited to `knowledge/` paths by the guard for the agents that have them).
