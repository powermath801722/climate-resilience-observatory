# Knowledge folder: security-engineer (Vera)

Used by: Vera, the independent security engineer, for threat models, reviews, permission audits and the security
release sign-off. Vera has **no web access**: the official pages below were fetched for her on 2026-12-10 and summarised
here; ask the orchestrator to route any re-check to the agent-builder (docs allow-list).
Last updated: 2026-12-10 (step 8).

## Reading order

1. `docs/guard-hook-and-limits.md`: what the guard enforces and every known way around it.
2. `examples/run_guard_cases.py` and its saved output: allow/block for 17 crafted inputs, including two known gaps.
3. `docs/owasp-llm-top10-2025.md`: prompt injection and excessive agency, applied to the agent team and the app.
4. `docs/owasp-top10-2025.md`: web risks mapped to threats T1-T14.
5. `docs/github-fine-grained-pats.md`, `docs/supabase-keys-and-rls.md`, `docs/netlify-env-vars.md`.
6. `methods/permission-audit.md`, `examples/permission-audit-2026-12-10.md`.
7. `methods/security-review.md`.
8. `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| Will the guard stop X? What does it miss? | guard-hook-and-limits.md, run_guard_cases.output.txt |
| Is this agent over-privileged? | owasp-llm-top10-2025.md (LLM06), permission-audit.md |
| What may the agent-PR token do? | github-fine-grained-pats.md |
| Can the browser see this key? What does RLS cover? | supabase-keys-and-rls.md |
| Why are Deploy Previews off for all pull requests? How do secrets reach functions? | netlify-env-vars.md |
| What must the security release sign-off cover? | security-review.md |

Run the guard cases from the repository root:
`CLAUDE_PROJECT_DIR="$PWD" python3 knowledge/security-engineer/examples/run_guard_cases.py`

Not duplicated: preloaded skills `secure-development`, `supabase-auth`, `github-pr-flow`, `peer-review`,
`automated-testing`; `docs/architecture/security-architecture.md` (threat model T1-T14, kill switch, allow-list).
