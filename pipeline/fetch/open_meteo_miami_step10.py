#!/usr/bin/env python3
"""Step 10 Round A data pull for the climatologist interview: Open-Meteo, one point (Miami).

Data type: REAL API data (never synthetic). Two kinds, labelled in each sidecar:
  - era5 archive: reanalysis (not observations, not station data)
  - MRI_AGCM3_2_S via the Climate API: CMIP6 HighResMIP climate-model SIMULATION
    (one model, one grid cell; not a forecast, not an ensemble, not bias-corrected)
Inputs: none (network). Run (main session only, needs network):
    python3 pipeline/fetch/open_meteo_miami_step10.py
Outputs: data/raw/open-meteo/step10/<name>.json (raw body, untouched) and <name>.meta.json.
Use: regional climate context for the interview. Not for tract-level maps; apparent temperature is
not air temperature; model output is not a projection of any single year.
Standard library only. No secrets are used (free non-commercial endpoints, no API key).
"""
import hashlib
import json
import os
import random
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

UA = "climate-observatory-research/0.1 (open research project; generic client)"
TIMEOUT = 60
MAX_TRIES = 5
LAT, LON, TZ = 25.77, -80.19, "America/New_York"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data", "raw", "open-meteo", "step10")
OUT = os.path.normpath(OUT)

ARCHIVE = "https://archive-api.open-meteo.com/v1/archive"
CLIMATE = "https://climate-api.open-meteo.com/v1/climate"
MODEL = "MRI_AGCM3_2_S"
ERA5_VARS = "temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min"
CLIM_VARS = "temperature_2m_max,temperature_2m_min"
# Licence text per Open-Meteo licence page as recorded in project docs; NOT re-verified in this run
# (open-meteo.com was not reachable from the build sandbox). Reviewer: confirm at https://open-meteo.com/en/licence
# Licence is per source: the ERA5 wording must not be reused for CMIP6 (audit m4, 2026-12-10).
LICENCE_OPEN_METEO = ("Open-Meteo weather data CC BY 4.0 (attribution: 'Weather data by Open-Meteo.com'); free API is "
                      "non-commercial use. UNVERIFIED: open-meteo.com licence page not reachable at fetch time.")
LICENCE_ERA5 = (LICENCE_OPEN_METEO + " Underlying ERA5: Copernicus Climate Change Service / ECMWF (Copernicus licence). "
                "NOT re-verified at fetch time.")
LICENCE_CMIP6 = (LICENCE_OPEN_METEO + " Underlying data: CMIP6 HighResMIP model MRI_AGCM3_2_S (MRI, Japan), served via "
                 "Open-Meteo Climate API; the model data terms (CMIP6 licence of the originating group, via ESGF) are "
                 "UNVERIFIED and not stated here. This is not the Copernicus/ERA5 licence.")
ATTRIBUTION_CMIP6 = ("Weather data by Open-Meteo.com; CMIP6 HighResMIP model MRI_AGCM3_2_S (MRI); "
                     "originating-group attribution terms UNVERIFIED")

ERA5_LIMITS = ("ERA5 reanalysis ~0.25 deg (about 25 km) grid, returned cell centre differs from requested point; "
               "Open-Meteo may interpolate/downscale and elevation-adjust; reanalysis is not station observation; "
               "apparent temperature is a model-derived index (not air temperature); daily values in the requested "
               "timezone; 2025 is the latest full calendar year, recent months may be ERA5T (preliminary).")
CLIM_LIMITS = ("Single CMIP6 HighResMIP model (MRI_AGCM3_2_S, ~20 km); one realisation, no model spread; "
               "not bias-corrected by us; a climate simulation, not a forecast: individual years/days are not "
               "predictions, use multi-year statistics; API date range documented/observed to end 2050-12-31 "
               "(2041-2060 returned 'Invalid date' in an earlier test); the same model's 1991-2020 run is the "
               "like-for-like baseline (do not subtract ERA5 from model without noting the model-reanalysis bias).")

# name, base, params, data_type, limits
REQUESTS = [
    ("era5_miami_1991_2020", ARCHIVE, dict(start_date="1991-01-01", end_date="2020-12-31", models="era5", daily=ERA5_VARS),
     "reanalysis", ERA5_LIMITS),
    ("era5_miami_2025", ARCHIVE, dict(start_date="2025-01-01", end_date="2025-12-31", models="era5", daily=ERA5_VARS),
     "reanalysis", ERA5_LIMITS),
    ("cmip6_mri_miami_1991_2020", CLIMATE, dict(start_date="1991-01-01", end_date="2020-12-31", models=MODEL, daily=CLIM_VARS),
     "climate-model simulation (CMIP6 HighResMIP historical baseline)", CLIM_LIMITS),
    ("cmip6_mri_miami_2041_2050", CLIMATE, dict(start_date="2041-01-01", end_date="2050-12-31", models=MODEL, daily=CLIM_VARS),
     "climate-model simulation (CMIP6 HighResMIP future, SSP5-8.5 per Open-Meteo docs; unverified here)", CLIM_LIMITS),
    # Second attempt: expected to fail (earlier test: 'Invalid date' for end 2060). Error is recorded verbatim.
    ("cmip6_mri_miami_2051_2060_attempt", CLIMATE, dict(start_date="2051-01-01", end_date="2060-12-31", models=MODEL, daily=CLIM_VARS),
     "climate-model simulation (CMIP6 HighResMIP future) - attempt beyond documented range", CLIM_LIMITS),
]


def build_url(base, params):
    q = dict(latitude=LAT, longitude=LON, timezone=TZ, **params)
    return base + "?" + urllib.parse.urlencode(q, safe=",")


def fetch(url):
    """Return (status, body_bytes, headers). Retry only 429/5xx/network errors; other 4xx are permanent."""
    last = None
    for attempt in range(1, MAX_TRIES + 1):
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
                return r.status, r.read(), dict(r.headers)
        except urllib.error.HTTPError as e:
            body = e.read()
            if e.code != 429 and e.code < 500:
                return e.code, body, dict(e.headers)  # permanent: record verbatim, no retry
            last = (e.code, body, dict(e.headers))
            ra = e.headers.get("Retry-After")
            wait = float(ra) if ra and ra.replace(".", "", 1).isdigit() else min(60, 2 ** attempt) + random.random()
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            last = (None, str(e).encode(), {})
            wait = min(60, 2 ** attempt) + random.random()
        print(f"   retry {attempt}/{MAX_TRIES} in {wait:.1f}s (status {last[0]})", file=sys.stderr)
        time.sleep(wait)
    return last


def main():
    os.makedirs(OUT, exist_ok=True)
    urls = []
    for name, base, params, dtype, limits in REQUESTS:
        url = build_url(base, params)
        urls.append(url)
        print(f"REQUEST {name}: {url}")
        retrieved = datetime.now(timezone.utc).isoformat(timespec="seconds")
        status, body, headers = fetch(url)
        sha = hashlib.sha256(body).hexdigest()
        ok = status == 200
        parsed = None
        try:
            parsed = json.loads(body)
        except Exception:
            pass
        error_text = None
        if not ok:
            error_text = body.decode("utf-8", "replace")  # verbatim
        with open(os.path.join(OUT, name + ".json"), "wb") as f:
            f.write(body)
        d = parsed if isinstance(parsed, dict) else {}
        meta = {
            "name": name,
            "request_url": url,  # no keys used
            "requested_latitude": LAT, "requested_longitude": LON, "timezone_requested": TZ,
            "retrieved_at_utc": retrieved,
            "http_status": status,
            "ok": ok,
            "error_verbatim": error_text,
            "sha256_body": sha,
            "size_bytes": len(body),
            "source_name": "Open-Meteo " + ("Historical Weather API (ERA5)" if base == ARCHIVE else "Climate API (CMIP6 HighResMIP)"),
            "data_type": dtype,
            "variable_kind": "reanalysis" if base == ARCHIVE else "model_simulation",
            "model": params["models"],
            "returned_latitude": d.get("latitude"), "returned_longitude": d.get("longitude"),
            "returned_elevation_m": d.get("elevation"),
            "timezone_returned": d.get("timezone"),
            "units_returned": d.get("daily_units"),
            "licence": LICENCE_ERA5 if base == ARCHIVE else LICENCE_CMIP6,
            "attribution": "Weather data by Open-Meteo.com" if base == ARCHIVE else ATTRIBUTION_CMIP6,
            "source_version": "not recorded by API; ERA5 vs ERA5T (preliminary) not flagged per value" if base == ARCHIVE else "not recorded by API; CMIP6 HighResMIP run/member not stated in response",
            "processing_steps": ["none: raw API response stored unmodified"],
            "uncertainty": "not quantified (single realisation, no model spread)" if base != ARCHIVE else "not quantified; reanalysis, not observation",
            "known_limits": limits,
            "user_agent": UA,
            "response_headers_subset": {k: v for k, v in headers.items() if k.lower() in ("date", "content-type", "retry-after", "last-modified")},
            "generated_by": "pipeline/fetch/open_meteo_miami_step10.py",
        }
        with open(os.path.join(OUT, name + ".meta.json"), "w") as f:
            json.dump(meta, f, indent=2)
        print(f"   status={status} bytes={len(body)} sha256={sha[:16]}... grid=({meta['returned_latitude']},{meta['returned_longitude']}, {meta['returned_elevation_m']} m)"
              + ("" if ok else f" ERROR={error_text[:200]}"))
        time.sleep(1)  # sequential and polite
    print("\nALL REQUESTED URLS")
    for u in urls:
        print(u)


if __name__ == "__main__":
    main()
