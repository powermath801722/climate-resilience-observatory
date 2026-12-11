"""FEMA National Risk Index, heat wave (HWAV) fields: CONTEXT ONLY, not a heat-health measure.

Expected-annual-loss fields depend on exposed dollar value and county event records, so they rank wealthy areas higher.
Field names (TRACTFIPS, HWAV_RISKS, HWAV_RISKR, HWAV_EALT, HWAV_AFREQ) follow the NRI v1.20 data dictionary as recalled and
were NOT verified in the design session; the parser fails loudly when a column is missing.
"""
import csv, io
from ..util import to_float

NUM = {"HWAV_RISKS": "nri_hwav_risk_score", "HWAV_EALT": "nri_hwav_eal_total_usd", "HWAV_AFREQ": "nri_hwav_annualized_freq"}


def parse_nri(raw: bytes, counties=("12086", "12011", "12099")):
    rd = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
    miss = [c for c in ["TRACTFIPS", "HWAV_RISKR", *NUM] if c not in (rd.fieldnames or [])]
    if miss:
        raise ValueError(f"NRI file lacks expected columns {miss}")
    rows = []
    for r in rd:
        g = r["TRACTFIPS"].strip()
        if g[:5] not in counties:
            continue
        for col, name in NUM.items():
            v = to_float(r[col])
            rows.append({"geoid": g, "metric": name, "value": v, "flags": ["context_only"] + ([] if v is not None else ["missing_upstream"])})
        rating = r["HWAV_RISKR"].strip()
        rows.append({"geoid": g, "metric": "nri_hwav_risk_rating", "value": None, "value_text": rating or None,
                     "flags": ["context_only"] + ([] if rating else ["missing_upstream"])})
    return rows
