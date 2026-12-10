#!/usr/bin/env python3
"""Summarise the SAVED Planetary Computer STAC result for Landsat C2 L2 over the pilot, summer 2024 (no network).

Input: docs/research/samples/remote-sensing/landsat_c2l2_southflorida_summer2024.json
       (query_landsat_stac.py, retrieved 2026-12-10; bbox [-80.9, 25.1, -80.0, 26.98]; JJA 2024; eo:cloud_cover < 20)
Output: scenes by date, platform, WRS-2 path/row, tier, scene and land cloud cover, local overpass time.
Caveat: eo:cloud_cover is SCENE cloud cover (a search filter), not pilot-area or tract cloud cover.
Usage: python3 -I summarise_stac_sample.py
"""
import collections
import datetime as dt
import json
import pathlib
from statistics import mean
from zoneinfo import ZoneInfo

HERE = pathlib.Path(__file__).resolve()
SAMPLE = HERE.parents[3] / "docs/research/samples/remote-sensing/landsat_c2l2_southflorida_summer2024.json"
d = json.loads(SAMPLE.read_text())
items = d["items"]
NY = ZoneInfo("America/New_York")

print(f"Query: {d['query']['collection']} bbox={d['query']['bbox']} {d['query']['datetime']} {d['query']['filter']}")
print(f"Retrieved (UTC): {d['retrieved_utc']}; n_items={d['n_items']} (file says {d['items_by_platform']})")
assert d["n_items"] == len(items)

print(f"\n{'date':10s} {'local time':>10s} {'platform':9s} {'path/row':8s} {'tier':4s} {'scene_cc':>8s} {'land_cc':>7s} {'sun_el':>6s}")
by_date = collections.defaultdict(list)
for it in sorted(items, key=lambda x: x["datetime"]):
    t = dt.datetime.fromisoformat(it["datetime"].replace("Z", "+00:00"))
    loc = t.astimezone(NY)
    by_date[loc.date()].append(it)
    pr = f"{it['landsat:wrs_path']}/{it['landsat:wrs_row']}"
    print(f"{loc.date()} {loc.strftime('%H:%M %Z'):>10s} {it['platform']:9s} {pr:8s} {it['landsat:collection_category']:4s} "
          f"{it['eo:cloud_cover']:8.2f} {it['landsat:cloud_cover_land']:7.2f} {it['view:sun_elevation']:6.1f}")

print("\nSummary")
plat = collections.Counter(i["platform"] for i in items)
print(f"  items by platform: {dict(plat)}")
print(f"  unique acquisition dates (local): {len(by_date)} -> " + ", ".join(
    f"{k.isoformat()}({len(v)})" for k, v in sorted(by_date.items())))
print(f"  WRS-2 paths: {sorted({i['landsat:wrs_path'] for i in items})}; rows: {sorted({i['landsat:wrs_row'] for i in items})}")
print(f"  collection categories: {dict(collections.Counter(i['landsat:collection_category'] for i in items))}")
cc = [i["eo:cloud_cover"] for i in items]
print(f"  scene cloud cover: min {min(cc):.2f}, mean {mean(cc):.2f}, max {max(cc):.2f}; items with 15-20%: "
      f"{sum(15 <= c < 20 for c in cc)}")
hrs = [dt.datetime.fromisoformat(i["datetime"].replace("Z", "+00:00")).astimezone(NY) for i in items]
mins = sorted(h.hour * 60 + h.minute for h in hrs)
print(f"  local overpass clock time (EDT): {mins[0]//60:02d}:{mins[0]%60:02d} to {mins[-1]//60:02d}:{mins[-1]%60:02d}")
by_month = collections.Counter(h.strftime("%Y-%m") for h in hrs)
print(f"  items by month: {dict(sorted(by_month.items()))}")
print(f"  assets per item: {len(d['assets_union'])}; lwir11 raster meta: {d['asset_metadata']['lwir11']['raster:bands'][0]}")
sc = d.get("signing_check", {})
print(f"  signing check: token obtained={sc.get('sas_token_obtained')}; blob reads untested "
      f"(proxy blocked *.blob.core.windows.net); token value was never saved")
print("\nLabels for any layer built from these scenes: Land surface temperature; Satellite retrieval (Landsat 8/9 C2 L2);")
print("clear-sky scenes only, JJA 2024, late-morning overpass (times above); uncertainty from ST_QA per pixel;")
print("RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7) [malakar2018-landsat-lst]; 0.6-0.7 K only over")
print("water; urban and humid error not quantified.")
