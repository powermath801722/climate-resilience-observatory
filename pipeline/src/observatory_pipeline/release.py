"""Release builder: data/releases/<YYYY.MM.N>/ with manifest.json (sha256 per file), qa_report.json, README.md,
layers/*.json and layers/*.provenance.json. It never writes data/releases/CURRENT: that pointer changes only through a
merged PR. A `proposed_CURRENT.json` is written beside the releases folder for the publish job to put in the PR."""
import pathlib, re, shutil

from . import PIPELINE_NAME, PIPELINE_VERSION
from .qa import check_file_sizes, check_tract_layer, estimate_db_rows, scan_secrets, state_counts
from .thresholds import FLAG_STATE, THRESHOLDS
from .util import sha256_file, utc_now, write_json

VERSION_RE = re.compile(r"^\d{4}\.(0[1-9]|1[0-2])\.\d+$")


class ReleaseError(Exception):
    pass


def build_release(out_root, version, layers, *, geometry=None, fetch_records=(), parameters=None, pipeline_commit="unknown",
                  lockfile_sha256="unknown", region_config_sha256="unknown", run_url=None, secret_values=(),
                  published_metric_layers=(), extra_errors=(), warnings=(), extra_qa=None):
    """layers: list of dict(layer_id, layer (json-able), sidecar). Returns manifest dict. Raises ReleaseError on QA failure
    BEFORE anything is left in place (a failed build leaves no release folder)."""
    if not VERSION_RE.match(version):
        raise ReleaseError(f"version {version!r} is not YYYY.MM.N")
    out_root = pathlib.Path(out_root)
    rel = out_root / "releases" / version
    if rel.exists():
        raise ReleaseError(f"{rel} exists; releases are append-only")
    started = utc_now()
    errs, warns = list(extra_errors), list(warnings)
    ids = [l["layer_id"] for l in layers]
    if len(set(ids)) != len(ids):
        errs.append("duplicate layer_id")
    for l in layers:
        sc = l["sidecar"]
        if sc.get("layer_id") != l["layer_id"]:
            errs.append(f"{l['layer_id']}: sidecar layer_id mismatch")
        if sc.get("layer_type", "tract_metrics") == "tract_metrics":
            e, w = check_tract_layer(l["layer"], sc)
            errs += [f"{l['layer_id']}: {x}" for x in e]
            warns += [f"{l['layer_id']}: {x}" for x in w]
    if errs:
        raise ReleaseError("QA failed:\n  " + "\n  ".join(errs))
    tmp = out_root / f".building-{version}"
    if tmp.exists():
        shutil.rmtree(tmp)
    try:
        (tmp / "layers").mkdir(parents=True)
        files = {}
        for l in layers:
            lid = l["layer_id"]
            body = dict(l["layer"], layer_id=lid, release_version=version)
            sc = dict(l["sidecar"], release_version=version)
            files[f"layers/{lid}.json"] = write_json(tmp / "layers" / f"{lid}.json", body)
            files[f"layers/{lid}.provenance.json"] = write_json(tmp / "layers" / f"{lid}.provenance.json", sc)
        (tmp / "README.md").write_text(f"# Data release {version}\n\nBuilt by {PIPELINE_NAME} {PIPELINE_VERSION}. "
                                       "Candidate until the pull request that bumps data/releases/CURRENT is merged by a human.\n")
        files["README.md"] = sha256_file(tmp / "README.md")
        pub = [l["layer"] for l in layers if l["layer_id"] in set(published_metric_layers)]
        qa = {"version": version, "checked_at": utc_now(), "errors": [], "warnings": warns, "layers": ids,
              "db_estimate": estimate_db_rows(pub), "rows_per_layer": {l["layer_id"]: len(l["layer"].get("metrics", [])) for l in layers},
              "data_states_per_layer": {l["layer_id"]: state_counts(l["layer"]["metrics"]) for l in layers if "metrics" in l["layer"]},
              "closed_reason_list": sorted(FLAG_STATE), "thresholds": THRESHOLDS, **(extra_qa or {}),
              "mock_fixture_layers": [l["layer_id"] for l in layers if "mock_fixture" in l["sidecar"].get("status_flags", [])]}
        files["qa_report.json"] = write_json(tmp / "qa_report.json", qa)
        size_errs = check_file_sizes(tmp)
        hits = scan_secrets(tmp, secret_values)
        if size_errs or hits:
            raise ReleaseError("QA failed:\n  " + "\n  ".join(size_errs + [f"secret-like content ({n}) in {p}" for p, n in hits]))
        rows_map = {f"layers/{l['layer_id']}.json": len(l["layer"]["metrics"]) for l in layers if "metrics" in l["layer"]}
        manifest = {"release_version": version, "pipeline": f"{PIPELINE_NAME} {PIPELINE_VERSION}", "pipeline_commit": pipeline_commit,
                    "lockfile_sha256": lockfile_sha256, "region_config_sha256": region_config_sha256, "run_url": run_url,
                    "started_at": started, "finished_at": utc_now(), "parameters": parameters or {}, "thresholds": THRESHOLDS, "geometry": geometry,
                    "inputs": [{"fetch_id": r["fetch_id"], "url": r["url_redacted"], "sha256": r["raw_sha256"], "bytes": r["raw_bytes"],
                                "retrieved_at": r["retrieved_at"], "checksum_scope": r["checksum_scope"]} for r in fetch_records],
                    "outputs": [{"path": p, "sha256": h, "bytes": (tmp / p).stat().st_size, **({"rows": rows_map[p]} if p in rows_map else {})}
                                for p, h in sorted(files.items())]}
        mh = write_json(tmp / "manifest.json", manifest)
        rel.parent.mkdir(parents=True, exist_ok=True)
        tmp.rename(rel)
        write_json(out_root / "proposed_CURRENT.json", {"version": version, "manifest_sha256": mh})
        manifest["_manifest_sha256"] = mh
        return manifest
    finally:
        if tmp.exists():
            shutil.rmtree(tmp)
