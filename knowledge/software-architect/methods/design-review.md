---
title: Reviewing an engineering design or proposal against the architecture
agent: software-architect
sources:
  - repo: docs/architecture/platform-limits.md, docs/architecture/decisions/, docs/architecture/security-architecture.md, docs/collaboration-matrix.md
summary: Checklist Rowan applies when reconciling engineering proposals (and when reviewing Nico's Netlify work) - limits,
  ADR conformance, keys and roles, provenance, budget, testability.
related: [knowledge/software-architect/docs/platform-limits-that-shape-design.md, knowledge/software-architect/docs/interfaces.md]
---

# Design review checklist

1. **Runs where?** Anything over 60 s is not a sync function; over 15 min is not Netlify; Python geo stack goes to Actions.
2. **Budget:** Netlify credits (deploys, GB-h), Supabase size (ADR-0010; report `pg_database_size` after loads), Anthropic
   spend cap ($10/month to start, ADR-0009).
3. **Keys and roles:** publishable key only in the browser; role re-checked server-side on every privileged request; no
   new secret in `netlify.toml`.
4. **Data:** nothing large in Postgres; every derived number has a `dataset_version` with manifest; LST vs air
   temperature separate.
5. **Change path:** agent changes only via `agent/*` PR + CI; allow-list respected; no workflow files.
6. **Interfaces:** matches `interfaces.md`, or the review proposes an ADR.
7. **Failure modes:** retries (background functions retry after 1 and 2 min), idempotency, kill switch reachable.
8. **Tests:** which CI check proves it (ADR-0008); mocks labelled.
9. **Security review needed?** Anything touching secrets, accounts, agent actions or approval goes to Vera; Rowan never
   signs security off.
10. **Record:** findings with severity and a verdict; disagreements to Kai with both positions.
