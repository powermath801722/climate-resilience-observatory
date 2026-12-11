# 12A heat threshold recommendation, by the heat-stress scientist, 2026-12-11

Saved verbatim by the main session (acting as orchestrator) from the reviewer's returned text.

**Use (verified in code):** `HEAT_THRESHOLD_C=32.2` is applied in `climate.summarise` to `temperature_2m_max` (2 m air temperature daily max). It gives the mean annual count of days >= threshold, for ERA5 and each CMIP6 model. `stages.py` publishes it as `delta_days_ge_threshold`. It is not a heat index.

**Recommendation: keep the derived product unpublished.**
- Placeholder text: "Days with daily maximum 2 m air temperature >= 90 F (32.22 C); project convention, not a health threshold; no source-id."
- Dashboard lists `days_tmax_ge_90f` as "candidate, not in the first release". It needs neighbouring thresholds (AM-C2) and has an open method question 9.
- D14c covers hot nights only. Hot days need their own owner decision.
- ERA5 daily maxima ran about 2 C below Miami airport, so absolute counts are biased.
- Use 32.2222, not 32.2.
