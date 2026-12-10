# Knowledge folder: agent-console-engineer (Ezra)

Who uses it: Ezra, when building the Agents page functions (chat, job runner, change proposals, PR creation, usage
logging, kill switch), and reviewers (security-engineer, qa-accessibility-engineer). The preloaded skills
(`observatory-claude-api`, `github-pr-flow`, `secure-development`, `netlify-deploy`, `automated-testing`) are the rules;
this folder holds the documentation detail and worked, mocked examples behind them.

Last updated: 2026-12-10. All official pages read on 2026-12-10; URLs in each note's header.

## Reading order
1. `docs/01-messages-api-essentials.md`: models per tier, stop reasons, refusals, streaming, usage fields.
2. `docs/02-prompt-caching-and-tools.md`: cache layout, prices, strict tools, why forced `tool_choice` is out.
3. `methods/02-agent-step-loop.md`: what one background step does.
4. `docs/04-postgres-lease-queue.md`: `claim_job`, leases, idempotency.
5. `docs/03-github-git-data-api.md`: the six GitHub calls and their permissions.
6. `methods/01-proposal-to-pr.md`: approval to PR, step by step.
7. `examples/`, then `limitations.md`, `open-questions.md`.

## Which file answers which question
| Question | File |
|---|---|
| Which model for this agent? | docs/01 (table) and ADR-0005/0009 |
| The response says `refusal` / `max_tokens`; what now? | docs/01, methods/02 step 6, examples/02 |
| Why are cache reads zero? | docs/02 (512-token minimum, prefix order, invalidators) |
| How much did that call cost? | docs/02 formula, examples/02 `costUsd` |
| Streaming token counts look doubled | docs/01 (message_delta usage is cumulative), examples/02 |
| Can I force a tool call? | docs/02 (400 on Opus 5.5 / Sonnet 5.5; use auto + strict) |
| Exact GitHub call order and permissions | docs/03, methods/01, examples/01 |
| Could an agent change CI or deploy config? | docs/03 (token without Workflows), methods/01 step 2, examples/01 deny tests |
| Two workers took the same job / a job ran twice | docs/04 (SKIP LOCKED, leases, at-least-once, fencing) |

## Examples and what ran
| File | Status |
|---|---|
| examples/01-pr-flow-mocked.mjs | ran (Node 22, 2026-12-10): 12/12 passed. **Mocked fetch**; asserts call order, `base_tree`, parent, ref name, no PATCH/force, allow-list rejections before any call, stop on 422. Output: 01-pr-flow-mocked.output.txt |
| examples/02-stop-reason-router.mjs | ran (Node 22, 2026-12-10): 7/7 passed. **SYNTHETIC responses**; stop-reason routing, refusal billing rule, cost from usage, cumulative stream usage. Output: 02-stop-reason-router.output.txt |
| Live Claude call / live GitHub PR | **not run** (required by the skills before release; see limitations.md) |

## Related repo docs
ADR-0001, ADR-0005, ADR-0006, ADR-0009, ADR-0010; docs/architecture/security-architecture.md (T3-T14, §4-§6);
docs/architecture/data-architecture.md §3-§4; docs/architecture/platform-limits.md §1, §3, §4.
