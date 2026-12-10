#!/usr/bin/env python3
"""Query Microsoft Planetary Computer STAC for Landsat Collection 2 Level-2 scenes
over the South Florida pilot region (Miami-Dade, Broward, Palm Beach), summer 2024,
eo:cloud_cover < 20. Writes a trimmed JSON summary next to this script.

Stdlib only. Usage: python3 query_landsat_stac.py [--check-signing]
--check-signing additionally (1) tries an unsigned HEAD request on one asset href and
(2) requests a SAS token from the Planetary Computer token endpoint, to document whether
asset reads need signing. No imagery is downloaded.
"""
import json, sys, time, urllib.request, urllib.error, pathlib, datetime

SEARCH = "https://planetarycomputer.microsoft.com/api/stac/v1/search"
TOKEN = "https://planetarycomputer.microsoft.com/api/sas/v1/token/landsat-c2-l2"
UA = {"User-Agent": "climate-observatory-research/0.1", "Content-Type": "application/json"}
BBOX = [-80.9, 25.1, -80.0, 26.98]
DATETIME = "2024-06-01T00:00:00Z/2024-08-31T23:59:59Z"  # meteorological summer (JJA) 2024
OUT = pathlib.Path(__file__).with_name("landsat_c2l2_southflorida_summer2024.json")

def post(url, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=UA, method="POST")
    return json.load(urllib.request.urlopen(req, timeout=120))

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA["User-Agent"]})
    return json.load(urllib.request.urlopen(req, timeout=120))

def search_all():
    body = {"collections": ["landsat-c2-l2"], "bbox": BBOX, "datetime": DATETIME,
            "query": {"eo:cloud_cover": {"lt": 20}}, "limit": 100,
            "sortby": [{"field": "datetime", "direction": "asc"}]}
    items, page = [], post(SEARCH, body)
    while True:
        items += page.get("features", [])
        nxt = [l for l in page.get("links", []) if l.get("rel") == "next"]
        if not nxt:
            break
        l = nxt[0]
        page = post(l["href"], l.get("body", body)) if l.get("method", "GET") == "POST" else get(l["href"])
        time.sleep(0.2)
    return items

def trim(it):
    p = it["properties"]
    return {"id": it["id"], "datetime": p.get("datetime"), "platform": p.get("platform"),
            "eo:cloud_cover": p.get("eo:cloud_cover"), "landsat:cloud_cover_land": p.get("landsat:cloud_cover_land"),
            "landsat:wrs_path": p.get("landsat:wrs_path"), "landsat:wrs_row": p.get("landsat:wrs_row"),
            "landsat:collection_category": p.get("landsat:collection_category"),
            "view:sun_elevation": p.get("view:sun_elevation"), "bbox": it.get("bbox"),
            "assets": sorted(it["assets"].keys()),
            "lwir11_href_unsigned": it["assets"].get("lwir11", {}).get("href")}

def main():
    items = search_all()
    asset_union = sorted({k for it in items for k in it["assets"]})
    asset_meta = {}
    for it in items:
        for k, a in it["assets"].items():
            if k not in asset_meta:
                asset_meta[k] = {"title": a.get("title"), "type": a.get("type"), "roles": a.get("roles"),
                                 "eo:bands": [b.get("name") for b in a.get("eo:bands", [])] or None,
                                 "raster:bands": a.get("raster:bands")}
    by_platform = {}
    for it in items:
        by_platform[it["properties"].get("platform")] = by_platform.get(it["properties"].get("platform"), 0) + 1
    result = {"query": {"endpoint": SEARCH, "collection": "landsat-c2-l2", "bbox": BBOX, "datetime": DATETIME,
                        "filter": "eo:cloud_cover < 20"},
              "retrieved_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
              "n_items": len(items), "items_by_platform": by_platform,
              "assets_union": asset_union, "asset_metadata": asset_meta,
              "items": [trim(i) for i in items]}
    if "--check-signing" in sys.argv and items:
        href = items[0]["assets"].get("lwir11", items[0]["assets"].get("qa_pixel"))["href"]
        chk = {"asset_href": href.split("?")[0]}
        try:
            r = urllib.request.urlopen(urllib.request.Request(href, method="HEAD", headers={"User-Agent": UA["User-Agent"]}), timeout=60)
            chk["unsigned_head_status"] = r.status
        except urllib.error.HTTPError as e:
            chk["unsigned_head_status"] = e.code
        except Exception as e:
            chk["unsigned_head_status"] = "error: " + str(e)[:200]
        try:
            tok = get(TOKEN)
            chk["sas_token_endpoint"] = TOKEN
            chk["sas_token_obtained"] = bool(tok.get("token"))
            chk["sas_token_expiry"] = tok.get("msft:expiry")
            r = urllib.request.urlopen(urllib.request.Request(href + "?" + tok["token"], method="HEAD", headers={"User-Agent": UA["User-Agent"]}), timeout=60)
            chk["signed_head_status"] = r.status
            chk["signed_content_length"] = r.headers.get("Content-Length")
        except urllib.error.HTTPError as e:
            chk["signed_head_status"] = e.code
        except Exception as e:
            chk["signed_head_status"] = "error: " + str(e)[:200]
        result["signing_check"] = chk  # token itself is never written to disk
    OUT.write_text(json.dumps(result, indent=1))
    print(json.dumps({k: result[k] for k in ("n_items", "items_by_platform", "assets_union")}, indent=1))
    if "signing_check" in result:
        print(json.dumps(result["signing_check"], indent=1))

if __name__ == "__main__":
    main()
