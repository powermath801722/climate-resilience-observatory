"""Every numeric threshold the pipeline applies, in one place. Written into manifest.json (`thresholds`) so a reviewer sees
what was applied. Owners: CV rules and pixel-validity states = statistician (project conventions); min clear observations =
remote-sensing specialist; min summers for any rank = statistician (Theo)."""
THRESHOLDS = {
    "acs_cv_suppress_above": 0.40, "acs_cv_warn_above": 0.30, "acs_moe_z": 1.645,
    "lst_min_valid_land_frac_suppress": 0.50,      # below: suppressed, no lst_* rows
    "lst_min_valid_land_frac_normal": 0.75,        # 0.50 to below 0.75: use_with_caution
    "lst_min_clear_dates_per_pixel": 3,            # owner: Priya (method); Theo approves the threshold
    "lst_min_summers_for_any_rank": 4,             # owner: Theo
    "lst_degC_plausible_range": [5.0, 70.0],       # QA range check on lst_mean/median/p90
    "lst_partial_coverage_tolerance": 0.01,        # share of tract area outside the read window before flagging
    "st_qa_sensitivity_cutoffs_K": [2.0, 3.0],     # diagnostics only, never applied
    "places_ci_required": True,
}

# Closed list of flags and the data state each one implies. QA rejects any flag not listed here.
# States: normal (value shown), caution (value shown with warning), suppressed (null, by rule), missing (null, upstream).
FLAG_STATE = {
    "model_based": "info", "context_only": "info", "pixel_spread_not_uncertainty": "info", "mock_fixture": "info",
    "warn_cv_30_40": "caution", "cv_undefined_zero_estimate": "caution", "moe_unavailable": "caution",
    "use_with_caution": "caution", "partial_raster_coverage": "caution", "ci_missing": "caution", "ci_inconsistent": "caution",
    "st_qa_absent": "caution",
    "suppressed_cv_gt_40": "suppressed", "suppressed_insufficient_data": "suppressed", "no_land": "suppressed",
    "no_valid_land_pixels": "suppressed",
    "annotation_sentinel_estimate": "missing", "annotation_sentinel_moe": "info", "missing_upstream": "missing",
    "sentinel_-999": "missing", "zero_denominator": "missing",
}
FLAG_PREFIX_STATE = {"period_": "info"}
