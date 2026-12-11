# Observatory data pipeline (step 12A)

Fetches, validates and derives tract-level layers for Miami-Dade (12086), Broward (12011) and Palm Beach (12099), and
packages them as a release bundle. The real fetch runs only in GitHub Actions (ADR-0002, ADR-0014); this folder is code plus
tests on `mock_` fixtures. **No real upstream data has been fetched or processed yet.**

## Layout
- `src/observatory_pipeline/fetch.py` one client: host-bound per source, polite UA, retry 429/5xx with backoff and Retry-After, 3xx and other 4xx permanent, `fetch_record` for every call, key only for its own host, URLs redacted.
- `sources/` geometry, acs, places, svi, nri, nlcd (zonal), landsat_lst (composite and tract rows), climate (ERA5, CMIP6 range).
- `geo.py` UTM 17N and CONUS Albers projections (no pyproj), exact pixel-polygon coverage, weighted stats.
- `provenance.py`, `layers.py` sidecar fields and per-source metadata; `qa.py` gates; `release.py` bundle builder; `stages.py`, `cli.py` wiring.
- `publish/verify_artifact.py` standalone stdlib verifier for the publish job.
- Region config: `data/regions/south-florida.json` (no hosts, URLs or keys; rejected by `config.py` if present).

## Run
Tests (no network, no secrets): `cd pipeline && PYTHONPATH=src python3 -m pytest tests -q` (or `python3 -m unittest discover -s tests`).
Build (Actions only): `python -m observatory_pipeline build --config data/regions/south-florida.json --out build/data --raw build/raw --version 2026.12.1 --commit $GITHUB_SHA [--svi-url URL] [--nri-url URL]`.
Workflow spec: `docs/plans/12a-pipeline-workflow.yml` (to be installed as `.github/workflows/pipeline.yml`).

## Secrets
- `CENSUS_API_KEY`: build job only (Environment `pipeline`, main only). Everything else used here is keyless.
- The publish job and the tests need no secret. Nothing here reads `.env`.

## Release output
`data/releases/<YYYY.MM.N>/{manifest.json, qa_report.json, README.md, layers/*.json, layers/*.provenance.json}` plus
`proposed_CURRENT.json` beside it. The pipeline never writes `data/releases/CURRENT`; the PR does, and a human merges it.
Files over 5 MB fail QA. A failed QA leaves no release folder.

## Not done / untested / to confirm
- Raster stages (`rasterio_io.py`, `stages.stage_lst_county`, NLCD/TCC reads, TIGER shapefile conversion, shapely simplification) were not run: rasterio, pyshp, shapely and the network are unavailable here.
- SVI, NRI, NLCD and TCC URLs, file names and column names are **unverified** (hosts were not reachable in design sessions); the SVI/NRI parsers fail loudly on a missing column; URLs are workflow inputs.
- No keyed ACS response was ever saved (302 without key): the ACS parser is tested on a hand-built `mock_acs_response.json` in the documented shape.
- LST method values flagged as proposals: N>=3 clear dates, per-pixel median, scene cloud < 20, ST_QA cut-off not applied, composite statistic. Method owner: Priya; thresholds: Theo.
- Coverage fractions are exact except an edge crossing a pixel by under about 1/32 of its width (tested to 1e-4 pixel area); the ADR names exactextract-style coverage, so Priya should confirm this implementation.
- The land mask for LST is an input array on the LST grid (derived from NLCD water class, nearest-neighbour) and is not yet produced by any stage.
- Lockfile with hashes is not generated; `requirements.lock` (hash-pinned) is NOT generated yet; see `requirements.in`.
- CMIP6 model list comes from `docs/research/dataset-inventory.md`; models that fail at run time are dropped and listed.
- `HEAT_THRESHOLD_C = 32.2` is a placeholder for the heat-stress scientist's definition.
