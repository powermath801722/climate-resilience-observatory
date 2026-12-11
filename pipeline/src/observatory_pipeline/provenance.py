"""Provenance sidecar builder and validator (data-quality-and-provenance.md section 1; ADR-0014 items 6 and 8)."""
from . import PIPELINE_NAME, PIPELINE_VERSION
from .util import utc_now

VARIABLE_KINDS = {"observation", "satellite_retrieval", "reanalysis_model_estimate", "projection", "survey_estimate",
                  "model_based_estimate"}
GEOMETRY_KIND = "reference_geometry"  # only for layer_type == "geometry" (proposal, auditor to confirm)
SPATIAL_SUPPORT = {"tract", "coarse", "point"}
STATUS_FLAGS = {"model-based", "context_only", "single_season_snapshot", "atmospheric_input_break", "includes_tier2",
                "temporal_mismatch", "experimental", "preliminary", "archived-unofficial", "mock_fixture",
                "survey_estimate_with_moe", "projection_range_only", "unverified_source_schema", "unpublished_candidate"}
REQUIRED = ["layer_id", "layer_type", "title", "description", "variable", "quantity_kind", "units", "variable_kind",
            "source_ids", "source_version", "source_items", "request_urls", "retrieved_at", "source_last_modified",
            "checksum_sha256", "licence", "attribution", "spatial_unit", "spatial_support", "crs", "geography_vintage",
            "temporal_coverage", "temporal_aggregation", "time_zone", "processing_steps", "uncertainty",
            "uncertainty_text", "missing_data", "status_flags", "known_limits", "resolution", "generated_by",
            "generated_at", "fetch_ids", "pipeline_commit"]


def build_sidecar(**f):
    """Fill generated_* defaults. Does not invent scientific fields: missing ones are caught by validate_sidecar."""
    f.setdefault("generated_by", f"{PIPELINE_NAME} {PIPELINE_VERSION}")
    f.setdefault("generated_at", utc_now())
    f.setdefault("layer_type", "tract_metrics")
    f.setdefault("status_flags", [])
    f.setdefault("request_urls", [])
    f.setdefault("fetch_ids", [])
    return f


def validate_sidecar(sc):
    """Return a list of problems (empty = valid)."""
    p = []
    for k in REQUIRED:
        if k not in sc or sc[k] is None or sc[k] == "" or (isinstance(sc[k], (list, dict)) and k in (
                "source_ids", "processing_steps") and not sc[k]):
            p.append(f"missing or empty field: {k}")
    if p:
        return p
    if str(sc["units"]).strip() == "":
        p.append("units blank")
    geom = sc["layer_type"] == "geometry"
    if geom:
        if sc["variable_kind"] != GEOMETRY_KIND:
            p.append("geometry layer must use variable_kind reference_geometry")
    elif sc["variable_kind"] not in VARIABLE_KINDS:
        p.append(f"variable_kind {sc['variable_kind']!r} not in controlled vocabulary")
    if sc["spatial_support"] not in SPATIAL_SUPPORT:
        p.append(f"spatial_support {sc['spatial_support']!r} invalid")
    if not str(sc["retrieved_at"]).endswith("Z"):
        p.append("retrieved_at must be UTC (Z)")
    if not str(sc["checksum_sha256"]).replace(",", "").strip():
        p.append("checksum_sha256 empty")
    for fl in sc["status_flags"]:
        if fl not in STATUS_FLAGS:
            p.append(f"unknown status flag {fl}")
    if sc["quantity_kind"] == "land_surface_temperature":
        for k in ("n_seasons_in_composite", "n_summers", "overpass_local_min", "overpass_local_max", "composite_cache_key", "land_mask"):
            if k not in sc:
                p.append(f"LST sidecar missing {k}")
        if "not air temperature" not in sc["units"] and "not air temperature" not in sc["uncertainty_text"]:
            p.append("LST label must state land surface temperature (skin), not air temperature")
    if sc["spatial_support"] == "coarse" and ("requested_coordinates" not in sc or "returned_coordinates" not in sc):
        p.append("grid source needs requested_coordinates and returned_coordinates")
    return p
