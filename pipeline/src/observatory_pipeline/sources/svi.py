"""CDC/ATSDR SVI (bulk CSV). Percentile ranks are never averaged across ranking scopes or years (census-survey-data 8).

Column names follow the SVI 2022 documentation (FIPS, RPL_THEMES, RPL_THEME1-4); they were not verifiable in the design
session (svi2.cdc.gov not reachable), so the parser fails loudly on a missing column. -999 is a sentinel -> null.
"""
import csv, io
from ..util import GEOID_RE, to_float

COLUMNS = {"RPL_THEMES": "svi_overall_pctile", "RPL_THEME1": "svi_socioeconomic_pctile",
           "RPL_THEME2": "svi_household_char_pctile", "RPL_THEME3": "svi_racial_ethnic_minority_pctile",
           "RPL_THEME4": "svi_housing_transport_pctile"}


def parse_svi(raw: bytes, counties=("12086", "12011", "12099")):
    rd = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
    miss = [c for c in ["FIPS", *COLUMNS] if c not in (rd.fieldnames or [])]
    if miss:
        raise ValueError(f"SVI file lacks expected columns {miss}; layout changed or wrong file")
    rows = []
    for r in rd:
        g = r["FIPS"].strip().zfill(11)
        if not GEOID_RE.match(g) or g[:5] not in counties:
            continue
        for col, name in COLUMNS.items():
            v = to_float(r[col])
            fl = []
            if v is not None and v <= -999:
                v, fl = None, ["sentinel_-999"]
            rows.append({"geoid": g, "metric": name, "value": v, "flags": fl + ([] if v is not None or fl else ["missing_upstream"])})
    return rows
