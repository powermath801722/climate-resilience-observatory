"""QA gates (ADR-0014 items 3, 4, 8). Every check returns problems; the release builder refuses to publish on any error.
Warnings never fail a release but are written to qa_report.json."""
import json, pathlib, re, urllib.parse

from .provenance import validate_sidecar
from .sources.acs import SENTINELS as ACS_SENTINELS
from .sources.landsat_lst import layer_flags
from .thresholds import FLAG_PREFIX_STATE, FLAG_STATE, THRESHOLDS as T
from .util import GEOID_RE

MAX_FILE_BYTES = 5_000_000          # 5 MB per-file rule
TRACT_METRICS_BUDGET_BYTES = 25_000_000  # ADR-0014 item 4
EST_BYTES_PER_ROW = 150             # ESTIMATE (row + index), to be measured at step 11
TEXT_EXT = {".json", ".csv", ".txt", ".md", ".log", ".geojson", ".yaml", ".yml"}
LST_REQUIRED_WITH_LST = {"clear_frac", "n_valid_px"}
RANK_WORDS = ("rank", "quantile", "hottest", "decile", "percentile", "pctile", "band", "quintile", "tercile")
SENTINEL_VALUES = {float(x) for x in ACS_SENTINELS} | {-999.0}

PATTERNS = [
    ("unredacted key=", re.compile(r"[?&;\s\"']key=(?!REDACTED)[^&\s\"']+", re.I)),
    ("SAS/signature parameter", re.compile(r"[?&](sig|sv|se|sp|skoid|sktid|skt|ske|sks|skv|spr|sr)=(?!REDACTED)[^&\s\"']+")),
    ("token value", re.compile(r"token[\"']?\s*[:=]\s*[\"']?(?!REDACTED)[A-Za-z0-9._~+/-]{12,}", re.I)),
    ("Authorization header", re.compile(r"authorization\s*[:=]", re.I)),
    ("sb_secret_", re.compile(r"sb_secret_")), ("sk-ant-", re.compile(r"sk-ant-")),
    ("github_pat_", re.compile(r"github_pat_")), ("ghp_", re.compile(r"ghp_[A-Za-z0-9]")),
    ("JWT", re.compile(r"eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.")),
]


def scan_secrets(root, secret_values=()):
    """Scan every text file under root. Returns [(path, pattern_name)]; NEVER returns or prints the matched text."""
    hits = []
    needles = []
    for s in secret_values:
        if s:
            needles += [s, urllib.parse.quote(s), urllib.parse.quote_plus(s)]
    for p in sorted(pathlib.Path(root).rglob("*")):
        if not p.is_file() or p.suffix.lower() not in TEXT_EXT:
            continue
        t = p.read_text("utf-8", errors="replace")
        for name, rx in PATTERNS:
            if rx.search(t):
                hits.append((str(p), name))
        if any(n in t for n in needles):
            hits.append((str(p), "exact secret value"))
    return hits


def flag_state(flag):
    if flag in FLAG_STATE:
        return FLAG_STATE[flag]
    for pre, st in FLAG_PREFIX_STATE.items():
        if flag.startswith(pre):
            return st
    return None


def row_state(r):
    """normal | caution | suppressed | missing. Closed list: unknown flags are a QA error (see check_tract_layer)."""
    sts = {flag_state(f) for f in r.get("flags") or []}
    if r.get("value") is None:
        return "suppressed" if "suppressed" in sts else "missing"
    return "caution" if "caution" in sts else "normal"


def state_counts(rows):
    out = {"normal": 0, "caution": 0, "suppressed": 0, "missing": 0}
    reasons = {}
    for r in rows:
        st = row_state(r)
        out[st] += 1
        if st != "normal":
            for f in r.get("flags") or []:
                if flag_state(f) in ("caution", "suppressed", "missing"):
                    reasons[f] = reasons.get(f, 0) + 1
    return {"rows": len(rows), "states": out, "reasons": dict(sorted(reasons.items()))}


def check_tract_layer(layer, sidecar):
    errs, warns = [], []
    errs += [f"sidecar: {x}" for x in validate_sidecar(sidecar)]
    rows = layer.get("metrics", [])
    flags = set(sidecar.get("status_flags", []))
    lst = sidecar.get("quantity_kind") == "land_surface_temperature"
    for r in rows:
        if not GEOID_RE.match(str(r.get("geoid", ""))):
            errs.append(f"bad GEOID {r.get('geoid')!r}")
            break
    unknown = sorted({f for r in rows for f in r.get("flags") or [] if flag_state(f) is None})
    if unknown:
        errs.append(f"flags outside the closed reason list: {unknown}")
    for r in rows:
        if r.get("value") is None and not any(flag_state(f) in ("suppressed", "missing") for f in r.get("flags") or []):
            errs.append(f"null value without a closed-list reason: {r.get('geoid')} {r.get('metric')}")
            break
    for r in rows:
        for k in ("value", "moe", "ci_low", "ci_high"):
            v = r.get(k)
            if isinstance(v, (int, float)) and float(v) in SENTINEL_VALUES:
                errs.append(f"sentinel leaked in {k}: {r.get('geoid')} {r.get('metric')}")
                break
    for r in rows:   # PLACES: CI present and consistent whenever a value is shown
        if "ci_low" in r and r.get("value") is not None:
            lo, hi = r.get("ci_low"), r.get("ci_high")
            if lo is None or hi is None or not (lo <= r["value"] <= hi):
                if not {"ci_missing", "ci_inconsistent"} & set(r.get("flags") or []):
                    errs.append(f"CI missing or inconsistent without flag: {r['geoid']} {r['metric']}")
                    break
    if lst:
        lo, hi = T["lst_degC_plausible_range"]
        for r in rows:
            if r["metric"] in ("lst_mean_degC", "lst_median_degC", "lst_p90_degC") and r["value"] is not None and not lo <= r["value"] <= hi:
                errs.append(f"{r['metric']}={r['value']} outside plausible degC range {lo}..{hi} for {r['geoid']} (Kelvin/Celsius mix-up?)")
                break
            if r["metric"] in ("clear_frac", "clear_frac_weighted") and r["value"] is not None and not 0 <= r["value"] <= 1:
                errs.append(f"{r['metric']} outside 0..1 for {r['geoid']}"); break
            if r["metric"] == "lst_sd_degC" and r["value"] is not None and r["value"] < 0:
                errs.append("negative lst_sd_degC"); break
        if not sidecar.get("land_mask") or not sidecar["land_mask"].get("epoch"):
            errs.append("LST layer has no static land mask record (NLCD class 11, with epoch); publication blocked")
        if "dates_used" in sidecar:   # recompute the guard flags from the dates actually used
            years, fl = layer_flags(sidecar["dates_used"])
            if sidecar.get("n_summers") != len(years):
                errs.append(f"n_summers {sidecar.get('n_summers')} != {len(years)} from dates_used")
            for f in fl:
                if f not in flags:
                    errs.append(f"status flag {f} required by dates_used but absent")
        else:
            errs.append("LST sidecar lacks dates_used and n_summers")
        by = {}
        for r in rows:
            by.setdefault(r["geoid"], {})[r["metric"]] = r
        for g, m in by.items():
            if any(k.startswith("lst_") for k in m) and not LST_REQUIRED_WITH_LST <= set(m):
                errs.append(f"LST tract {g} has lst_* without clear_frac and n_valid_px")
                break
            if any(k.startswith("lst_") for k in m) and "suppressed_insufficient_data" in (m.get("clear_frac", {}).get("flags") or []):
                errs.append(f"suppressed tract {g} carries lst_* rows")
                break
    # Rank-type output: never from a single-season or break-spanning LST layer, and not from fewer than min summers.
    bad = [k for k in layer if any(w in k.lower() for w in RANK_WORDS)] + \
          [r["metric"] for r in rows if any(w in r["metric"].lower() for w in RANK_WORDS)]
    if bad and (lst or "single_season_snapshot" in flags):
        n = sidecar.get("n_summers", sidecar.get("n_seasons_in_composite", 0)) or 0
        why = []
        if "single_season_snapshot" in flags: why.append("single_season_snapshot")
        if "atmospheric_input_break" in flags: why.append("atmospheric_input_break")
        if n < T["lst_min_summers_for_any_rank"]: why.append(f"{n} summers < {T['lst_min_summers_for_any_rank']}")
        if why:
            errs.append(f"rank/quantile/band output not allowed ({', '.join(why)}): {sorted(set(bad))[:3]}")
    return errs, warns


def check_geoid_sets(geometry_geoids, layers, hard=("acs",), places_expected=None):
    """layers: {key: set(geoids)}. `hard` layers must equal the geometry set; others must be a subset (missing = warn)."""
    errs, warns = [], []
    geo = set(geometry_geoids)
    for k, s in layers.items():
        s = set(s)
        if k in hard and s != geo:
            errs.append(f"GEOID sets differ for {k}: only in layer {len(s - geo)}, only in geometry {len(geo - s)}")
        elif s - geo:
            errs.append(f"{k}: {len(s - geo)} GEOIDs not in geometry")
        elif geo - s:
            warns.append(f"{k}: {len(geo - s)} geometry tracts have no value (stay missing, not filled)")
    if places_expected is not None and "places" in layers and len(layers["places"]) != places_expected:
        warns.append(f"PLACES tract count {len(layers['places'])} != cross-check {places_expected}")
    return errs, warns


def check_file_sizes(root):
    errs = []
    for p in pathlib.Path(root).rglob("*"):
        if p.is_file() and p.stat().st_size > MAX_FILE_BYTES:
            errs.append(f"{p} is {p.stat().st_size} bytes, over the {MAX_FILE_BYTES} per-file rule")
    return errs


def estimate_db_rows(layers_published):
    n = sum(len(l.get("metrics", [])) for l in layers_published)
    return {"rows": n, "est_bytes": n * EST_BYTES_PER_ROW, "budget_bytes": TRACT_METRICS_BUDGET_BYTES,
            "basis": "ESTIMATE at 150 B/row; measure at step 11", "over_budget": n * EST_BYTES_PER_ROW > TRACT_METRICS_BUDGET_BYTES}
