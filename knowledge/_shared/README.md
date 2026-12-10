# Shared knowledge (read by every agent)

Last updated 2026-12-10 (step 8). Agent-specific folders are `knowledge/AGENT-ID/`.

Reading order:

1. `glossary.md`: the project's precise terms. Use these words exactly; most claim-rule violations start as a loose word.
2. `docs/research/scientific-uncertainty.md`: the claim rules (five labels; forbidden claims). Binding.
3. `docs/research-governance.md` section 2: the single evidence-grading rule.
4. `docs/research/literature-review.md`: what the research says, where it disagrees.

Single sources of truth (not copied here, so they cannot drift):

| What | File | Generated or edited by |
|---|---|---|
| Bibliography (401 sources, ids and aliases) | `docs/research/bibliography.json` | `scripts/build_bibliography.py` from `_sources/` |
| Evidence register (claims) | `docs/research/evidence-register.csv` | same script from `_claims/` |
| Citation audit | `docs/research/citation-audit.md` | `scripts/verify_citations.py` (CI) |
| Dataset register | `docs/research/dataset-register.csv` | data-pipeline engineer |
| API inventory | `docs/research/api-inventory.md` | data-pipeline engineer |
| Decisions | `docs/architecture/decisions/ADR-*.md` | software architect, owner |
