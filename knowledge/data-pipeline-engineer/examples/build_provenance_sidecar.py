#!/usr/bin/env python3
"""Build and validate a provenance sidecar for a saved API sample.

Worked example for knowledge/data-pipeline-engineer (step 8). Standard library only, no network.

Input : docs/research/samples/data-sources/open-meteo-historical-era5.json (saved 2026-12-10)
        docs/research/samples/data-sources/ncei-ads-daily-summaries.json   (station cross-check)
Output: knowledge/data-pipeline-engineer/examples/open-meteo-historical-era5.provenance.json
        and a validation report on stdout (saved as build_provenance_sidecar.output.txt).

Field list: docs/research/data-quality-and-provenance.md section 1 (required sidecar fields).
The script also validates a deliberately broken sidecar to show that the checks catch real defects.

Run from anywhere:  python3 -I knowledge/data-pipeline-engineer/examples/build_provenance_sidecar.py
"""
import copy
import hashlib
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
SAMPLES = REPO / "docs" / "research" / "samples" / "data-sources"
RAW = SAMPLES / "open-meteo-historical-era5.json"
STATION = SAMPLES / "ncei-ads-daily-summaries.json"
OUT = HERE / "open-meteo-historical-era5.provenance.json"

# Required fields, in the order of data-quality-and-provenance.md section 1.
REQUIRED = [
    "layer_id", "title", "description", "variable", "quantity_kind", "units", "source_ids",
    "source_version", "source_items", "request_urls", "retrieved_at", "source_last_modified",
    "checksum_sha256", "licence", "attribution", "spatial_unit", "crs", "geography_vintage",
    "temporal_coverage", "temporal_aggregation", "time_zone", "processing_steps", "uncertainty",
    "missing_data", "status_flags", "generated_by", "generated_at",
]
# Added by the data-provenance skill: observation vs projection vs model estimate is explicit.
REQUIRED_EXTRA = ["variable_kind"]

QUANTITY_KINDS = {  # controlled vocabulary: must say which temperature it is
    "air_temperature", "land_surface_temperature", "apparent_temperature", "heat_index",
    "wbgt", "utci", "wet_bulb_temperature", "index_score", "count", "rate", "percent",
}
VARIABLE_KINDS = {"observation", "reanalysis", "satellite_retrieval", "forecast", "projection",
                  "model_estimate", "survey_estimate", "official_statistic"}
SECRET_PATTERNS = [r"key=(?!REDACTED)[^&\s]+", r"token=(?!REDACTED)[^&\s]+", r"[?&]sig=",
                   r"sb_secret_", r"api_key=(?!REDACTED)[^&\s]+"]
ISO_INSTANT = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$")
ISO_DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def build_sidecar(raw: dict, raw_sha: str, raw_bytes: int, station: dict) -> dict:
    s = raw["sample"]
    req_lat, req_lon = 25.7617, -80.1918  # from request_url
    days = s["daily"]["time"]
    tmax = s["daily"]["temperature_2m_max"]
    # Station cross-check (Miami Intl USW00012839), only for days both files share.
    mia = {r["DATE"]: float(r["TMAX"]) for r in station["sample"] if r["STATION"] == "USW00012839"}
    diffs = [round(t - mia[d], 1) for d, t in zip(days, tmax) if d in mia]
    n_null = sum(v is None for v in tmax)
    return {
        "layer_id": "openmeteo_bestmatch_tmax_daily_miami_point_2024-07-01_07",
        "title": "Daily maximum 2 m air temperature, Open-Meteo historical (best_match), downtown Miami grid cell",
        "description": "Gridded daily maximum air temperature at 2 m for the grid cell nearest downtown Miami, 1-7 July 2024. "
                       "Reanalysis-based model output, not a station observation and not land surface temperature.",
        "variable": "temperature_2m_max",
        "quantity_kind": "air_temperature",
        "variable_kind": "reanalysis",
        "units": "Cel",  # UCUM for degrees Celsius; response daily_units said "°C"
        "source_ids": ["openmeteo-historical"],  # id in docs/research/dataset-register.csv
        "source_version": "Open-Meteo Historical Weather API v1, models=best_match (NOT pinned)",
        "source_items": ["archive-api.open-meteo.com/v1/archive daily temperature_2m_max"],
        "request_urls": [raw["request_url"]],
        "retrieved_at": raw["retrieved"],  # sample stored a date only; see validator warning
        "source_last_modified": "not provided by the API (no Last-Modified recorded in the sample)",
        "checksum_sha256": raw_sha,
        "checksum_scope": f"saved trimmed sample file {RAW.name} ({raw_bytes} bytes), not the original HTTP body",
        "licence": "CC BY 4.0",
        "attribution": "Weather data by Open-Meteo.com",
        "spatial_unit": "single model grid cell (best_match blend of ERA5 0.25 deg, ERA5-Land 0.1 deg, IFS 9 km)",
        "requested_coordinates": [req_lat, req_lon],
        "returned_coordinates": [s["latitude"], s["longitude"]],
        "crs": "EPSG:4326",
        "geography_vintage": "not applicable (grid cell, not a census geography)",
        "temporal_coverage": f"{days[0]}/{days[-1]}",
        "temporal_aggregation": "daily maximum of hourly values, local civil days (timezone=America/New_York requested)",
        "time_zone": s["timezone"],
        "api_reported_utc_offset_seconds": s["utc_offset_seconds"],
        "processing_steps": [
            {"step": 1, "op": "fetch", "params": {"daily": "temperature_2m_max", "timezone": "America/New_York"},
             "code_commit": "none (manual sample, 2026-12-10)"},
            {"step": 2, "op": "trim", "params": {"kept": "daily block only"}, "code_commit": "none"},
        ],
        "uncertainty": "not quantified by the source. Cross-check: grid-cell TMAX minus Miami Intl station TMAX = "
                       f"{diffs} degC on the overlapping days (reanalysis cooler than the airport station).",
        "missing_data": f"{n_null} of {len(tmax)} daily values null",
        "status_flags": ["model-unpinned", "sample-not-pipeline"],
        "generated_by": "knowledge/data-pipeline-engineer/examples/build_provenance_sidecar.py",
        "generated_at": raw["retrieved"],
    }


def validate(side: dict) -> tuple[list[str], list[str]]:
    errors, warnings = [], []
    for f in REQUIRED + REQUIRED_EXTRA:
        v = side.get(f)
        if v is None or v == "" or v == []:
            errors.append(f"missing or empty required field: {f}")
    if side.get("quantity_kind") not in QUANTITY_KINDS:
        errors.append(f"quantity_kind not in controlled vocabulary: {side.get('quantity_kind')!r}")
    if side.get("variable_kind") not in VARIABLE_KINDS:
        errors.append(f"variable_kind not allowed: {side.get('variable_kind')!r}")
    if not str(side.get("units", "")).strip():
        errors.append("units blank")
    if not re.fullmatch(r"[0-9a-f]{64}", str(side.get("checksum_sha256", ""))):
        errors.append("checksum_sha256 is not a 64-character hex SHA-256")
    for url in side.get("request_urls", []):
        for pat in SECRET_PATTERNS:
            if re.search(pat, url):
                errors.append(f"possible secret in request_urls (pattern {pat}): redact before saving")
    for f in ("retrieved_at", "generated_at"):
        v = str(side.get(f, ""))
        if ISO_DATE.fullmatch(v):
            warnings.append(f"{f} is a date only ({v}); pipeline runs must record a UTC instant like 2026-12-10T02:48:13Z")
        elif v and not ISO_INSTANT.fullmatch(v):
            errors.append(f"{f} is not ISO 8601 UTC: {v!r}")
    if side.get("quantity_kind") == "land_surface_temperature" and "air" in side.get("title", "").lower():
        errors.append("title mixes LST with air temperature")
    if "best_match" in side.get("source_version", "") and "model-unpinned" not in side.get("status_flags", []):
        errors.append("best_match used without the model-unpinned flag")
    if "best_match" in side.get("source_version", ""):
        warnings.append("models=best_match: acceptable for a one-off sample, NOT for trend work (pin models=era5)")
    rq, rt = side.get("requested_coordinates"), side.get("returned_coordinates")
    if side.get("crs") == "EPSG:4326" and "grid" in side.get("spatial_unit", "") and not (rq and rt):
        errors.append("grid API: store both requested and returned coordinates")
    elif rq and rt:
        warnings.append(f"grid snap: requested {rq} -> returned {rt} (store both; do not present as point value)")
    off = side.get("api_reported_utc_offset_seconds")
    cov = side.get("temporal_coverage", "")
    if side.get("time_zone") == "America/New_York" and off == -18000 and re.search(r"-0[4-9]-|-10-", cov):
        warnings.append("API reported UTC offset -18000 s (UTC-5) for a July period in America/New_York, where "
                        "civil time is UTC-4 (EDT). Day boundaries may be standard-time; cause unverified, "
                        "check Open-Meteo docs before using daily extremes near midnight")
    return errors, warnings


def report(name: str, side: dict) -> bool:
    errors, warnings = validate(side)
    print(f"--- {name}")
    print(f"required fields checked: {len(REQUIRED) + len(REQUIRED_EXTRA)}")
    for e in errors:
        print(f"ERROR   {e}")
    for w in warnings:
        print(f"WARNING {w}")
    ok = not errors
    print(f"RESULT  {'PASS' if ok else 'FAIL'} ({len(errors)} errors, {len(warnings)} warnings)")
    return ok


def main() -> None:
    raw = json.loads(RAW.read_text(encoding="utf-8"))
    station = json.loads(STATION.read_text(encoding="utf-8"))
    raw_sha = sha256_of(RAW)
    side = build_sidecar(raw, raw_sha, RAW.stat().st_size, station)
    OUT.write_text(json.dumps(side, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"input  {RAW.relative_to(REPO)}")
    print(f"sha256 {raw_sha}")
    print(f"wrote  {OUT.relative_to(REPO)}")
    good = report("sidecar built from saved sample", side)

    # Negative test: three defects the checks must catch.
    bad = copy.deepcopy(side)
    bad["units"] = ""
    bad["quantity_kind"] = "temperature"  # ambiguous: which temperature?
    bad["request_urls"] = [raw["request_url"] + "&key=abc123"]  # fake, unredacted key
    caught = not report("deliberately broken copy (blank units, vague quantity, unredacted key)", bad)
    print(f"\nsummary: good sidecar passes={good}; broken sidecar rejected={caught}")


if __name__ == "__main__":
    main()
