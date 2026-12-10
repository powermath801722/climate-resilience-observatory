# Knowledge folder: policy-programme-researcher (Amara)

Last updated: 2026-12-10 (step 8). Read on demand, after `knowledge/_shared/README.md`, `docs/research/public-policy.md`
and `docs/research/south-florida-case-study.md`. Preloaded skills (qualitative-community-evidence, causal-inference,
evidence-grading, claim-rules) give the procedures; these files give verified, dated records and design detail.

## Reading order

1. `limitations.md`.
2. `docs/01-florida-hb433.md`: bill history, chapter law, heat provisions (verified on flsenate.gov 2026-12-10).
3. `docs/02-osha-heat-rulemaking.md`: milestones and status (verified on osha.gov 2026-12-10).
4. `docs/03-miami-dade-cho-and-heat-action-plan.md`: what is documented, what is claimed, what is unverified.
5. `docs/04-nws-miami-threshold-change.md`: the county-by-county criteria (verified on weather.gov 2026-12-10).
6. `docs/05-evaluation-designs-did-its.md`: DiD, comparative ITS, synthetic control, and threats specific to the pilot.
7. `methods/01-dated-policy-record.md`: the record format, process vs outcome classification.
8. `methods/02-comparison-county-evaluation.md`: how we would evaluate the threshold change (Tier 1 gap 5).
9. `examples/evaluation-protocol-miami-dade-vs-palm-beach.md`: illustrative protocol.
10. `examples/its_comparison_county_synthetic.py` and `.output.txt`: comparative ITS on SYNTHETIC monthly series.
11. `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| When did HB 433 take effect and what does it bar? | docs/01 |
| Is there a federal heat standard? | docs/02 (no; NPRM only, as of the page read 2026-12-10) |
| Did Miami-Dade's Heat Season reduce harm? | docs/03 (no evaluation exists) |
| Which zones use 105/110 °F vs 108/113 °F? | docs/04 |
| How would we test whether lower thresholds changed outcomes? | docs/05, methods/02, both examples |
| Is a cooling-centre count evidence of protection? | methods/01 (process, not outcome) |
| "600 excess deaths": can we show it? | docs/03 (only with "county estimate; method not published") |

## Hand-offs (through the orchestrator)

Outcome data and death definitions: environmental-epidemiologist. Model code and HAC/ITS checks: statistician.
Alert-metric questions: heat-stress-scientist. Costs: environmental-economist (you review their work).
No legal advice: describe what texts say.
