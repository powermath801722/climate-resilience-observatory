# Knowledge folder: netlify-engineer (Nico)

Who uses it: Nico, when changing `netlify.toml`, `public/_headers`, `public/_redirects`, deploy settings, environment
variables or the credit budget; reviewers (security-engineer, software-architect). Skills `netlify-deploy`,
`secure-development` and `technical-documentation` hold the rules; this folder holds the checked facts and a header checker.

Last updated: 2026-12-10. Official pages read 2026-12-10 (URLs in each header).

## Reading order
1. `docs/01-functions-types-and-limits.md`: 60 s / 15 min / 30 s, memory, payloads, headers do not reach functions.
2. `docs/02-credits-and-plan.md`: what costs credits on Free.
3. `docs/03-env-vars-and-deploy-previews.md`: where secrets go; how previews are turned off.
4. `docs/04-headers-and-csp.md`: `_headers` syntax, CSP rollout, required headers.
5. `methods/01-config-change-checklist.md`, `methods/02-credit-budget.md`.
6. `examples/`, `limitations.md`, `open-questions.md`.

## Which file answers which question
| Question | File |
|---|---|
| Will this function time out? | docs/01 |
| How many credits will this cost? | docs/02, methods/02 |
| Where do I put `ANTHROPIC_API_KEY`? Can previews see it? | docs/03 |
| How do I turn off Deploy Previews? | docs/03 |
| Why don't my `_headers` show on `/api/*`? | docs/01 (headers section), docs/04 |
| Is our `_headers` file safe? | examples/01-check-headers.mjs |
| What does a reviewed `netlify.toml` look like? | examples/02-netlify.toml.illustrative (not validated) |

## Examples and what ran
| File | Status |
|---|---|
| examples/01-check-headers.mjs + sample-headers.txt | ran (Node 22, 2026-12-10): sample passed, 10/10 SYNTHETIC bad variants rejected. Output: 01-check-headers.output.txt. Text check only. |
| examples/02-netlify.toml.illustrative | illustrative; not built, not deployed |

## Related repo docs
docs/architecture/platform-limits.md §1, deployment-architecture.md, security-architecture.md (T2, T7, T8, T12, §4),
ADR-0001, ADR-0002, ADR-0006, ADR-0009.
