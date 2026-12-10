# Open questions: statistician

Last updated 2026-12-10. Each names who could resolve it.

| # | Question | Why it matters | Who could resolve it |
|---|---|---|---|
| 1 | Is BH adequate for LISA maps given dependence among overlapping local tests, or should a dependence-robust procedure be the default? | BH's proof assumes independence [benjamini1995-fdr]; choice changes cluster counts | methodology-auditor (decision); evidence-librarian (sources) |
| 2 | Where and how will the DLNM numpy implementation be validated against R `dlnm`? | Without validation no heat-health estimate can be quoted (methods/02) | software-architect / data-pipeline-engineer (an R job in GitHub Actions, ADR-0002); environmental-epidemiologist (spec) |
| 3 | What is the primary scale for canopy-temperature and equity analyses? | MAUP makes results scale-dependent [fotheringham1991-maup] | urban-ecologist, environmental-justice-researcher (process/decision scale); methodology-auditor |
| 4 | Is the rare-outcome assumption reasonable for 7-day mortality in the Irma cohort? | Determines whether the A1 E-value is interpretable | environmental-epidemiologist (baseline risk from full text) |
| 5 | Which mechanism (MAR/MNAR) applies to cloud-masked LST, and what delta range should the sensitivity analysis use? | Clear-sky bias [muse2024-miami-lst-sat] | remote-sensing-specialist |
| 6 | Can PySAL (esda, spreg) be installed in the pipeline image to cross-check home-grown code? | `statistical-methods.md` asks to cross-check against a maintained library | data-pipeline-engineer, software-architect |
| 7 | Should lag or error be the default for tract LST models? | Advection argues lag; shared context argues error (docs/02) | urban-climatologist (mechanism), with LM diagnostics |

## Sources to add (for the evidence librarian)

Not searched or verified in this session (no web access for this role):

- VanderWeele & Ding 2017 full text or a methods source giving the E-value formula and approximations for odds ratios,
  hazard ratios and standardised differences (the bibliography record [vanderweele2017-e-value] holds the definition only).
- Primary source for Rubin's rules for combining multiple imputations (Rubin's 1987 book on multiple imputation in surveys;
  not in the bibliography).
- Benjamini & Yekutieli (2001) on FDR under dependence.
- A methods source on impacts (direct/indirect/total) in spatial lag models.
- PySAL esda/spreg documentation pages (for function names and defaults).
