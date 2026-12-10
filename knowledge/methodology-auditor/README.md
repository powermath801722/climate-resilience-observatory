# Knowledge folder: methodology-auditor (Ingrid)

Used by: Ingrid, the independent methodology auditor, for claim audits and the scientific release sign-off.
Last updated: 2026-12-10 (step 8).

## Reading order

1. `methods/claim-audit-procedure.md`: the ten-step audit of one claim, severity guide, report format.
2. `examples/audit-urban-ecology-012.md`: a complete audit of a real register row.
3. `docs/grade-certainty-rating.md`: the grading rule, rating up and down, errors seen in this project.
4. `docs/ecological-fallacy-and-causal-language.md`: area vs individual, causal wording checklist, E-values.
5. `docs/robins-e-domains.md`: ROBINS-E facts and how we record it.
6. `methods/release-gate-procedure.md` with `examples/release_gate_sample.py` and its saved output.
7. `limitations.md`, `open-questions.md`; `knowledge/_shared/glossary.md`.

## Which file answers which question

| Question | File |
|---|---|
| Is this wording causal? Is this individual inference? | ecological-fallacy-and-causal-language.md |
| Can this be rated up? Why is this capped at low? | grade-certainty-rating.md |
| How do I record risk of bias? | robins-e-domains.md |
| How do I audit one claim and write it up? | claim-audit-procedure.md, audit-urban-ecology-012.md |
| What exactly does the release gate need, and how is the 30 drawn? | release-gate-procedure.md, release_gate_sample.py |
| What did the step-8 intervention audit already decide? | `docs/research/audits/intervention-grades-2026-12-10.md` (authoritative) |

Run the sampler (Ingrid has no shell; ask the statistician or the owner through Kai):
`python3 knowledge/methodology-auditor/examples/release_gate_sample.py` from the repository root.

Not duplicated: preloaded skills `claim-rules`, `evidence-grading`, `causal-inference`, `statistical-analysis`,
`peer-review`, `source-verification`.
