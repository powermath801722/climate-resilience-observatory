"""Command line: `python -m observatory_pipeline build --config data/regions/south-florida.json --out <dir> --version 2026.12.1`.
Runs in the GitHub Actions `build` job only (needs network; CENSUS_API_KEY from env). Writes the release bundle under <dir>.
LST/NLCD raster stages are wired by --with-rasters and are untested in the design environment."""
import argparse, json, pathlib, sys

from . import qa, stages
from .sources.landsat_lst import layer_flags
from .thresholds import THRESHOLDS
from .release import build_release
from .util import sha256_file


def main(argv=None):
    ap = argparse.ArgumentParser(prog="observatory_pipeline")
    sub = ap.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("build")
    b.add_argument("--config", required=True); b.add_argument("--out", required=True); b.add_argument("--raw", required=True)
    b.add_argument("--version", required=True); b.add_argument("--commit", default="unknown"); b.add_argument("--lockfile", default="pipeline/requirements.lock")
    b.add_argument("--run-url", default=None); b.add_argument("--geoids-file", default=None, help="JSON list of analysis-geometry GEOIDs (from the TIGER conversion)"); b.add_argument("--svi-url", default=None); b.add_argument("--nri-url", default=None)
    a = ap.parse_args(argv)
    cfg = json.loads(pathlib.Path(a.config).read_text())
    from .config import validate_region_config
    validate_region_config(cfg)
    layers, recs = [], []
    jobs = [lambda: stages.stage_acs(cfg, a.raw, a.commit), lambda: stages.stage_places(cfg, a.raw, a.commit),
            lambda: stages.stage_climate(cfg, a.raw, a.commit)]
    if a.svi_url:
        jobs.append(lambda: stages.stage_bulk_csv("svi", a.svi_url, cfg, a.raw, a.commit))
    if a.nri_url:
        jobs.append(lambda: stages.stage_bulk_csv("nri", a.nri_url, cfg, a.raw, a.commit))
    for j in jobs:
        layer, r = j()
        layers.append(layer); recs += r
    errs, warns = [], []
    geo = None
    if a.geoids_file:
        geo = set(json.loads(pathlib.Path(a.geoids_file).read_text()))
        by = {}
        for l in layers:
            if "metrics" in l["layer"]:
                key = "acs" if l["layer_id"].startswith("acs") else "places" if l["layer_id"].startswith("places") else l["layer_id"]
                by[key] = {r["geoid"] for r in l["layer"]["metrics"]}
        e, w = qa.check_geoid_sets(geo, by, places_expected=cfg["places"].get("expected_tract_count_crosscheck"))
        errs += e; warns += w
    else:
        warns.append("geoid_set_check_not_run: no --geoids-file given (hard ACS vs geometry equality NOT checked)")
    for l in layers:   # LST guard flags are recomputed from the dates actually used, then compared with the sidecar
        sc = l["sidecar"]
        if sc.get("quantity_kind") == "land_surface_temperature":
            years, fl = layer_flags(sc.get("dates_used", []))
            errs += [f"{l['layer_id']}: flag {f} missing" for f in fl if f not in sc["status_flags"]]
    m = build_release(a.out, a.version, layers, fetch_records=recs, parameters={"config": cfg, "thresholds": THRESHOLDS}, pipeline_commit=a.commit,
                      lockfile_sha256=sha256_file(a.lockfile), region_config_sha256=sha256_file(a.config), run_url=a.run_url,
                      published_metric_layers=cfg.get("tract_metrics_published", []), extra_errors=errs, warnings=warns,
                      extra_qa={"geoid_check_run": bool(a.geoids_file)})
    # Outputs for the publish job (separate-channel hash, ADR-0014 U1) are emitted by the workflow from the artifact files.
    print(json.dumps({"release": a.version, "manifest_sha256": m["_manifest_sha256"], "layers": [l["layer_id"] for l in layers]}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
