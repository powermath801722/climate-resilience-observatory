# Knowledge folder: software-architect (Rowan)

Used by: Rowan, the software architect, for ADRs, interfaces and design reviews (and Nico's reviews).
Last updated: 2026-12-10 (step 8).

## Reading order

1. `docs/architecture-decisions.md`: what each ADR constrains; drift to reconcile.
2. `docs/platform-limits-that-shape-design.md`: limits with sources and their design consequences.
3. `docs/interfaces.md`: callers, credentials, state machines, release contract.
4. `methods/writing-an-adr.md` and `examples/ADR-0012-current-release-pointer.md`.
5. `methods/design-review.md`.
6. `examples/adr_index_check.py` and its saved output: ADR format and index drift.
7. `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| Can this run in a Netlify function? Will it fit the budget? | platform-limits-that-shape-design.md, design-review.md |
| Which ADR governs X? What does it forbid? | architecture-decisions.md |
| Who calls what with which key? | interfaces.md |
| Next ADR number and format? | writing-an-adr.md, adr_index_check.output.txt |
| Where do the architecture docs contradict each other? | architecture-decisions.md "Drift" |

Source of truth for every limit: `docs/architecture/platform-limits.md`. Not duplicated: preloaded skills
`technical-documentation`, `secure-development`, `data-provenance`, `peer-review`.
