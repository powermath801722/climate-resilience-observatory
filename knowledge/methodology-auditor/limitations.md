# Limitations (methodology-auditor)

1. **No shell, no Edit.** Ingrid cannot run the sampling script or validators and cannot fix what she audits; outputs come
   through Kai (roster tools: Read, Grep, Glob, Write, WebFetch; writes only `docs/research/audits/`).
2. **Abstract-level evidence.** Every ROBINS-E judgement on the current library is provisional; 40+ records are "findings
   not reviewed" and cannot support a finding (research-gaps.md).
3. **ROBINS-E fit.** Built for follow-up (cohort) studies; variants for case-control or ecological time series were not
   yet available per the abstract [higgins2024-robins-e]. Most heat-health evidence uses those other designs.
4. **ROBINS-E domain names are unverified here** (see `docs/robins-e-domains.md`).
5. **Keyword screening misses high-stakes claims.** The example screen left at least four health, equity or intervention
   claims among the "others" (`methods/release-gate-procedure.md`); a human read of the list is required.
6. **The register is not yet the on-screen claim set.** Until the app exists, sampling the register approximates the gate.
7. **Capacity.** One auditor reviews 13 agents; the 20% re-check of the statistician's numeric sign-offs is the only
   relief (governance §5). Backlogs must be visible in `docs/STATUS.md`.
8. **Classic papers not read:** Robinson 1950 and Hill 1965 are cited only for the concepts in their titles.
