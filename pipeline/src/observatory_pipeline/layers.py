"""Static per-source provenance metadata and the layer/sidecar assembly. Method choices live in the source modules
(and in the scientists' specs); this file only records them. Fields marked `unverified` could not be checked online."""
from .provenance import build_sidecar
from .util import canonical_json, sha256_bytes

SRC = {
    "acs": dict(source_ids=["census-acs5"], source_version="ACS 2020-2024 5-year", variable="acs_selected_estimates",
                quantity_kind="socioeconomic_indicator", units="mixed; see metrics[].units", variable_kind="survey_estimate",
                licence="US Government public domain", attribution="U.S. Census Bureau, American Community Survey 2020-2024 5-year",
                spatial_unit="tract (2020 vintage)", spatial_support="tract", crs="not applicable (attribute table)",
                temporal_coverage="2020-01-01/2024-12-31", temporal_aggregation="5-year pooled survey estimate", time_zone="UTC",
                uncertainty="margin of error at 90% level per estimate; CV suppression > 40%, warning 30-40%",
                uncertainty_text="ACS margins of error are 90% (SE = MOE/1.645). Estimates with CV above 40% are suppressed and 30-40% are flagged; both cut-offs are a project convention. Derived percentages carry MOE from Census approximation formulas.",
                resolution="tract", known_limits=["survey sampling error; interval overlap is not a valid test for ranking (DG-18); use simulated rank intervals", "area-level data say nothing about individuals", "shares inputs with PLACES and SVI (circularity)"],
                status_flags=["survey_estimate_with_moe"]),
    "places": dict(source_ids=["cdc-places"], source_version="PLACES 2025 release (tract; BRFSS data year per row)", variable="places_selected_measures",
                   quantity_kind="modelled_prevalence", units="percent of adults", variable_kind="model_based_estimate",
                   licence="Public Domain", attribution="Centers for Disease Control and Prevention, PLACES, 2025 release",
                   spatial_unit="tract (2020 vintage)", spatial_support="tract", crs="not applicable (attribute table)",
                   temporal_coverage="per-row data_year", temporal_aggregation="model-based small-area estimate from BRFSS", time_zone="UTC",
                   uncertainty="95% confidence limits per estimate (ci_low, ci_high)",
                   uncertainty_text="Modelled small-area estimates (multilevel regression and poststratification); 95% confidence limits are model intervals, not sampling errors of the tract. Crude and age-adjusted values are separate metrics.",
                   resolution="tract", known_limits=["modelled, not observed", "correlation with ACS/SVI partly circular", "data year differs from release year"],
                   status_flags=["model-based"]),
    "svi": dict(source_ids=["cdc-svi"], source_version="SVI 2022 (state-ranked, FL) - file name unverified", variable="svi_percentile_ranks",
                quantity_kind="vulnerability_index", units="percentile rank (0-1)", variable_kind="survey_estimate",
                licence="US Government public domain", attribution="CDC/ATSDR/GRASP, Social Vulnerability Index 2022",
                spatial_unit="tract (2020 vintage)", spatial_support="tract", crs="not applicable (attribute table)",
                temporal_coverage="2018-01-01/2022-12-31", temporal_aggregation="ACS 2018-2022 based percentile ranks", time_zone="UTC",
                uncertainty="not quantified in the source", uncertainty_text="SVI percentile ranks are not comparable across years or between state- and US-ranked files; no uncertainty is published by the source.",
                resolution="tract", known_limits=["ACS 2018-2022 period differs from ACS 2020-2024: temporal mismatch", "relative ranking only"],
                status_flags=["temporal_mismatch", "unverified_source_schema"]),
    "nri": dict(source_ids=["fema-nri"], source_version="NRI v1.20 (December 2025) - field names unverified", variable="nri_heat_wave",
                quantity_kind="risk_index", units="mixed; see metrics[].units", variable_kind="model_based_estimate",
                licence="US Government public domain", attribution="FEMA, National Risk Index v1.20",
                spatial_unit="tract (2020 vintage)", spatial_support="tract", crs="not applicable (attribute table)",
                temporal_coverage="per NRI documentation", temporal_aggregation="annualised expected loss", time_zone="UTC",
                uncertainty="not quantified", uncertainty_text="CONTEXT ONLY. Heat wave expected annual loss depends on county event records and exposed dollar value, so it ranks wealthy areas higher. Not a heat-health measure.",
                resolution="tract", known_limits=["context only", "only the current NRI version is served; archive the bytes"],
                status_flags=["context_only", "unverified_source_schema"]),
    "lst": dict(source_ids=["landsat-c2l2-pc"], source_version="Landsat Collection 2 Level-2 (Planetary Computer)", variable="land_surface_temperature",
                quantity_kind="land_surface_temperature", units="degC (land surface temperature (skin), not air temperature)",
                variable_kind="satellite_retrieval", licence="US Government public domain",
                attribution="Landsat Collection 2 Level-2, U.S. Geological Survey; accessed via Microsoft Planetary Computer",
                spatial_unit="tract (2020 vintage)", spatial_support="tract", crs="EPSG:32617 (tracts moved to the raster; no resampling)",
                temporal_aggregation="per-pixel median of clear unique dates, pooled summers (JJA), then coverage-weighted tract statistics",
                time_zone="America/New_York", uncertainty="RMSE about 2.2-2.3 K at non-urban land validation sites; see uncertainty_text",
                uncertainty_text="RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7), 0.6-0.7 K over water; urban and humid-subtropical error not quantified [malakar2018-landsat-lst]. This is a retrieval-validation RMSE, not a per-tract interval.",
                resolution="30 m (thermal native 100 m, resampled by USGS)", known_limits=["clear-sky only", "late-morning overpass, not daily max", "no_land tracts have no LST", "tier 2 scenes excluded"],
                status_flags=[]),
    "nlcd": dict(source_ids=["mrlc-annual-nlcd", "usfs-tcc"], source_version="Annual NLCD Collection 1.2; USFS TCC v2025-6 (file names unverified)",
                 variable="impervious_and_tree_canopy", quantity_kind="land_cover_fraction", units="percent of land area",
                 variable_kind="model_based_estimate", licence="US Government public domain", attribution="USGS Annual NLCD; USDA Forest Service TCC",
                 spatial_unit="tract (2020 vintage)", spatial_support="tract", crs="EPSG:5070 (native; no resampling)",
                 temporal_aggregation="single annual product per layer", time_zone="UTC", uncertainty="not quantified here",
                 uncertainty_text="Classification and regression estimates from Landsat; product accuracy is documented by the producers and not propagated here.",
                 resolution="30 m", known_limits=["open water (class 11) excluded from the denominator", "product year may differ from ACS/LST period"],
                 status_flags=["unverified_source_schema"]),
}


def source_urls(fetch_records):
    return sorted({r["url_redacted"] for r in fetch_records})


def make_sidecar(key, layer_id, title, description, rows, *, fetch_records, geography_vintage, retrieved_at=None,
                 checksum=None, processing_steps, pipeline_commit, metrics_meta=None, extra=None, source_items=None,
                 missing_data=None, status_flags=None):
    s = dict(SRC[key])
    s.setdefault("temporal_coverage", "see extra")
    flags = sorted(set(s.pop("status_flags", [])) | set(status_flags or []))
    recs = list(fetch_records)
    sc = build_sidecar(layer_id=layer_id, title=title, description=description, geography_vintage=geography_vintage,
                       request_urls=source_urls(recs), fetch_ids=sorted(r["fetch_id"] for r in recs),
                       retrieved_at=retrieved_at or max(r["retrieved_at"] for r in recs),
                       source_last_modified=max((r["source_last_modified"] for r in recs), default="absent"),
                       checksum_sha256=checksum or ",".join(sorted(r["raw_sha256"] for r in recs)),
                       source_items=source_items or [r["fetch_id"] for r in recs], processing_steps=processing_steps,
                       missing_data=missing_data or missing_summary(rows), pipeline_commit=pipeline_commit,
                       status_flags=flags, **s)
    sc["metrics"] = metrics_meta or sorted({r["metric"] for r in rows})
    sc.update(extra or {})
    return sc


def missing_summary(rows):
    n = len(rows)
    miss = sum(1 for r in rows if r.get("value") is None)
    return {"rows": n, "null_rows": miss, "pct_null": round(100.0 * miss / n, 2) if n else None,
            "handling": "kept null and flagged; never interpolated or filled"}


def content_checksum(obj):
    return sha256_bytes(canonical_json(obj))
