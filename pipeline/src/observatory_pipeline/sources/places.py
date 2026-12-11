"""CDC PLACES tract estimates (Socrata cwsq-ngmh, 2025 release). Modelled small-area estimates, with 95% CI.

Numbers arrive as strings. Crude and age-adjusted prevalence are kept as separate metrics (never mixed). Missing
data_value stays null and flagged. Associations with ACS/SVI are partly circular (shared inputs); not handled here.
"""
import json, urllib.parse
from ..util import to_float

DATASET = "cwsq-ngmh"
BASE = "https://data.cdc.gov/resource/cwsq-ngmh.json"
MEASURES = ["CASTHMA", "COPD", "CHD", "DIABETES", "MHLTH", "KIDNEY"]  # config default; heat-sensitive conditions
TYPE_SUFFIX = {"Crude prevalence": "crude", "Age-adjusted prevalence": "ageadj"}


def places_urls(measures=MEASURES, counties=("12086", "12011", "12099"), page=50000, offset=0):
    where = (f"countyfips in({','.join(repr(c) for c in counties)}) and measureid in("
             f"{','.join(repr(m) for m in measures)})")
    q = {"$where": where, "$order": "locationid,measureid,datavaluetypeid", "$limit": str(page), "$offset": str(offset)}
    return BASE + "?" + urllib.parse.urlencode(q, quote_via=urllib.parse.quote)


def parse_places(raw: bytes):
    rows = json.loads(raw)
    if isinstance(rows, dict) and rows.get("error"):
        raise ValueError(f"PLACES error body: {rows.get('message')}")
    out = []
    for r in rows:
        suffix = TYPE_SUFFIX.get(r.get("data_value_type"))
        if suffix is None:
            continue  # unknown value type: not silently remapped
        v = to_float(r.get("data_value"))
        lo, hi = to_float(r.get("low_confidence_limit")), to_float(r.get("high_confidence_limit"))
        fl = ["model_based"] + ([] if v is not None else ["missing_upstream"])
        if v is not None and (lo is None or hi is None):
            fl.append("ci_missing")
        elif v is not None and not (lo <= v <= hi):
            fl.append("ci_inconsistent")
        out.append({"geoid": r["locationname"], "metric": f"{r['measureid'].lower()}_{suffix}_pct", "value": v,
                    "ci_low": lo, "ci_high": hi, "flags": fl,
                    "data_year": r.get("year"), "population": to_float(r.get("totalpopulation"))})
    return out
