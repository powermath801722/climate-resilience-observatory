# Heat-stress scientist: step 10 answers (alert wording, zone matching, freshness; exposure-metric fields)

Author: Leila (heat-stress-scientist). Date: 2026-12-10. Status: **ready for review, not published.**
Reviewers: Tomas (urban-climatologist), Theo (statistician), Ingrid (methodology-auditor). Also routed: Wren (strings), Nico/netlify-engineer (cache and credits), Quinn (comprehension probe), Ruth (item 2).

## 0. What I could and could not read

- **Read this session:** `docs/research/audits/red-team.md` item 1; `docs/product/page-specs.md` 1.2.1, P02; `docs/research/report-template-and-flow.md` §3 health matrix, §6 health rows; `docs/research/api-inventory.md` §3; the NWS sample files (`nws-points.json`, `nws-alerts-pilot-zones.json`, `nws-alerts-fl.json`); my knowledge folder (docs/04, limitations, open questions).
- **Not readable this session:** `weather.gov`, `www.cdc.gov` and `weather-gov.github.io` failed to resolve (outside the session's allowed domains). Everything below that I attribute to an NWS or CDC page comes from **web-search result summaries, not from a page I read**. Each is marked "(search summary)" and must be re-read on the official page by an agent with access before release. No new sources were added to the bibliography; the evidence librarian should add the three pages listed in section 5.
- **Not run:** I have no shell and no live API access. No alert, zone or header behaviour below was tested by me.

## 1. Item 1: alert wording, zone matching, freshness

### 1.1 Principles (why the strings look like this)

1. "No alert" is a statement about a **product**, not about heat. An alert is triggered by a forecast zone-wide criterion; in Miami-Dade and Broward the experimental advisory criterion is a heat index of 105 F or higher for at least 2 hours, warning 110 F for at least 2 hours, and Palm Beach kept 108/113 F [nws-mfl2024-heat-criteria]. Whether those criteria became official after 2024 is **unverified** (docs/04). So a day can be hazardous below the trigger, on the street rather than the zone average, indoors without air conditioning, or at night. Both the sensor and the alert-frequency literature already in the library support the direction: alerts in southern Florida were issued less often than climatology suggests [hondula2022-nws-heat-alerts], and Miami-Dade sensor sites often exceeded advisory thresholds with few advisories issued [clement2023-miami-hyperlocal]. (I cite these from the project dossiers; I did not re-read the papers.) This reasoning goes on the Help and "What this page cannot tell you" blocks, not into the strip.
2. The strip never says "safe", "normal", "OK" or "clear", and never shows a threshold number (criteria are experimental and zone-specific).
3. The two-line rule from red-team item 1: the "none" string always carries its second line and a link. The "cannot check" strings always point to weather.gov.
4. Text from NWS (event name, `headline`, `instruction`) is displayed **verbatim and attributed**, not paraphrased by us. Our own action lines appear only as a fallback when `instruction` is empty.
5. Nothing here asserts that heed to an alert reduces deaths. The strip says an alert is official and to follow its instructions; it makes no effectiveness claim (red-team item 2 belongs to the policy-programme-researcher).

### 1.2 Exact strings (proposed replacement for the 1.2.1 table; test ids are mine)

`<zone>` = zone name with id, for example "Miami-Dade Metropolitan (FLZ074)". `<time>` always carries the time zone ("2:05 PM EDT"). Times shown in `America/New_York`.

| Id | Situation | Line 1 (bold) | Line 2 (fixed text) | Link |
|---|---|---|---|---|
| A1 | Active alert (one or more heat products) | "`<Event name>` for `<zone>`, until `<ends>`. Official National Weather Service alert, issued by `<senderName>`." | NWS `instruction` text verbatim. If empty, use the fallback by event type, A1-w / A1-a / A1-x below. | "Read the full NWS alert" (the official product); "NWS heat safety" |
| A1-w | Fallback, Extreme or Excessive Heat **Warning** | | "Extremely dangerous heat is expected or occurring. Avoid outdoor activity, especially in the heat of the day. (NWS heat safety guidance, search summary.)" | |
| A1-a | Fallback, Heat **Advisory** | | "Dangerous heat is expected. Consider postponing or rescheduling outdoor activity, especially in the heat of the day. (NWS, search summary.)" | |
| A1-x | Fallback, **Watch** | | "Dangerous heat is possible. This is the time to prepare. (NWS, search summary.)" | |
| A1-o | Event name contains "heat" but is not one we know | "`<Event name>` for `<zone>`, until `<ends>`. Official NWS alert." | NWS `instruction` if present, else "Open the official alert for what to do." | |
| N1 | Checked, none | "No active NWS heat alert for `<zone>` as of `<time>`." | **"No alert does not mean safe. Heat can harm people before an alert is issued, and an alert covers a whole forecast zone, not your street or home. Limit hard activity in the heat of the day, drink water, rest in shade or air conditioning, and check on people who may be at risk. If someone seems seriously ill from heat, call 911."** | "NWS heat safety guidance" |
| C1 | Cannot check, online (feed failed) | "Can't check alerts now. The alert service did not respond. Last checked `<time>`; may be out of date." | "This is not a sign of no alert. Check weather.gov for current heat alerts." | weather.gov (static link) |
| C2 | Cannot check, offline | "Can't check alerts now. You are offline. Last checked `<time>`; may be out of date." | "This is not a sign of no alert. Check weather.gov for current heat alerts when you are online." | weather.gov (static link) |
| C3 | Never checked on this device | "Can't check alerts now." | "Check weather.gov for current heat alerts." | weather.gov (static link) |
| T1 | Stale (see 1.4), last result was none | "Alert status is from `<time>`, more than `<N>` minutes ago. It may be out of date." | "Check again. Until then, treat it as unknown. No alert does not mean safe." | "Check again" (button) |
| T2 | Stale, last result was an active alert | "Alert shown was current at `<time>`. It may have changed or ended." | "Check again. The `<Event name>` text above is the last NWS text we received." | "Check again" |
| T3 | Displayed alert passed its end time | "The `<Event name>` shown ended or expired at `<ends>`. Check again for a new or extended alert." | Never auto-convert to N1. | "Check again" |
| S0 | Static precached shell (functions or account down) | "Official heat alerts: check weather.gov." | "We cannot show alerts right now. Not seeing an alert here does not mean it is safe." | weather.gov |

Notes on these strings:
- **N1 line 2** is the red-team fix. The "call 911" clause is deliberately generic. I did not copy a symptom list, because I could not read the CDC or NWS heat-illness pages this session. Someone with access should either approve the generic clause or paste the official symptom list verbatim, with the page cited, before 12A. The heat-emergency line in P02 block 4 can reuse the final sentence of N1 plus the CDC link.
- **N1 line 2 is longer than the existing one-line style.** Wren decides layout and reading level; I would not cut the first sentence, and I would not move the "not your street or home" clause out of the strip.
- **`until <ends>`**: use the alert's `ends` field when present. If `ends` is null, show "message expires `<expires>`; may be extended" instead of "until". The meaning of `ends` versus `expires` is **unverified for heat products**: my samples (`nws-alerts-fl.json`) show `expires` and no `ends` for flood warnings, and the only NWS statement I have on `expires` is a training-deck summary that the forecaster updates or cancels by `expires` unless the event end has been reached (search summary, not read). Contract test needed on a real heat alert.
- **Event filter.** Match any `event` containing "heat" (case-insensitive) and display the event name as NWS gives it. This covers "Heat Advisory", "Excessive Heat Watch/Warning" and the 2025 "Extreme Heat Watch/Warning" rename. The rename is recorded in `dataset-inventory.md` and the heat-stress-metrics skill; I could not confirm it on an NWS page this session. An event with "heat" in its name that is not in our known list shows as A1-o and is logged, so a future rename cannot silently produce N1.
- **Cannot-check strings must not reveal an old "none".** After C1 and C2, show only the time of the last check. Do not show "none" from the last check. If the last successful check showed an active alert whose end time is still in the future, T2 applies instead (an alert should not disappear because the network failed). That last-result state should live **in memory for the page session only**, not in the service-worker cache, consistent with "alerts are never cached as current" (decision for Wren and netlify-engineer).
- **"as of `<time>`" must be the time the proxy fetched from NWS**, returned in the response (for example a `fetched_at` field), not the time the browser asked and not the feed's `updated` value. If the proxy keeps the 60 s response cache that `api-inventory.md` recommends, a browser-side clock would make the string wrong by up to that cache lifetime. The age compared with N (1.4) uses the same field.

### 1.3 How the forecast zone is matched to a tract or a typed place

**What is verified (project samples, 2026-12-10):**
- `GET /points/25.7617,-80.1918` returned `forecastZone` FLZ173, `county` FLC086, grid MFL 110,50 (`nws-points.json`). One point only.
- `GET /alerts/active?zone=<ten FLZ ids + FLC086,FLC011,FLC099>` returned HTTP 200 with zero features (`nws-alerts-pilot-zones.json`). An empty result is valid.
- The ten pilot forecast zones are Palm Beach FLZ067, FLZ068, FLZ168; Broward FLZ071, FLZ072, FLZ172; Miami-Dade FLZ073, FLZ074, FLZ173, FLZ174 (`dataset-inventory.md`).
- Alert `geocode.UGC` lists the zones or counties an alert covers (`nws-alerts-fl.json`: FLC ids in those flood examples). `geometry` is often null for zone-based alerts (`api-inventory.md`).

**Not verified:** that every heat alert in the pilot counties is keyed to FLZ rather than FLC ids; the `/alerts/active?point=` parameter; how often NWS changes zone boundaries; `/points` results for any point other than the one above.

**Proposed rule (one rule, three entry routes):** *a place is first turned into a geometry; the alert strip then shows alerts for every pilot forecast zone that geometry intersects.*

1. **Tract selected on the map or by search.** Precompute once, offline: tract polygon, intersected with the NWS public forecast-zone polygons for the ten pilot zones. Store the set of zone ids per tract, with the polygon retrieval date and zone-file source. A tract inside one zone gets one zone; a straddling tract gets all intersecting zones, listed by name in the strip ("Showing alerts for Miami-Dade Metropolitan (FLZ074) and Coastal (FLZ173)"). I choose "any overlap" because a missed heat alert costs more than an extra neighbouring alert. The geospatial-viz-engineer must report how many tracts straddle, and must clip boundary slivers caused by shoreline and generalisation differences, not by real overlap; the sliver tolerance is theirs to set and Tomas to review.
2. **Typed address or place.** Geocode to a point, then point-in-polygon against the same stored zone polygons. Do not call `/points` on every search; use it as a live cross-check in tests and as a fallback if the stored polygons are missing. A 404 from `/points` means outside NWS coverage.
3. **Typed county, ZIP code or city (an area, not a point).** Use the area geometry and the same any-overlap rule. A county name resolves to all of that county's pilot zones (three for Broward, three for Palm Beach, four for Miami-Dade).
4. **Nothing chosen yet (Climate > Now default).** Query all ten pilot zones and name any zone with an alert. The N1 line then reads "No active NWS heat alert for the Miami-Dade, Broward or Palm Beach forecast zones as of `<time>`."
5. **Outside the three counties.** No alert query. Show: "This app shows heat alerts only for Miami-Dade, Broward and Palm Beach counties. For other places, check weather.gov."

**Query form.** Per user, query `zone=<intersecting FLZ ids + the county FLC id>`. Passing the county id is a safety net for products issued by county. Then **filter returned alerts by `geocode.UGC` intersection with the user's zone set** before display, so an alert for a neighbouring zone that came back in a multi-zone query is not shown as the user's. This is a defence against the shared 13-id query in the sample.

**Every on-screen mention names the zone**, never "your neighbourhood". Companion line in P02 block 5: "An alert covers a whole forecast zone. It does not describe your street's temperature or your personal risk."

**Contract tests (to be written by qa-accessibility-engineer; I could not run any):**
1. For one tract centroid per pilot zone, the stored-polygon zone equals `/points` `forecastZone` (verified so far for the single point 25.7617,-80.1918 only).
2. A test heat alert fixture with event "Extreme Heat Warning", one with "Excessive Heat Warning", one with "Heat Advisory", one with an unknown "...Heat..." name; each renders A1 or A1-o, never N1.
3. A fixture alert for zone X with a user in zone Y renders N1 for Y.
4. A fixture with `ends` null renders the "message expires" form.
5. A response older than N renders T1 or T2, never N1.
6. A feed failure after a previous N1 renders C1 with no "none" text.

### 1.4 Freshness interval for alerts: what is verified, what is not, and the value

**Verified in project records:**
- The alerts feed carries an `updated` timestamp (`nws-alerts-pilot-zones.json`: `"updated": "2026-12-10T02:43:36+00:00"`). I do not know the relationship between that field and the time an individual alert becomes visible.
- `api-inventory.md` §3 records "Alerts: 60 s. Use `If-Modified-Since` and `Expires`" as the caching guidance. I cannot tell from the file whether that came from reading live response headers; no header values are recorded. Treat it as a **recommendation, not a measured cadence**.
- The NWS API page says alerts history is 7 days (`api-inventory.md`).

**From web-search summaries only (not read by me):**
- NWS API: content "expires based upon the information life cycle" (no number).
- A third-party NWS API reference recommends caching active alerts for 5 to 10 minutes. This is secondary.
- An NWS CAP training deck: forecasters are expected to update or cancel an alert by its `expires` time.

**Not verified at all:**
- How soon after a Miami forecast-office issuance a heat alert appears in `/alerts/active` (issue-to-API latency).
- How often NWS Miami issues, upgrades or cancels heat products during a day, and at what clock times. I therefore cannot derive N from NWS cadence, and I will not pretend to.
- Whether the 2025 product names or the 105/110 F criteria are still in force.

**What the staleness question is.** The page does not poll (A11Y-37). It can sit open on a phone for hours. The harm is a user reading "none" that was true when fetched and false now. The harm is asymmetric: a stale "none" can hide a new alert; a stale active alert errs toward caution.

**Proposed values:**
- **N = 15 minutes for alerts.** Rationale: (a) well above the 60 s feed-cache guidance, so the stale state does not flicker; (b) short enough that a displayed "none" cannot outlive a typical outdoor work or exercise session without a prompt to re-check; (c) the cost of the stale state is one user-initiated request, not polling, so it does not add background credit use. This is a **judgement about harm, not a number derived from NWS cadence**. A range of 10 to 30 minutes is defensible; I would not exceed 30.
- **Same N for N1 and for A1** (a stale active alert gets T2), but a displayed alert whose `ends` or `expires` has passed goes to T3 immediately, regardless of age.
- **Age is measured against the proxy's `fetched_at`**, not the browser clock, and not the NWS `updated` field.
- **Past N the strip never shows N1.** It shows T1 or T2.
- **Current conditions (not asked, so not decided):** the same row in page-specs needs a value; the only cadence recorded is the forecast cache guidance of 15 to 60 minutes (`api-inventory.md`). I would start at 60 minutes for forecast text and leave station observations to the climatologist, since I have no verified observation cadence.

**What would change my mind:** a measured issue-to-API latency from a pipeline that logs alerts (the pipeline already must, because history is only 7 days); a measured count of alert issuances and upgrades per heat day from that log; Nico's measured request counts under a 15-minute stale prompt; Quinn's comprehension results on T1 and T2.

**Decisions for others:** netlify-engineer decides cache and credits (a shared 60 s edge cache is compatible with N = 15 only if `fetched_at` is the time of the upstream fetch). Wren owns layout of the two-line strip and the T-states. The owner approves N.

## 2. Item 2: exposure-metric fields, health module (§3 matrix and §6)

**Verdict: confirm the principle ("never LST"), amend the field design.** The current matrix rule reads "Exposure is station, reanalysis, heat index or WBGT; never LST." It mixes two different kinds of thing (a metric and a data type) in one list and leaves out common exposures, so a row can be filled in and still be ambiguous.

### 2.1 What I confirm

- **Never LST as the exposure in a health claim.** Confirmed. Surface temperature may appear as a labelled context layer ("surface temperature, satellite") but never as the exposure column of a health row, and a health outcome next to an LST source is flagged (consistent with S7 and the line at report-template 184).
- **No RR or AF without an interval** and the pooled multi-country AF never shown as a Miami-Dade figure: these are outside my lane (Ruth, Theo); I have no objection.

### 2.2 Amendments

**A. Replace the single "Exposure metric, data type and spatial support" matrix cell with four named sub-fields** (same column, four lines, each mandatory, "not recorded" allowed):

1. **Metric name and algorithm, as the study defined it.** Controlled names below.
2. **Data type.** One of: station observation (station id and distance to the place); reanalysis grid cell (product, resolution); gridded interpolation of observations; operational forecast or analysis grid; sensor network; model simulation; official product (alert, HeatRisk); other (name it). Station and reanalysis are **data types**, not metrics.
3. **Spatial support and assignment to the outcome unit.** Point, cell size, zone, county (population-weighted or not), and how exposure was assigned to the people or area in the outcome data.
4. **Time basis.** Hourly or daily; the daily statistic (max, mean, min, night-time); local day or UTC; lag unit.

**B. Controlled metric names** (use these on screen and in tables; record the study's own term separately if different):

| Name to use | Use only when | Must also record |
|---|---|---|
| Air temperature (2 m), daily max, mean or min | Temperature only | Statistic; sensor or product |
| Heat index (NWS algorithm) | The NWS Rothfusz regression with its adjustments [nws-heat-index-equation], shade, reference walking adult | Algorithm version; the reading of the branch rule used (docs/01 notes two readings); inputs (temperature, relative humidity or dew point); whether the extended heat index was used instead [lu2022-extended-heat-index] |
| Apparent temperature | Any other "feels like" formula (Steadman-family [steadman1979-sultriness], the Open-Meteo `apparent_temperature` field, a study's own) | The formula as stated; if not stated, "formula not stated". **Never labelled "heat index"**, and never converted between formulas. Open-Meteo's formula is unconfirmed (open question 7) |
| WBGT | A named estimation method | Method (measured globe, physical model, approximation), sun or shade, wind and radiation source or assumption [brimicombe2023-wbgt-global] |
| UTCI | UTCI reference [brode2012-utci] | Product (for example gridded UTCI at 0.25 degrees: grid-cell, not street) |
| Wet-bulb temperature | A thermodynamic quantity | Never presented as an exposure index of risk or as a survival line |
| Hot night | An explicit definition | The definition (absolute Tmin threshold, percentile, hourly night excess), since a daily Tmin count counts days |
| NWS alert day | Alerts used as exposure | Zone id, event names, and **date**: criteria differed by zone and year (Miami-Dade 105/110 F from 2023, Broward from 1 July 2024, Palm Beach 108/113 F) [nws-mfl2024-heat-criteria]; the 2025 product rename; post-2024 status unverified |
| HeatRisk category (0 to 4) | HeatRisk used as exposure | "Experimental; NWS/CDC rating relative to local climatology and date"; not an absolute temperature or a heat index |
| Land surface temperature | **Never an exposure for a health outcome** | Context layer only, labelled "surface temperature, satellite" |

An unqualified "temperature" or "feels like" in an exposure cell is a defect.

**C. Station versus reanalysis: rules.**
- Never merged, averaged or used interchangeably in one row. ERA5 is not station data: in 1-7 July 2024 ERA5 daily maxima ran about 2 C below Miami airport (project sample, `dataset-inventory.md`; glossary).
- An RR "per 1 C" or an MMT "at the 80th percentile" is **only valid in the data type and statistic it was estimated in**. Do not carry an RR from station Tmax to a reanalysis Tmean exposure, and do not compare a study's exposure percentile to a heat-index percentile. Record this under "Indirectness" and §8 "Transfer".
- A threshold in an NWS alert (heat index) is not an ERA5 threshold; do not compare counts across data types.
- Reanalysis-derived WBGT has a night-time warm bias in the Southeast [thompson2026-wbgt-southeast].
- Station values are point values: airport stations (MIA, FLL, PBI) do not represent neighbourhoods. A tract's exposure is an **area exposure assigned by a stated rule**, not personal exposure; people are exposed indoors, at work and away from home.

**D. §6 health results rows.** Add one column, "**Exposure (name, algorithm, data type, support, statistic)**", right after "Metric". Today the "Metric" and "Data type" cells in the health rows carry the outcome and the analysis ("Estimated from observed daily deaths and temperature (DLNM)"), so a reader cannot tell what "per 1 degree" refers to. For C4 and C5 (ILLUSTRATIVE) the new cell reads "Ambient temperature; data type, statistic and support not recorded", which is accurate to the source record. For any MMT row, also state the MMT unit and the **series it is a percentile of**.

**E. §3 Analysis and S2 scope (health).** Add to the sensitivity panel "exposure metric (air temperature versus heat index, algorithm named) and exposure data type (station versus reanalysis)". Evidence that humidity-inclusive indices predict mortality better is absent in large pooled studies [armstrong2019-humidity-mortality] [lo2023-optimal-heat-metric], and the field disagrees [baldwin2023-humidity-debate], so the Observatory's own health analysis should pre-specify the primary metric and show the alternative as a pre-registered sensitivity, not choose after seeing results. This row is Theo's to accept; the metric content is mine.

**F. S1 prompt (lines 61 and 347).** The metric list (air temperature, LST, heat index, WBGT, health outcome, cost) lacks "apparent temperature (formula named)", "hot nights (definition named)", "NWS alert days" and "HeatRisk". Add them, with "other (name the formula)". The prompt must make the user choose between "heat index (NWS)" and "apparent temperature".

**G. "Exposure" label on LST layers.** Red-team notes that product documents use "Exposure" for LST layer groups (IA `/explore/groups`, P05, P12), pending decision D11. In my lane (metric naming), I support not using "Exposure" for LST at all; a layer group named "Surface temperature (satellite)" avoids the exposure-versus-vulnerability-versus-risk blur. The decision is the owner's (D11).

### 2.3 Limits of this answer
- I did not review the health literature for how pilot-region studies defined exposure (no pilot-county DLNM study was retrieved, per the template's own §8 note).
- The data-type list is closed apart from "other (name it)" because I did not survey which gridded interpolated products health studies in the US use; I would not add product names without the evidence librarian's search.

## 3. Item 3: page-specs W-6, 1.2.1 `<N> minutes`

**Proposed: N = 15 minutes for NWS alerts**, applying to the none state and the active-alert state, with the expiry rule T3 (an alert past its `ends`/`expires` is never auto-converted to "none"). Age is measured from the proxy's upstream fetch time. Full reasoning, what is verified and what is not, and the conditions that would change it are in 1.4. Suggested edit to page-specs 1.2.1 line 43: replace `<N> minutes` for NWS alerts with `15 minutes`, and keep the current-conditions value open (suggested starting value 60 minutes for forecast text, unverified for observations). I may not edit `docs/product/page-specs.md`; the owner or the page-spec author applies it.

## 4. Claim-rules check (self)

- No number appears without its source or an "unverified" tag. The 105/110 and 108/113 F values are historical experimental criteria with dates [nws-mfl2024-heat-criteria]; current status is unverified and is not shown on screen.
- The strings contain no effect claim, no survival threshold, no individual-risk statement, and no statement that heat or alerts reduce illness.
- LST is not used as exposure. Apparent temperature is not called heat index.
- "Heat can harm people before an alert is issued" is supported in direction by [hondula2022-nws-heat-alerts] and [clement2023-miami-hyperlocal] as recorded in the dossiers; I did not re-read those papers, and it is a safety statement, not an effect-size claim. Ruth or Ingrid should confirm the wording is no stronger than those sources.

## 5. Sources to add (evidence librarian; none read in full by me this session)

- NWS heat safety page: https://www.weather.gov/safety/heat (named in search summary as the main NWS heat safety page).
- NWS heat watch, warning, advisory page: https://www.weather.gov/safety/heat-ww (source of the A1-w, A1-a, A1-x fallback text, search summary only).
- CDC extreme heat guidance (companion NWS names): symptom list and when to call 911, for N1 and the P02 heat-emergency line.
- NWS api.weather.gov alerts documentation (https://www.weather.gov/documentation/services-web-alerts) and the alerts JSON field definitions for `ends`, `expires`, `instruction`.
- NWS CAP user training deck (https://www.weather.gov/media/wrn/calendar/2023NWS-CAP-User-Training.pdf) for the `expires` behaviour.

## 6. Decisions and routing

| Decision | Who |
|---|---|
| Approve N = 15 minutes (item 3) | Owner |
| Layout of the two-line strip, reading level, T-states | Wren; Sable for visuals |
| `fetched_at` in the proxy response; in-memory last-result state; edge cache vs credits | netlify-engineer (Nico) |
| Tract-to-zone precompute, sliver tolerance, straddling-tract count | geospatial-viz-engineer; Tomas reviews |
| Contract tests 1 to 6 (1.3); comprehension probe on N1, T1, T2 | qa-accessibility-engineer (Quinn) |
| Re-read NWS and CDC heat-safety pages; add sources; approve or replace the generic 911 clause | evidence-librarian with an agent that has weather.gov and cdc.gov access; Ruth for the clinical clause |
| Matrix, §6 and S1 field amendments (2.2 A to F) | Owner or the report-template author applies; Theo accepts the sensitivity-panel row (E); Ruth is the named health reviewer |
| "Exposure" label on LST layers (G) | Owner (D11) |
| Verify the 2025 rename, the post-2024 Miami criteria, `ends` semantics, and issue-to-API latency | An agent with web access to weather.gov; then update `knowledge/heat-stress-scientist/docs/04` |
