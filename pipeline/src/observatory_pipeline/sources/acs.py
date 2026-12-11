"""ACS 5-year tract estimates with MOE (census-survey-data skill). Vintage and period are always attached.

All values arrive as strings. Annotation sentinels become null with a flag; MOE is never dropped; CV rules are the
project convention (suppress > 40%, warn 30-40%). ACS MOEs are 90% margins, so SE = MOE / 1.645.
"""
import json, math
from ..util import to_float
from ..thresholds import THRESHOLDS as T

SENTINELS = {-666666666, -999999999, -888888888, -555555555, -333333333, -222222222}
Z90 = T["acs_moe_z"]
# Direct estimates; pairs E/M are requested together (<=50 variables per query).
VARIABLES = {"B01003_001": "total_population", "B19013_001": "median_household_income_usd",
             "B17001_001": "poverty_universe", "B17001_002": "poverty_below",
             "B25003_001": "tenure_total", "B25003_003": "tenure_renter", "B01001_001": "sex_by_age_total"}
AGE65 = [f"B01001_{i:03d}" for i in (20, 21, 22, 23, 24, 25, 44, 45, 46, 47, 48, 49)]


def all_vars():
    return list(VARIABLES) + AGE65


def acs_url(vintage, variables=None, counties=("086", "011", "099")):
    vs = variables or all_vars()
    get = ",".join(["NAME"] + [f"{v}{s}" for v in vs for s in ("E", "M")])
    return (f"https://api.census.gov/data/{vintage}/acs/acs5?get={get}&for=tract:*"
            f"&in=state:12%20county:{','.join(counties)}")


def parse_acs(raw: bytes):
    """-> list of dict(geoid, var -> (est, moe, flags)). Raises on a non-JSON body (e.g. the 302 HTML page)."""
    try:
        table = json.loads(raw)
    except ValueError as e:
        raise ValueError("ACS response is not JSON (keyless 302 page or error text?)") from e
    hdr, body = table[0], table[1:]
    ix = {h: i for i, h in enumerate(hdr)}
    out = []
    for r in body:
        geoid = r[ix["state"]] + r[ix["county"]] + r[ix["tract"]]
        rec = {"geoid": geoid, "name": r[ix["NAME"]], "vars": {}}
        for h in hdr:
            if h.endswith("E") and h[:-1] + "M" in ix and h != "NAME":
                v = h[:-1]
                est, moe = to_float(r[ix[h]]), to_float(r[ix[v + "M"]])
                fl = []
                if est is not None and int(est) in SENTINELS:
                    est, fl = None, ["annotation_sentinel_estimate"]
                if moe is not None and int(moe) in SENTINELS:
                    moe = None
                    fl.append("annotation_sentinel_moe")
                if est is None and not fl:
                    fl = ["missing_upstream"]
                rec["vars"][v] = (est, moe, fl)
        out.append(rec)
    return out


def cv(est, moe):
    if est in (None, 0) or moe is None:
        return None
    return (moe / Z90) / abs(est)


def sum_moe(moes):
    """Census approximation for sums: sqrt(sum of squared MOEs). None if any MOE is missing."""
    return None if any(m is None for m in moes) else math.sqrt(sum(m * m for m in moes))


def ratio_moe(num, num_moe, den, den_moe, proportion=True):
    """Census approximation for a proportion (num is a subset of den) or a ratio. None if undefined."""
    if None in (num, num_moe, den, den_moe) or den == 0:
        return None
    p = num / den
    inner = num_moe ** 2 - (p * p * den_moe ** 2 if proportion else -(p * p * den_moe ** 2))
    if proportion and inner < 0:  # Census guidance: fall back to the ratio formula
        inner = num_moe ** 2 + p * p * den_moe ** 2
    return math.sqrt(inner) / den


def tract_rows(records, vintage_label="ACS 2020-2024 5-year"):
    """Long-format rows: direct estimates plus derived percentages with propagated MOE; CV flags applied."""
    rows = []

    def emit(geoid, metric, est, moe, fl):
        fl = list(fl)
        c = cv(est, moe)
        value = est
        if c is not None and c > T["acs_cv_suppress_above"]:
            value, fl = None, fl + ["suppressed_cv_gt_40"]
        elif c is not None and c > T["acs_cv_warn_above"]:
            fl.append("warn_cv_30_40")
        elif value is not None and c is None:
            # CV undefined: zero estimate, or MOE missing/sentinel. Never reported as a normal estimate.
            fl.append("cv_undefined_zero_estimate" if value == 0 and moe is not None else "moe_unavailable")
        rows.append({"geoid": geoid, "metric": metric, "value": value, "moe": moe, "flags": fl,
                     **({"cv": round(c, 4)} if c is not None else {})})

    for rec in records:
        g, v = rec["geoid"], rec["vars"]
        for var, name in VARIABLES.items():
            if var in v:
                emit(g, name, *v[var])
        for name, num, den in (("pct_below_poverty", "B17001_002", "B17001_001"),
                               ("pct_renter_occupied", "B25003_003", "B25003_001")):
            if num in v and den in v and None not in (v[num][0], v[den][0]) and v[den][0] > 0:
                est = 100.0 * v[num][0] / v[den][0]
                m = ratio_moe(v[num][0], v[num][1], v[den][0], v[den][1])
                emit(g, name, est, None if m is None else 100.0 * m, [])
            else:
                zero = num in v and den in v and v[den][0] == 0
                rows.append({"geoid": g, "metric": name, "value": None, "moe": None, "flags": ["zero_denominator" if zero else "missing_upstream"]})
        if all(a in v for a in AGE65) and "B01001_001" in v:
            ests = [v[a][0] for a in AGE65]
            if None not in ests and v["B01001_001"][0]:
                tot = v["B01001_001"]
                n65, m65 = sum(ests), sum_moe([v[a][1] for a in AGE65])
                est = 100.0 * n65 / tot[0]
                m = ratio_moe(n65, m65, tot[0], tot[1])
                emit(g, "pct_age_65_plus", est, None if m is None else 100.0 * m, [])
            else:
                rows.append({"geoid": g, "metric": "pct_age_65_plus", "value": None, "moe": None, "flags": ["missing_upstream"]})
    return rows
