# Page specs: Climate Resilience and Urban Heat Intelligence Observatory

Author: Wren (ux-designer-apple-hig). Date: 2026-12-10. Step 10, Round C, revised once (see section 6). Status: **design proposal; untested; no app exists.**
Companion: `docs/product/information-architecture.md` (site map, navigation, roles, journeys J1 to J4).
Not decided here: visual styling (Sable), scientific wording (owning scientists; methodology-auditor reviews every on-screen
claim). Text in quotes marked **[WORDING]** is a placeholder. Numbers appear only as `<value>`; I computed nothing.
Citations are `[source-id]` from `docs/research/bibliography.json`; ids used here were checked to exist.

## 1. Shared building blocks (referenced by every page)

### 1.1 Components

| Id | Component | Rule |
|---|---|---|
| C1 | **Number card** | Value, then on the same screen, as text: metric, data type, place and scale (weighted or not), time, uncertainty ("not quantified" allowed). Uncertainty sits beside the value. Never tooltip-only. |
| C2 | **Caveat strip** | One line at the head of any page or layer that shows a value that is easily misread. Not dismissible, no dismiss control, and it never takes `role="banner"` (that landmark is the page header). Only general informational notices may collapse, and they are a different component. For LST: "Surface, not air temperature." [WORDING] |
| C3 | **Sources and caveats link** | Same position on every page (top of main content, directly after the title and caveat strip). Opens the relevant "About this layer" (P08) or record, with release version. |
| C4 | **Badges** | Three separate things, never merged. (a) **Data-type chip: exactly the eight types** in `docs/research/scientific-uncertainty.md` line 11: station observation, satellite retrieval, reanalysis, forecast, projection, model estimate, survey estimate, official statistic. (b) **Measured / Modelled tag, a separate second axis** (scientific-uncertainty.md line 27): "Measured" or "Modelled" plus the place, used on intervention effect rows (P14 to P16) and any local scenario; it is not a ninth data type. (c) "Certainty of evidence: `<grade>`" (GRADE-style, project rule; ruling 3), and status (experimental, archived-unofficial, not yet published). The words "Evidence grade", "Quality", "Strength" and "Confidence" never label a grade on screen, and bare "Certainty: Low" is not used: "of evidence" or "that `<question>`" is always present, visibly or in the accessible name. Text plus icon, never colour alone. Data flags (cloud-contaminated, small population) are not status badges; they use the data states in 1.3. **NWS alerts and HeatRisk (ruling 2, decided):** no ninth type. HeatRisk takes the **Forecast** chip plus the `experimental` status badge (P02). The NWS alert strip carries **no data-type chip** and no hazard number: an alert is a categorical issued statement and the five labels attach to numbers. "Official" names the issuer, which goes in the source line. |
| C5 | **Chart** | Title with unit, source, dates, scope; accessible name and description; data table one tap away; a text summary; focus-reachable values. Colour scales accessible (Sable). |
| C6 | **Data table** | Real table, sortable by button only where sorting is allowed (see P06), sort state announced, sticky header must not hide focus (2.4.11). Value columns carry margin of error. Large tables are paginated, never virtualised without `aria-rowcount` and `aria-rowindex` (P06). Table cells are never tinted with a class fill under text. |
| C7 | **Help and Report** | Fixed position in the top bar (3.2.6). Report a problem keeps the page context (3.3.7). |
| C8 | **Copy citation / Download with provenance** | Plain-text citation with release and date; downloads bundle caveats and labels (no numbers-only export). |
| C9 | **Disagreement block** | Two positions side by side with the reason they differ; no blended answer. |
| C10 | **Sheet** | Close button plus Escape; moves or collapses so the focused element stays visible (2.4.11). Swipe is optional. |

### 1.2 Shared states (every page states only its differences)

| State | Behaviour |
|---|---|
| **S-load** | Skeleton with text "Loading `<name>`"; announced politely; layout does not jump. |
| **S-empty** | Says what is empty and why ("No studies match these filters"), offers the next step (clear filters). Never a blank area. |
| **S-error** | Plain cause and fix: "We could not reach `<source>`. Try again, or open the last saved copy dated `<date>`." Retry button. Never auto-dismiss. **Focus rule:** if the user's own action caused the failure (a search, a layer switch, a Retry), move focus to the message and use `role="alert"`. If a background tile or feed failed with no user action, do not move focus; show the message inline as a polite status (`role="status"`) with a summary link to it. |
| **S-offline** | Tabs stay. Persistent banner, not a toast: "You are offline. Showing a saved copy from `<date>`." Public pages already visited work. Live items (alerts) use the exact alert strings in 1.2.1, never "none". Authenticated pages are not cached: "Sign in again when online." **Back online:** a persistent polite notice "You are back online. Updating." replaces the banner, then "Updated `<time>`" once data has refreshed (A11Y-44). |
| **S-missing** | A value is absent or withheld. Uses the shared data-state table in 1.3 (exact state names, legend text, table text, aria text, trigger rule). Never a bare "Insufficient data" and never "hatched" in prose. Distinct from zero and from "not yet published". Excluded from rank bands. |
| **S-unpublished** | "Not yet published, and why" with owner and what is pending. Used where a gate has not passed (hot nights, projections, groups). |
| **S-stale** | Data older than the feed's stated freshness interval shows its date in the first line and "may be out of date". The interval is set per feed (1.2.1); no interval is hard-coded in this spec. |

### 1.2.1 Alert and live-feed behaviour (one rule for P01 and P02)

- **No background polling in Release 1.** Alerts and current conditions are fetched on page load and on a user action, a "Check again" button beside "Last checked `<time>`". This meets A11Y-37 (updates only on user action; no auto-refresh).
- **Live region:** exists in the DOM at load and is updated, not inserted (A11Y-40). Nothing is announced on first load. After a user-triggered check, the region announces politely only if the result changed ("Alert status changed: ..."), debounced to one announcement per check.
- **If polling is added later** it needs a new decision with: the interval, a Pause control, a debounce rule, and Quinn's review. It is not specified here.
- **Freshness interval (S-stale):** a per-feed value, `<N> minutes` for NWS alerts and `<N> minutes` for current conditions. **I cannot set these: they depend on how often the NWS product updates and on the cache rules.** Decision for the heat-stress-scientist (what age is misleading for a heat alert) and netlify-engineer (what can be cached). Until set, the pages show "Last checked `<time>`" and no "current" claim.
- **Exact strings (tests match these):**

| Situation | String |
|---|---|
| Active alert | "Official NWS heat alert for `<zone>` until `<time>`" |
| Checked, none | "No active NWS heat alerts as of `<time>`" |
| Cannot check, online (feed failed) | "Can't check alerts now. The alert service did not respond. Last checked `<time>`; may be out of date." |
| Cannot check, offline | "Can't check alerts now. You are offline. Last checked `<time>`; may be out of date." |
| Never checked on this device | "Can't check alerts now." |

"Alerts unavailable" and "Can't check now; last received" are retired; every page uses the strings above.

### 1.3 Data states: one shared list for map, legend, table and screen reader

Single source of names for every place a value can be missing, withheld or flagged. Wren owns the state names, table text and aria text; Sable owns the visual encoding (`design/visualization-standards.md` section 5.2) and the legend text, which I take verbatim from there. **Sable to confirm the strings below; if Sable changes legend text, this table changes with it, in one commit.** The statistician sets the trigger thresholds; the values in brackets are examples from section 5.2, not decisions. The states differ by pattern and text, never by colour alone.

| State (exact name) | Trigger rule (owner) | Legend text (Sable 5.2) | Table text (value cell, then state cell) | Aria text (map feature and table row) |
|---|---|---|---|---|
| **Normal** | Value available, no flag. | Range text, for example "30.0 to under 33.0 `<unit>`" | The value with margin; state cell "Normal" | "`<tract>`, `<value>` `<unit>`, `<class range>`" |
| **Use with caution** | Estimate kept but unreliable (for example ACS CV 30 to 40 %); thresholds: statistician. | "Dots: estimate unreliable, use with caution" | The value with margin; state cell "Use with caution: `<reason>`" | "`<tract>`, `<value>` `<unit>`, use with caution, estimate unreliable: `<reason>`" |
| **Suppressed** | Withheld for reliability (for example CV above 40 %, or under 50 % valid pixels); thresholds: statistician. | "Grey with hatch: suppressed, insufficient data" (Sable 5.2, adopted verbatim, Quinn R-2) | Value cell "Suppressed"; state cell "Suppressed: `<reason>`". Never blank, never "0". | "`<tract>`, suppressed, insufficient data: `<reason>`" |
| **Flagged data** | Pipeline flag `cloud_contaminated`, `small_population` or `no_land`; the value is kept. | The named flag text: "Cloud-contaminated scene", "Small population", "No land" | The value; "Flags" column lists the flag names in these words | "`<tract>`, `<value>` `<unit>`, flagged: `<flag name>`" |
| **No data** | Outside coverage; not a measured zero. | "Plain grey: no data" (Sable 5.2, adopted verbatim, Quinn R-2) | Value cell "No data"; state cell "No data: outside coverage" | "`<tract>`, no data, outside coverage, not a measured zero" |
| **Water** | Open water; no tract value. | None | Not a table row; counted in no total | Not announced as a tract |

Rules that follow:
- **Counts above the map.** P05's text summary always states, for the active layer and the place filter (not the pan position, so panning does not trigger announcements and the map and table agree): "`<n>` tracts suppressed, `<m>` flagged, `<k>` no data" and, if the layer has them, "`<j>` use with caution". Needed because the patterns are too small to see at county zoom (Quinn S-13). The same counts head the table.
- **Count semantics (R-3, decided).** Counts follow the active layer and place filter, not the viewport, on the map line and in the table header, so the two numbers are always equal. Reasons: (1) no announcements while panning; (2) with two synchronised maps, a view-based count would fire twice per pan; (3) a screen-reader user cannot see the "view", so "in view" has no meaning for them; (4) the table, the only complete path, has no viewport. Sable's line "In this view: ..." is therefore reworded to "For this layer and place: ..." (her call on style; the logic is mine). The count line is per layer, outside the legend disclosure, and live in the Atlas because grey covers both No data and Suppressed at county zoom (Quinn S-12 condition 2).
- **Reason strings (R-5).** Every `<reason>` comes from a closed list owned by the statistician (for example the CV band or the valid-pixel share). I cannot write the list; until it exists the test uses the state name and the placeholder is not shipped.
- **Legend stability.** Each entry is listed even when no tract uses it (Sable 7.4). The legend and table use these exact words.
- **Appearance risk, not mine:** Quinn S-12 (No data reads like the lowest class) is Sable's to fix; the text above carries the state either way.
- **One list.** The Explore "excluded" count (P11) uses the same state names. A11Y-1 says missing is shown as "missing"; Quinn to align it to these names, because the S14 test needs exact strings.

### 1.4 Page-load rule (every route change)

On a route change in the single-page app, move focus to the page `h1` and update the document title to "`<page name>` - `<section>` - Climate Resilience Observatory" (A11Y-24). After closing a sheet or dialog, focus returns to its trigger.

### 1.5 WCAG 2.2 flow check (each page lists only what applies beyond this)

2.4.11 sheets and sticky bars never cover the focused item; 2.5.7 every drag has a button or table path; 2.5.8 targets 24 px
minimum (designed 44); 3.2.6 Help in the same place; 3.3.7 place, layer and filters carry forward; 3.3.8 no memory test at
sign-in. Quinn audits; nothing here has been run.

### 1.6 Words that stay off the screen

"Hottest neighbourhoods" without "surface"; "most vulnerable tracts" as a bare list; "your home"; "because of / due to / driven by"
for associations; "effect" or "impact" for cross-sectional coefficients; a single risk score; "forecast" for a projection; any
claim in scientific-uncertainty.md section 4.

---

## 2. Public pages

### P01 Home `/`
- **Purpose:** start from a question, not a map. Journeys: J1 (1), J4 (1).
- **Blocks:** (1) Title and one-sentence purpose, with "research platform, not a warning system" [WORDING]. (2) Alert strip, with the exact strings and refresh behaviour in 1.2.1 (loaded on page load, "Check again" button, "Last checked `<time>`", no background polling). (3) Four entry cards in the user's words: "Look up my area" (Atlas), "What is an urban heat island?" (guided path, Glossary), "What does the evidence say?" (Evidence), "What can cities do?" (Adapt). (4) Latest release and date. (5) Sources and caveats link.
- **Labels and caveats:** alert strip names issuer and expiry; release version shown.
- **States:** S-offline and S-error on the alerts feed use the 1.2.1 strings; entries still work. A background feed failure does not move focus (S-error).
- **Accessibility:** cards are links with descriptive names; the alert strip is a live region present at load, announcing politely only after a user-triggered check changes the result (1.2.1). Route-change rule 1.4 applies. The Climate tab badge (IA 3.1) has a text alternative.

### P02 Climate: Now `/climate`
- **Purpose:** what is happening today, from official and observed sources. Module 1. Journeys: J4 (6).
- **Blocks:** (1) Segmented control Now / Past / Future with the data type under each (observation and forecast / station and reanalysis / projection). (2) Active NWS alerts for the forecast zone: product, issuer, issued and expiry times, link to the official product. (3) Current conditions and short forecast, each number a C1 with data type "station observation" or "forecast". (4) Heat-emergency line [WORDING by heat-stress-scientist]. (5) "What this page cannot tell you": not your street's air temperature, not personal risk [WORDING]. (6) Sources and caveats.
- **Required labels:** HeatRisk, if shown, is a C1 card with: chip **Forecast** (dashed border) plus the `experimental` status badge; metric "index score (HeatRisk level 0-4, relative to local climate)"; issuer "NWS with CDC"; place as displayed (grid cell or zone); time as forecast day and issue time with time zone; uncertainty "not quantified"; and "not an observed health outcome". It is never called a risk or a hazard value. Observed or retrospective HeatRisk is not planned; if added it goes back to the methodology-auditor. The **alert strip has no data-type chip and shows no hazard value** (no heat index figure): issuer and product, expiry with time zone, link to the full alert. Where the Miami office's experimental criteria apply, "About alerts" names them, dated and sourced [nws-mfl2024-heat-criteria]. Heat index names the algorithm; apparent temperature is never called heat index (glossary).
- **States:** S-error and S-offline use the exact 1.2.1 strings (never "No alerts"); never cached as current. S-stale when the feed is older than its per-feed interval (value pending, 1.2.1).
- **Accessibility:** alert behaviour per 1.2.1 (no polling; "Check again"; politely announced only when a user-triggered check changes the result); times with time zone.

### P03 Climate: Past `/climate/past`
- **Purpose:** historical trends, 1991-2020 baseline versus recent years, hot nights. Journeys: J1 (5).
- **Blocks:** (1) Segmented control. (2) Baseline picker defaulting to "1991-2020 (current standard normal)" with a one-line reason for the baseline [WORDING]. (3) Trend chart (C5) of summer heat indicators from stations, with "station observation" badge and station list. (4) Reanalysis chart if used, badged "reanalysis (grid cell, not a station)". (5) Hot nights block (see below). (6) "Weather is not climate": one year beside the multi-decade record; no attribution statement. (7) Sources and caveats.
- **Hot nights block:** the climatologist requires a station comparison before any published hot-night figure and an owner decision on definition (80 F absolute, percentile, hourly) and trend method. Until then: **S-unpublished** with "Not yet published: station comparison pending" and no number. When published, the number card names threshold, the grid cell, "station bias for night-time minima: not quantified" if still true, and shows neighbouring thresholds because the count is threshold-sensitive.
- **Required caveats:** a 30-year normal lags a warming climate; one record year is weather; Florida night-time heat index and WBGT have risen significantly at the stations studied, most at southern coastal sites [mcallister2022-florida-summer-heat-stress] (station data, 1950-2020, exposure trend only, no health link).
- **States:** S-empty if a station has too little data: "Fewer than `<n>` years of data; not shown." S-error and S-offline as shared.
- **Accessibility:** trend chart has a table of annual values with units; decade means in text.

### P04 Climate: Future `/climate/future`
- **Purpose:** CMIP6 projections as ranges. Journeys: none of J1 to J4 depends on it.
- **Blocks:** (1) Segmented control; the page is badged "Projection" at the top. (2) Scenario names, model count, baseline (each model's own historical period), and range as median with minimum to maximum per scenario. (3) "A projection is not a forecast" [WORDING]. (4) Sources and caveats.
- **Gate:** the climatologist's Round A found only one model run available through the interim API, no scenario choice, and no data beyond 2050 [openmeteo-climate-api]. A single run must not appear as "the forecast". Until a multi-model, multi-scenario product exists (candidate: NEX-GDDP-CMIP6 [thrasher2022-nex-gddp-cmip6], access untested) the page shows **S-unpublished** ("Projection ranges are not yet available: they need many models and at least two scenarios") and explains what a range needs. If the owner decides to show one run, it must read "Illustration: one model, one run, scenario unconfirmed" with no headline number (owner decision 7 in the IA).
- **Required labels:** projection badge; scenario; models used; place and grid size; baseline; internal variability and model spread are the main uncertainties at regional scale over coming decades [hawkins2009-uncertainty].
- **Accessibility:** range chart has a table with the minimum, median and maximum per scenario.

### P05 Atlas `/atlas`
- **Purpose:** find and read the map layers for an area. Module 2. Journeys: J1 (3), J3 (1, 7), J4 (2, 3).
- **Blocks, in reading order. This is the one order for phone and desktop** (A11Y-1: the table is reachable before the map; Sable's "table and summary first, map second"). Desktop may lay blocks 6 to 9 in a side column, but the document and focus order do not change. (1) Title. (2) C2 caveat strip for the active layer. (3) Sources and caveats link (C3, same position as every page). (4) **Text summary**, one paragraph: what the active layer shows, its limits, and the data-state counts from 1.3 ("`<n>` tracts suppressed, `<m>` flagged, `<k>` no data"), updated politely after a layer or filter change, not on pan. (5) **"View as table" link (P06)** and Download with provenance (C8); the skip link from the top of the page lands here. (6) Place search with scope text ("Search places in Miami-Dade, Broward, Palm Beach"); result "Showing the census tract that contains this place". (7) Layer picker grouped Hazard, Exposure, Vulnerability, Context (never merged into risk); each layer shows data type and period. (8) Legend: an opaque card in the document flow directly above the map, not over it. Collapsed row on phones: layer name, data-type chip, low-to-high range as text, "Includes suppressed and unreliable areas" where the layer can show them, and a 44 px "Legend and caveats" button with `aria-expanded`. Expanded, it opens inline with every class and every data state from 1.3 (exact legend texts), unit, source, date and "About this layer"; no nested sheet. The caveat strip, five-label strip and alert strip stay outside the disclosure. Open or closed state persists across layer switches (3.3.7); a switch announces politely "Legend updated: `<layer>`". (9) **"Compare two layers" control**: a second layer picker that adds a second map (encoding below). (10) Map (MapLibre; ADR-0003) with tract outlines, pan and zoom buttons; with comparison on, two maps (block 9 below).
- **Blocks 9 and 10: two-layer comparison (Sable's adopted encoding, `design/visualization-standards.md` 7.13 and `visual-direction.md` 6.12).** Two small-multiple maps, one layer each, side by side from 900 px and stacked on phones, with synchronised viewport and synchronised selection. Each layer has its own legend, five-label strip, count line and "Not a risk score" line; no blended or bivariate fill and no pattern for "high on both". "High on both" is a table filter on P06 with a text column and both thresholds named in text; that filter is how J3 step 1 is completed. Everything in blocks 2 to 8 repeats per layer in the order below; with comparison off there is one set.
- **Focus and reading order with two maps (my proposal; Sable is revising in parallel, so her version prevails where it differs and this changes in one commit).** DOM order equals visual order on phone and desktop: shared blocks 1 to 7 once; then, for layer A, strip, legend, count line, map A; then the same four for layer B. The tab stops are: the legend button, "Pan" and zoom buttons, then the map region. Each map is one tab stop (a labelled region with arrow-key pan and +/- zoom) and owns the keyboard only while focused; Tab leaves it, Escape is never needed to escape. Pan or zoom in either map moves both, and focus stays in the map the user used. Selecting a tract (Enter, or from the table) highlights it in both maps and opens P07 once; focus returns to the trigger in the map where it was chosen. One polite live region for the page, not one per map, announces "Selected: tract `<id>`, `<value A>`, `<value B>`" once, never on pan. At 320 CSS px the maps stack, A above B, each with its own pan buttons and no horizontal scroll (1.4.10). Not tested.
- **Zoom cap (confirmed as a presentation choice).** The Atlas map does not zoom past MapLibre `maxZoom` 12, with 11 as the fallback if Juno's T5 rule (at most 1 px display-to-analysis geometry distance, mis-assignment rate reported) fails at 12 (U-4, `docs/plans/2026-12-10-step10-followup.md`). Reason: the tract value is an area mean of 100 m thermal pixels; closer zoom implies street-level precision the data lack. The zoom buttons disable at the cap (a text note, not only a greyed button), the gesture is not blocked silently, and a note reads "Tract averages are not shown at finer scales." beside the map, with the table and the address-free lookup as the way to read one place. The numbers 11 and 12 are Juno's unverified MapLibre figures.
- **Required labels:** LST layers "Land surface temperature, satellite retrieval (Landsat 8/9), clear-sky late-morning scenes, `<years>`, tract area mean, uncertainty `<value>` or not quantified; urban retrieval error not quantified [malakar2018-landsat-lst]". Archived EJScreen or CEJST layers: "archived-unofficial", archive date, "EPA access ended 5 Feb 2025 per EDGI" [edgi2025-ejscreen-removal]; never labelled current. Unweighted versus population-weighted stated on each layer.
- **Layer rules:** no single risk layer; displacement context placed next to any greening or cooling opportunity layer; SVI named by version, "composite index, not a probability of harm" [atsdr2024-svi]; PLACES "modelled prevalence with 95% interval" [cdc-places-2025-tract]. No ordinal rank anywhere. **Snapshot layers (ruling 1k):** a `single_season_snapshot` layer uses fixed-interval degC class breaks, never quantiles (ADR-0014 M4); Sable sets the values.
- **States:** S-load for tiles; S-error "The map could not load. The table has the same data" with link to P06 (WebGL failure included); S-offline shows the cached layer with its date or a message to open the table; tracts in any non-normal data state follow 1.3 (pattern, legend text, counts in the summary, and a table row with the same words); S-unpublished for any layer awaiting release.
- **Accessibility:** map has a text summary and list of layers; route-change rule 1.4; controls have names; no keyboard trap; focus never hidden by legend or sheet; every drag has pan buttons (2.5.7); skip link to the table.

### P06 Atlas table `/atlas/table`
- **Purpose:** the full non-map path; same layers, tracts, filters as P05. Journeys: J3 (4), J4 (8).
- **Blocks:** (1) Same caveat strip and layer picker, carried from P05 (3.3.7). (2) Searched tract pinned at the top with a text summary. (3) The data-state counts from 1.3, then a **county filter** (All counties, Miami-Dade, Broward, Palm Beach). (4) C6 table: tract id, county, value, margin or spread, data state (1.3 exact words), flags. (5) Sort (rule below). (6) Download with provenance.
- **Pagination, not virtualisation.** The table is paginated (page size to be set with Juno and tested at 200 % zoom; I propose 50 rows). Above the table, text: "Showing rows `<a>` to `<b>` of `<n>`", announced politely on page change; Previous and Next are real buttons with names. Every row stays in the DOM of its page, so screen-reader row counts and browser find work. I did not verify the tract count, and I do not rely on it: pagination plus the county filter is correct at any size. If a later release virtualises, `aria-rowcount` on the table and `aria-rowindex` on every row are mandatory, and Quinn's e2e check must pass first.
- **Sort rule (methodology-auditor ruling 1, binding, 2026-12-10; replaces my earlier rule).**
  - **Default order is tract id** on every layer. Tract id, name and county stay sortable and tested.
  - **No LST sort control** unless all three hold: owner decision D15c adopted, V6 passed (split-half gate fails closed), V7 recorded. Until D15c is decided the answer is no. **Never on a `single_season_snapshot` layer**, whatever else passes.
  - **Where LST sorting is not offered**, the LST header is plain text (no disabled control, no `aria-disabled`), with a note linked by `aria-describedby`: "Sorting is not offered for this layer: one summer of satellite data is not enough to put tracts in order." For a multi-season layer awaiting the gate: "... the ranking has not yet passed its stability check." Health-outcome columns, composites, "vulnerability" and "risk" stay unsortable with a note ("Sorting is not offered on health measures" [WORDING]).
  - **Where sorting is offered, order is by rank band only.** Bands come from each tract's simulated rank distribution (scene bootstrap), labelled descriptive; interval overlap is never used (DG-18). Theo sets method and thresholds. Within a band rows are ordered by tract id, not value. Band label: "Band `<k>` of `<K>`". No ordinal rank number in table, sheet or download. Suppressed, `no_land`, cloud-contaminated and other non-normal rows are grouped after the banded rows under their 1.3 state text, never among the lowest values.
  - **Fixed note on every sorted view:** "Sorted by land surface temperature (surface, not air temperature), `<years>`, in bands. Tracts in the same band cannot be told apart. This is not a measure of danger or of the air temperature residents feel." The words "hottest", "top" and "worst" do not appear.
  - **Download of a sorted view** carries the band column, the band method and the note, never a rank column.
  - **Canopy and impervious** sorting stays allowed, but the band rules (no interval overlap, no rank number, fixed-style note) apply; the statistician proposes a stability gate before 12A.
  - Quinn's S4 becomes: no LST sort control on a snapshot or ungated layer; no ordinal rank; bands present and from the simulated method; fixed note present; default order tract id.
- **States:** S-empty "No tracts match"; rows in any non-normal data state show the 1.3 table text with its reason.
- **Accessibility:** pagination as above; sort button state announced; sticky header does not hide focus; route-change rule 1.4.

### P07 Tract details `/atlas/tract/:geoid` (also the map's sheet)
- **Purpose:** what we can say about one area, in order. Journeys: J3 (2, 3), J4 (4, 5).
- **Blocks:** (1) Tract name or id, county, geography vintage; "This is about the area, not about you or your household." [WORDING] (2) Per layer, one C1 number card with its caveat strip. (3) "Why does this area look hot?": what LST is; this tract's value with spread and clear-scene count; association statement with the citation [benz2021-surface-heat-race-class]; impervious and canopy share if loaded; "association, not cause". (4) Separate "Is it dangerous?" box: "This map does not measure the air temperature you feel or your personal risk" and the Miami-Dade finding [muse2024-miami-lst-sat], with a link to P02 and the emergency line. (5) Vulnerability context (ACS indicators with margin of error and reliability badge; PLACES modelled with interval; SVI), each separate. (6) Context layers beside greening opportunity. (7) Uncertainty block: rank band "Band `<k>` of `<K>`", never a rank number; on a snapshot layer or before the gate (ruling 1j) no band is shown and the sheet says "Not ranked: `<reason>`". (8) Sources and caveats.
- **Forbidden here:** any statement of individual risk; heat illness or death predictions; PLACES times temperature; a single risk colour.
- **States:** a tract in any non-normal data state shows the 1.3 words and reason in the number card; S-error; S-offline with the cached release date.
- **Accessibility:** sheet focus management; headings in reading order; same content as a full page at this URL.

### P08 About this layer `/atlas/layers/:id`
- **Purpose:** the destination of every "Sources and caveats" link. Based on `knowledge/ux-designer-apple-hig/examples/about-this-layer-page-spec.illustrative.md`. Journeys: J1 (4), J4 (7).
- **Blocks (h2 order):** In one paragraph with the single most important caveat; The five labels; What it can and cannot tell you (two lists); How it was made (numbered steps, missing-data handling); Sources (ids, licence, retrieval date); Reproduce it (release, pipeline commit, manifest, checksums); Related evidence with "Certainty of evidence" badges.
- **Required content:** layer-specific limits from Round A: LST clear-sky, late-morning, daytime only, no night temperature, retrieval error at urban sites not quantified [malakar2018-landsat-lst]; canopy products tend to miss narrow street-tree canopy; ACS values carry margins of error; PLACES is modelled and not for evaluating programmes [cdc-places-methodology] (record unverified in bibliography, flagged).
- **Behaviour:** technical sections collapsed with real buttons (`aria-expanded`); Copy citation; works offline for the cached release with the date.
- **States:** S-unpublished layer: the page exists and says what is pending.

### P09 Privacy `/about/privacy`
- **Purpose:** state what is stored. **Blocked** on owner decision 2 (addresses). Blocks: what is collected, place search handling, accounts, cookies and storage, offline cache, contact. Copy is written only after security-engineer and netlify-engineer answer.

### P10 Accessibility statement `/about/accessibility`
- **Purpose:** WCAG 2.2 AA target, known gaps, how to report. Only states what Quinn has tested, with method and date; until a test has run the page says "Not yet tested" for each item.

### P11 Explore `/explore`
- **Purpose:** compare indicators across tracts without implying cause or ranking. Module 3. Journeys: J2 (4).
- **Blocks:** (1) Question chooser in plain words ("Is surface heat higher where income is lower?") [WORDING]. (2) View choice: Compare two indicators (scatter) or One indicator (distribution), with the data type of each axis. (3) Chart (C5) whose headline gives the association with its interval first and no p-value-only language. (4) Method warning chip, always visible with the chart: "association, area-level, not about individuals" opening P13. (5) Table of the plotted tracts. (6) Disagreement block where sources disagree. (7) Sources and caveats.
- **Rules:** exposure, sensitivity, adaptive capacity and context are separate indicator groups (EJ researcher Round A); no composite by default; outliers and suppressed tracts are listed, not silently dropped; MAUP note when tract and block-group results differ; spatial autocorrelation caveat: ordinary intervals are too narrow, so intervals shown must be the spatially robust ones or labelled "naive" (statistician, Round A, synthetic demonstration).
- **States:** S-empty "Choose two indicators"; excluded count shown using the 1.3 state names ("`<n>` tracts excluded: `<n1>` suppressed, `<n2>` no data"); S-error.
- **Accessibility:** scatter has a table and a text summary of direction and strength; point selection works by keyboard; no brush-only selection (2.5.7).

### P12 Exposure by group `/explore/groups`
- **Purpose:** population-weighted comparison of surface-heat exposure by group. **Status: S-unpublished until owner decisions 4 and 5 and Ingrid's review.**
- **Blocks when released:** estimand sentence in plain words; result with interval first; "area statement: the average resident of group X lives in a tract where ..., not a statement about any person"; sensitivity panel shown beside the headline; LST caveat strip; sources. Racial disparities in LST are shown as LST, not air temperature or health [benz2021-surface-heat-race-class] [hsu2021-suhi-disparities].

### P13 Method warnings `/explore/method`
- **Purpose:** the full list behind every chip. **Blocks:** association not effect; area not individual (ecological fallacy [greenland1989-ecological]); LST not air; MAUP; margins of error and reliability thresholds labelled "Observatory convention" (not Census rules); composite indices are not probabilities of harm and rankings depend on weights [conlon2020-hvi-pca-critique] [rufat2019-social-vulnerability-validity]; multiple comparisons; clear-sky selection. Each item says what the page does about it.

### P14 Adapt index `/adapt`
- **Purpose:** the seven interventions with honest evidence status. Module 4. Journeys: J3 (5).
- **Blocks:** (1) Intro: what this lab can and cannot show [WORDING]. (2) Seven cards: tree canopy, cool and green roofs, cool pavements, shade structures, cooling centres, building efficiency, heat warnings. Each card: "Certainty of evidence: `<grade>`" (GRADE-style, project rule), measured or modelled tag with place, one-line status such as "No measured South Florida effect found in this library" where true. (3) Link to compare. (4) Sources and caveats.
- **Rules:** no percentages or savings unless a cited study reports them; no "best" or ordering by benefit; certainty of evidence never above Low for modelled effects.

### P15 Intervention `/adapt/:id`
- **Purpose:** one intervention. Journeys: J3 (5).
- **Blocks:** Mechanism; Evidence (list of studies with design, place, metric, estimate with interval, "Certainty of evidence: `<grade>`", measured or modelled); Measured effect ranges (only where reported; otherwise "No effect range reported in studies in this library"); Costs only with a source, else "No sourced cost"; Trade-offs; Uncertainty; Related Atlas layers with "land-cover association is not an intervention effect"; Sources and caveats.
- **Per-intervention caveats from the claim rules:** cool pavements: no evidence of improved pedestrian comfort found; cooling centres and heat warnings: no evidence of reduced deaths shown; reflective roofs: lower roof surface temperatures and usually reduce cooling energy in hot climates; shade lowers radiant load at transit stops; no 40 percent canopy threshold; no "N trees lowers temperature by Y". Any labelled local scenario shows uncertainty. Wording belongs to the policy-programme-researcher and urban-ecologist; methodology-auditor reviews.
- **States:** S-empty for any section with no evidence ("none found" with the search date); S-offline cached copy dated.

### P16 Compare `/adapt/compare`
- **Purpose:** side by side, two or three interventions. **Blocks:** table with rows mechanism, "Certainty of evidence" (GRADE-style, project rule), measured or modelled and place, effect range if reported, cost if sourced, trade-offs, uncertainty; no totals, scores or "winner". Selected items carry from P14 (3.3.7). Phone view stacks cards, with the same row order. **Accessibility:** real table; row and column headers.

### P17 About `/about`
- **Purpose:** what the Observatory is, who runs it, what it is not. **Blocks:** purpose; the pilot region; "How to read this site" (five labels explained, with a worked example); not a warning system, not advice; team and review process (agents never publish; a human does, per CLAUDE.md); contact and Report a problem; links to the other transparency pages. Journeys: entry from the Menu.

### P18 Data sources `/about/data-sources`
- **Purpose:** every layer's source, release, retrieval date, licence, checksum. Journeys: J2 (6), J3 (7). **Blocks:** table of layers (C6) with link to each P08; release and pipeline commit; archived items badged (EJScreen and CEJST: archived-unofficial; checksums; re-check dates) [edgi2025-ejscreen-removal]; known missing data stated, including air conditioning ownership, power-outage exposure and tract-level night heat (EJ researcher Round A). Missing items are listed as missing, not left out.

### P19 Methodology `/about/methodology`
- **Purpose:** how numbers are made. Journeys: J2, J3, J1 (7). **Blocks:** pipeline overview; tract statistics and suppression rules; uncertainty handling; certainty-of-evidence rules and risk of bias; claim lifecycle; links to P13. Wording by the research team; Ingrid reviews.

### P20 Glossary `/about/glossary`
- **Purpose:** terms in plain words. Journeys: J1 (2). **Blocks:** A-Z list with search; each term links to the page that uses it. Starts from `knowledge/_shared/glossary.md`; pairs of easily confused terms (LST and air temperature; surface and canopy-layer heat island; exposure, vulnerability and risk) are shown side by side. Anchors linkable from any term in the app.

### P21 How it works `/about/how-it-works`
- **Purpose:** plain-language walk from question to answer for a first-time reader. **Blocks:** four steps (data, checks, claims, publishing); what review means; what the site refuses to say and why.

### P22 Limitations `/about/limitations`
- **Purpose:** what this site cannot tell you. Journeys: J2 (3), J1 (7), J3 (7). **Blocks:** area is not individual; LST is not air; no health outcomes at tract scale and why; no local exposure-response study in this library as of release `<version>`; composite indices; missing data (night heat, air conditioning, outages); projections are ranges; modelled versus measured. Each item links to the page where it matters.

### P23 Research governance `/about/governance`
- **Purpose:** how claims are graded, reviewed and published. **Blocks:** evidence grading rules; claim lifecycle; contested findings policy; release gates; accessibility gate. Derived from `docs/research-governance.md`; copy owned by the research-director.

### P24 Changelog `/about/changelog`
- **Purpose:** what changed and when. **Blocks:** release list with date, version, data changed, claims added or retracted. Retractions are shown, not removed. S-empty before the first release: "No releases yet".

### P25 Resources `/about/resources`
- **Purpose:** all official documents and links. **Blocks:** project docs; the GitHub repository; https://mcp-api.netlify.app/ and https://mcp-api.netlify.app/guide/; official NWS and data-provider pages. External links are labelled "opens another site".

### P26 Help and install `/help`
- **Purpose:** consistent help (3.2.6) and install. Module 7. **Blocks:** how to use the site in three questions; how to install on iOS, Android and desktop; what works offline and what does not; keyboard and screen-reader tips; Report a problem; contact. **States:** reachable offline (cached).

### P27 Evidence library `/evidence`
- **Purpose:** search records from `bibliography.json`. Module 5. Journeys: J1 (6), J2 (1 to 3).
- **Blocks:** (1) Search with scope text ("Search `<n>` sources. Citation metadata verified; findings not checked." only if the count is read from the release, not hard-coded; the word "verified" never stands alone, red-team item 7). (2) Filters: division, year, design, evidence class, geography; applied filters listed and removable. (3) Result list: title, authors, year, design, place, "Certainty of evidence: `<grade>`", DOI link. (4) Sort by year, relevance; **no sort by "strength of effect"**. (5) Sources and caveats.
- **States:** S-empty with next steps; S-error; S-offline: searches only the cached index, labelled with its date.
- **Accessibility:** results count announced politely; filters are real checkboxes with groups; results are a list not a grid of cards that reads out of order.

### P28 Evidence record `/evidence/:sourceId`
- **Purpose:** one source. Journeys: J1 (6), J2 (2). **Blocks:** metadata and DOI link; what it found (estimate with interval, design, place, metric); limitations; "Certainty of evidence: `<grade>`" (GRADE-style, project rule), risk of bias; "Not a Miami-Dade figure" badge for global or multi-country estimates; C9 where findings conflict; layers and Adapt cards that use it; Copy citation. A record flagged unverified in the bibliography carries "citation metadata not yet verified" and is not used as the sole basis of an on-screen claim.

### P29 Account `/sign-in`, `/sign-up`, `/reset-password`, `/account`
- **Purpose:** optional sign-in; reading never requires it. **Blocks:** sign-in methods **pending Sol's (supabase-auth-engineer) decision**: the IA draft listed email and password plus Google and one-time codes, while Quinn's A11Y-49 lists magic link or Google, and I do not choose between them. Whatever Sol picks must meet these criteria, which are mine to set: paste and password managers never blocked; a one-time code or link works by paste; no CAPTCHA or puzzle (3.3.8); reset and confirmation by email. Also: plain-language "why sign in" ("to use the research tools"); sign out; role not displayed as a claim of authority. **Session expiry (A11Y-45):** a warning appears before the session ends, as persistent text with an "Stay signed in" button, no countdown that cannot be extended; if it ends anyway, entered work is preserved and the person returns to the same page after signing in. The warning lead time is a value for Sol. **States:** S-error states the fix ("That email is already registered. Sign in instead."). Authenticated responses are never cached.

### P30 Error pages `/403`, 404, 500
- **Blocks:** what happened, one next step, Help in the usual place, tabs visible. `/403`: "You do not have access to this page." without naming roles or what exists behind it.

### P31 Offline fallback `/offline`
- **Blocks:** "You are offline"; list of pages saved on this device with their dates; what cannot work offline (alerts, sign-in areas); Help. Tabs present.

---

## 3. Signed-in pages (Release 2)

All server-checked per route against an explicit allow-set (ADR-0017). Not cached. Not shown to other roles. Direct access by an unauthorised role gives P30 `/403`.

### P32 Research workspace `/workspace/*` **(blocked: role undefined)**
- **Intended purpose (BUILD-PLAN 12B item 5):** save sources, projects, notes and questions; export references as BibTeX and CSL-JSON; submit to a reviewer.
- **Intended blocks:** Saved sources (from P28 "Save"); Projects; Notes; Export; Submit for review (reviewer cannot approve their own, per auth prompt).
- **Blocked because** ADR-0017 does not create `researcher` or `reviewer`; the allow-set, RLS policies and daily limits need a new ADR. No further design until owner decision 1.
- **Journey link:** J2 (7) ends in public copy-citation until this ships.

### P33 Agents `/admin/agents`, `/admin/agents/:name` (`super_admin` only)
- **Blocks:** list (name, role, division, model, personality, skills, knowledge folder) from the build-time file; chat view that streams the answer and shows which knowledge files were used; per-user daily limit remaining; kill-switch status banner. Agent output is labelled "agent draft, not a published claim"; untrusted web content is flagged. Detailed design belongs to the agent-console-engineer; this spec fixes access and labelling only.

### P34 Research jobs `/admin/jobs` (`super_admin` only)
- **Blocks:** question input; job list with state (queued, running, needs review, done, failed); result with evidence matrix, checked citations, disagreements side by side (C9), limitations; Markdown export. A job that is "needs review" is not shown as an answer.

### P35 Change proposals `/admin/proposals` (`super_admin` only)
- **Blocks:** proposed change with full diff, the server's path and size and secret-scan results, Approve (creates a branch and pull request) and Reject. Statement: "Approving opens a pull request. CI must pass and you merge on GitHub." Never "published".

### P36 Kill switch `/admin/kill-switch` (`super_admin` only)
- **Blocks:** current state; when it changed; effect described in one sentence. State change is made server-side; copy never implies the browser can bypass it.

---

## 4. Which journey touches which spec

See table in `information-architecture.md` section 7. Every journey ends at P08, P18, P19 or P22 (sources and caveats), with the release version.

## 5. Limitations and what I could not verify

- No user research; no prototype; no assistive-technology test. Page order and copy are hypotheses.
- No layer, release or tract value exists yet, so layer names, release ids and the list of available layers are placeholders.
- Evidence statements are quoted from Round A interviews, which are design proposals; the evidence-librarian and methodology-auditor have not yet reviewed them for screen use.
- `cdc-places-methodology` is marked unverified in the bibliography; any screen text relying on it waits for verification.
- Apple HIG is native-app guidance; web equivalents are my interpretation. Only the "What's New in WCAG 2.2" page was read.
- Visual treatment of badges, strips, sheets and the tab bar is Sable's; scientific wording is each scientist's.
- Round C revision: I read Quinn's review and my review of Sable, plus section 5.2 and 7 of `design/visualization-standards.md`. I did not re-fetch Apple HIG or WCAG, and I did not see Sable's reply, so the 1.3 strings are unconfirmed by Sable. Page size (50), the stale intervals and the session-expiry lead time are open values, not tested.

---

## 6. Revision record (Step 10, Round C, one revision round, 2026-12-10)

Findings are Quinn's W-1 to W-16 (`docs/product/reviews/quinn-reviews-wren-and-sable.md` Part 1) and my own F1 and F5 (`docs/product/reviews/wren-reviews-sable.md`). Edits are in this file and in `information-architecture.md` (IA).

| Id | Change, or reason not changed |
|---|---|
| W-1 | **Changed.** P05 reordered: title, caveat strip, sources link, text summary, "View as table" link and download, search, layer picker, legend, overlay (pending), map. One order for phone and desktop; desktop may lay out in columns but reading and focus order stay the same. IA skip link now lands on the table link. |
| W-2 | **Changed, with one open item.** New shared table 1.3 (state, trigger rule, legend text, table text, aria text). It uses Sable's states and legend texts from `visualization-standards.md` 5.2 verbatim. "Insufficient data" and "hatched" removed from P05, P06, P07, P11 and S-missing. Open: Sable has not confirmed the strings; the statistician sets thresholds; Quinn aligns A11Y-1 ("missing") to these names. I added the counts line above the map and table (answers Quinn S-13 for my files). |
| W-3 | **Changed (marked pending).** P05 block 9 is "pending Sable's encoding; not specified, not built, not testable". Constraints stated: no blended colour; small multiples preferred; pattern-on-fill alternative; five labels once per layer. J3 step 1 in the IA marked pending with a fallback (switch layers, read the table). |
| W-4 | **Changed.** P06 is paginated with a county filter, "Showing rows a to b of n", no virtualisation in Release 1. If a later release virtualises, `aria-rowcount` and `aria-rowindex` are mandatory. C6 updated. Page size 50 is my proposal, untested. I did not verify the tract count. |
| W-5 | **Changed and routed.** The current rule is stated in P06 and IA J3 step 4 and open question 2: sort allowed on tract id, name, county and one exposure or land-cover column with rank bands; not offered on health outcomes or composites, shown as plain-text headers with a stated reason, not a disabled control (so no `aria-disabled`). **Routed to the methodology-auditor** (with the environmental-epidemiologist): is sorting by LST acceptable at all? Quinn changes S4 to match the ruling. |
| W-6 | **Changed, with open values.** New 1.2.1: no background polling in Release 1; fetch on load and on "Check again"; "Last checked `<time>`"; live region in the DOM at load; polite announcement only when a user-triggered check changes the result; nothing announced on load. If polling is added later it needs a new decision with interval, Pause, debounce and Quinn's review. **Not settled:** the S-stale interval is `<N> minutes` per feed. I cannot set it without the NWS update cadence; it goes to the heat-stress-scientist and netlify-engineer. |
| W-7 | **Changed.** S-error moves focus and uses `role="alert"` only when the user's action caused the failure; a background failure is an inline polite status with a summary link, no focus move. |
| W-8 | **Changed.** One exact-string table in 1.2.1 (active, none, cannot check online, cannot check offline, never checked). "Alerts unavailable" and "Can't check now; last received" retired in both files. Back-online notice added to S-offline ("You are back online. Updating." then "Updated `<time>`"), persistent text (A11Y-44). |
| W-9 | **Changed.** New rule 1.4: focus to the `h1` and document title updated on every route change; focus returns to the trigger after a sheet closes. Referenced from P01, P05 and P06. |
| W-10 | **No change to my files; agreed.** The IA already says copy citation, DOI and download with provenance until the workspace exists (J2 step 7, P32). Quinn re-scopes her export task. |
| W-11 | **Changed (deferred).** P29 and IA section 5 no longer name a method. They state the criteria any method must meet and mark the choice as Sol's (supabase-auth-engineer). Wren and Quinn align to Sol's decision. |
| W-12 | **No change; agreed.** I follow ADR-0017 (`super_admin`, `editor`, `viewer`). Quinn fixes `researcher` in her files. The role decision stays with the owner (IA decision 1). |
| W-13 | **Changed.** IA breadcrumbs now follow one hierarchy each: "Atlas > Tract 12086000107" and "Atlas > Layers > `<layer>`". |
| W-14 | **Changed.** Footer has a complete list of 13 links (11 transparency pages plus Help and GitHub). The phone Menu lists the same 11. Page count corrected. |
| W-15 | **Changed.** IA 3.1: the Climate tab accessible name becomes "Climate, active official heat alert", the badge has an icon, and the alert strip is text at the head of Climate > Now. Quinn asked me to confirm "no install banner is deliberate": yes, deliberate; install lives in Help and the Menu. |
| W-16 | **Changed.** P29 adds the session-expiry rule (A11Y-45): warning with "Stay signed in", no unextendable countdown, work preserved. The lead time is Sol's value. |
| F1 (own review of Sable) | **Changed.** C4 now lists exactly the eight data types in scientific-uncertainty.md line 11, with a separate Measured/Modelled + place tag (line 27) that is not a ninth type. NWS alerts and HeatRisk edge case recorded and routed to the methodology-auditor. Sable still needs to adopt the eight chips and the separate tag. |
| F5 (own review of Sable) | **Changed.** Same as W-1: text summary first, table link before the map, no inline table on Atlas (P06 stays a separate page). I have not read design-review section 4, which Sable cites for "table first". |

### Follow-up revision (Step 10 follow-up, 2026-12-10, after Quinn's re-review `docs/qa/round-c-rereview-2026-12-10.md`)

| Id | Change |
|---|---|
| W-3, R-4 | **Changed.** P05 block 9 "pending" removed; Sable's two small-multiple maps adopted (standards 7.13, visual-direction 6.12). Focus order, keyboard ownership, single live region for synchronised selection and 320 px stacking specified as my proposal; Sable's parallel revision prevails on any difference. "High on both" is a P06 table filter (P06 text to add when the filter is built). |
| R-2 | **Changed.** 1.3 legend text for Suppressed and No data now Sable's strings verbatim ("Grey with hatch: ...", "Plain grey: no data"). Sable still confirms in one commit. |
| R-3 | **Kept my rule, with reasons** (1.3): counts follow layer and place filter, not view. Sable's "In this view" is reworded. Open if Quinn or Sable shows an "in view" need. |
| R-5 | **Noted.** Reasons come from a closed statistician-owned list; not written by me. |
| Red-team item 7 | **Changed.** On-screen "verified sources" replaced by "citation metadata verified; findings not checked" (P27, P28). Every P28 record shows the same line. |
| Zoom cap | **Confirmed** as a presentation choice: MapLibre `maxZoom` 12, fallback 11 (Juno's unverified figures, T5 decides); note "Tract averages are not shown at finer scales." added to P05. |
| R-6 | W-5 left as is, awaiting the methodology-auditor. A11Y-49 (Sol) and Quinn's own items not mine. |

### Methodology-auditor rulings applied (`docs/research/audits/step10-rulings-2026-12-10.md`, 2026-12-10)

| Ruling | Change |
|---|---|
| 1 (W-5, sort by LST) | **Changed; my earlier rule is withdrawn.** P06 sort rule rewritten (1a-1i): default order tract id; no LST sort until D15c, V6 and V7, never on a snapshot layer; plain-text header with the fixed `aria-describedby` note; bands from simulated rank distributions, never interval overlap; no rank numbers; fixed sorted-view note; non-normal rows grouped after banded rows; downloads carry band, method and note. P07 block 7 follows 1j ("Not ranked: `<reason>`"). P05 layer rules: snapshot maps use fixed degC class breaks, never quantiles (1k; Sable sets values). Quinn's S4 restated (1l). IA J3 step 4, its misled-row, J4 step 4(c) and open question 2 updated. |
| 2 (HeatRisk, alerts) | **Changed; F1 edge case closed.** C4 and P02: HeatRisk gets the Forecast chip, `experimental` badge, "index score" metric, issuer "NWS with CDC", uncertainty "not quantified". Alert strip has no chip and no hazard number. No ninth data type. Still open (not mine): the fixed "no alert does not mean safe" line under "No active alerts" (red-team item 1). |
| 3 (grade wording) | **Changed.** C4(c), P14 and IA use "Certainty of evidence". Sable fixes visual-direction 6.4 (ruling 3 items 1-4). P08, P14, P15, P16, P27, P28 and the P19 grading line now all say "Certainty of evidence"; only the internal `<grade>` placeholder remains. |

### Remaining disagreement and open items

- **Quinn S-13 wording:** settled in the follow-up above (layer and place counts, not "in view").
- **Sort by LST:** settled by ruling 1. I still hold that the ban removes the planner's main task (J3 step 4); the county filter, state counts and visible values serve it without an order. I would change my mind only on the auditor's stated conditions (a V6 result showing stable bands, or D15c decided).
- **Overlay:** closed in the follow-up (two small-multiple maps).
- **Values I could not set:** stale intervals, table page size, session warning lead time, trigger thresholds for the data states.
- **Owner or other agents:** sign-in method (Sol); D15c (owner); band method and thresholds (Theo); Sable confirms the 1.3 legend strings and adopts eight chips.
