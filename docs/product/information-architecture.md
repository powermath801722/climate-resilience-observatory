# Information architecture: Climate Resilience and Urban Heat Intelligence Observatory

Author: Wren (ux-designer-apple-hig). Date: 2026-12-10. Step 10, Round C. Status: **design proposal, untested with users**.
No app exists. No journey has been tested with residents, students, researchers, planners or assistive-technology users
(`knowledge/ux-designer-apple-hig/limitations.md`). Every journey below is a hypothesis.

Companion file: `docs/product/page-specs.md` (one spec per page, shared components and states).
Not decided here: visual styling (Sable), scientific wording (the owning scientists; the methodology-auditor reviews every
on-screen claim). Any quoted screen text is marked **[WORDING]** and is a placeholder for those owners.

Sources used: `docs/BUILD-PLAN.md` 12A and 12B; `docs/research/scientific-uncertainty.md`; ADR-0017; Round A interviews in
`docs/research/interviews/round-a/`; Apple HIG pages on tab bars, searching, charting data and accessibility (fetched
2026-12-10 into `knowledge/ux-designer-apple-hig/docs/01-hig-navigation-search-and-charts.md`); W3C "What's New in WCAG 2.2"
(`docs/02-wcag22-criteria-for-flows.md`). I did not re-fetch those pages for this task.

---

## 1. Design rules that drive every decision

1. **Question, then source, then caveat.** Every journey runs: question in the user's words, the view that can honestly answer
   it, the five labels, uncertainty beside the number, what this cannot tell you, sources and caveats, reproduce or export.
   A page that cannot reach "sources and caveats" in two steps is not ready for review.
2. **Five labels on every number** (metric, data type, place and scale, time, uncertainty), as visible text beside the
   number, never in a tooltip (scientific-uncertainty.md section 1). "Not quantified" is allowed; a blank is not.
3. **The map is never the only way in** (ADR-0003). Every map finding has a table row and a text summary.
4. **Public first.** Signed-out visitors read all published research and data pages (BUILD-PLAN auth prompt). Sign-in adds
   features; it never gates reading.
5. **Tabs never disappear.** Offline, empty, or no-data states explain themselves; they do not hide or disable a tab
   (HIG tab bars).
6. **Refuse by design, not by apology.** The interface has no control that produces a forbidden statement: no "my home" search
   result, no sort that makes a neighbourhood health league table, no single risk colour, no single-model "forecast".
7. **Role gating is invisible-by-default and server-enforced.** Navigation hides what a role cannot use, but hiding is not
   security; the server checks an explicit allow-set per route (ADR-0017).

## 2. Site map

Five primary sections (tabs), one utility menu, one help entry, account. Route paths are proposals for the build.

```
/                         Home: "Start with a question" (not a tab; logo target)
|
+-- /climate              TAB 1  Climate        (module 1: climate dashboard)
|     /climate            Now: NWS alerts, forecast, current conditions   [observation / forecast]
|     /climate/past       Past: 1991-2020 baseline vs recent years, hot nights   [station / reanalysis]
|     /climate/future     Future: CMIP6 projection ranges                 [projection]
|
+-- /atlas                TAB 2  Atlas          (module 2: urban heat atlas)
|     /atlas              Map + layer picker + place search
|     /atlas/table        Same data as a sortable table (full parity with the map)
|     /atlas/tract/:geoid Tract details panel as a page (shareable; never a typed address)
|     /atlas/layers/:id   "About this layer": the sources-and-caveats page for one layer
|
+-- /explore              TAB 3  Explore        (module 3: inequality and health explorer)
|     /explore            Choose a question; compare two indicators (scatter) or see one distribution
|     /explore/groups     Exposure by group (population-weighted comparison)   [pending owner decision, section 9]
|     /explore/method     Method warnings in full (reached from every chart)
|
+-- /adapt                TAB 4  Adapt          (module 4: adaptation lab)
|     /adapt              Seven interventions as cards, each with certainty of evidence
|     /adapt/:id          One intervention: mechanism, evidence, effect ranges, costs, trade-offs, uncertainty
|     /adapt/compare      Side-by-side comparison (2 to 3 interventions)
|
+-- /evidence             TAB 5  Evidence       (module 5: evidence library)
|     /evidence           Search + filters (division, year, design, evidence class, geography)
|     /evidence/:sourceId One record: metadata, DOI link, findings, limitations, certainty of evidence
|
+-- Menu: About and methods     (module 6: transparency pages; also in footer)
|     /about                      About
|     /about/how-it-works         How it works
|     /about/methodology          Methodology
|     /about/data-sources         Data sources (every layer, release, checksum manifest)
|     /about/governance           Research governance
|     /about/limitations          Limitations (what this site cannot tell you)
|     /about/changelog            Changelog (data and claim releases)
|     /about/resources            Resources (official docs, GitHub repo, https://mcp-api.netlify.app/ and /guide/)
|     /about/glossary             Glossary                 [addition, section 9]
|     /about/accessibility        Accessibility statement  [addition]
|     /about/privacy              Privacy: what is and is not stored   [addition; blocked on open question, section 9]
|
+-- Help (every page, same place)
|     /help                       Help and how to install (module 7: PWA), report a problem
|     /offline                    Offline fallback (module 7)
|
+-- Account
|     /sign-in  /sign-up  /reset-password  /account
|
+-- Release 2, signed in only (BUILD-PLAN 12B)
      /workspace/*      Research workspace: sources, projects, notes, export, submit     [BLOCKED: role not defined, section 5]
      /admin/agents     Agents list (super_admin only)
      /admin/agents/:name  Chat with one agent (super_admin only)
      /admin/jobs       Research jobs (super_admin only)
      /admin/proposals  Change proposals (super_admin only)
      /admin/kill-switch  Kill switch status (super_admin only)
+-- Error pages: /403 (permission), 404, 500
```

Page count: 5 tab sections plus Home, 11 transparency pages (the eight original plus Glossary, Accessibility, Privacy), Help and Offline, account pages, 6 Release 2 pages, 3 error pages.
`docs/product/page-specs.md` has one spec per page; repeated sub-routes share a spec where noted.

### Why these five tabs

| Decision | Reason | What would change my mind |
|---|---|---|
| Five tabs mapped to the five analytical modules (Climate, Atlas, Explore, Adapt, Evidence). | HIG: five or fewer, no "More". Each tab is a different question: "what is the climate doing", "where is it hot", "who is affected unequally", "what can be done", "what do we know". | A comprehension test where residents cannot find "Is there a heat alert today" (open question 6). |
| **NWS alerts live at the top of Climate > Now, not in their own tab.** Home also shows a one-line alert strip. This resolves `knowledge/ux-designer-apple-hig/open-questions.md` item 3 provisionally. | A dedicated Alerts tab would suggest the Observatory is a warning system. It is a research platform. The alert is an official NWS product shown with its issuer and expiry, and the badge on the Climate tab appears only for an active official heat product (HIG: badges for critical information only). | Heat-stress-scientist or residents' tests showing alerts are missed. Then reinstate as a tab and drop Explore into the menu. |
| **Methods is not a tab** (I changed my own earlier proposal in `knowledge/.../methods/02-information-architecture.md`). Transparency pages sit under a labelled "About and methods" menu button, the footer, and a fixed "Sources and caveats" link on every page. | Seven modules plus transparency do not fit five tabs without a "More" tab, which HIG discourages. Tab-bar slots are better spent on the four research questions plus evidence. | If testing shows researchers cannot find Methodology, promote "Methods" to a sixth desktop-only nav item; phone keeps the menu. Quinn and Sable to weigh in. |
| Evidence is a tab, not a footer page. | It is a module with its own search and records, and it is the destination of every claim's "Certainty of evidence" link. | None foreseen. |
| Explore and Adapt are separate tabs. | Explore describes unequal exposure (associations). Adapt describes interventions (measured versus modelled). Mixing them invites "these tracts need N trees". | None foreseen. |

## 3. Navigation

### 3.1 Phone (width under 600 CSS px; portrait)

- **Bottom tab bar, 5 items, always visible** (except under a modal): Climate, Atlas, Explore, Adapt, Evidence. Labels under icons,
  one word each. Targets at least 44 CSS px high (WCAG 2.5.8 minimum is 24; HIG-aligned target is the design standard).
- **Top bar, fixed order on every page including offline and error pages (WCAG 3.2.6 Consistent Help):**
  back (on deep pages) | page title | Help (?) | Menu.
  - **Tab badge:** the Climate tab shows a badge only for an active official heat product. The badge is never the only signal: the tab's accessible name becomes "Climate, active official heat alert", the badge carries an icon (not colour alone), and Climate > Now opens with the alert strip in text (1.4.1).
  - **Menu** opens a sheet: About and methods (list of the eleven transparency pages, same list as the footer), Install the app, Sign in or Account,
    Agents (only for `super_admin`). The sheet is a labelled dialog with a visible Close button; focus returns to the Menu
    button on close.
- **Search:** one place-search field at the top of Atlas ("Search places in Miami-Dade, Broward, Palm Beach"); one library
  search at the top of Evidence. No global search in Release 1 (see open question 7). Each search states its scope.
- **Sheets** (tract details, layer picker) cover at most half the screen by default and move when focus would be hidden behind
  them (WCAG 2.4.11). They have a Close button and the Escape key; swipe-to-dismiss is an extra, never the only way.
- **Footer:** at the end of every scroll, the same 13 links (the list in section 3.2). The Menu is the primary phone route;
  the footer is the BUILD-PLAN requirement and the no-JavaScript route.

### 3.2 Desktop and tablet (600 CSS px and wider)

- **Top navigation bar** with the same five sections in the same order. On tablet a sidebar is permitted by HIG for complex
  hierarchies; Sable decides the visual form. The *content and order* do not change between phone and desktop.
- **Utility group at the right**, fixed order: Help | About and methods | Sign in (or account name).
- **Breadcrumbs on deep pages** (tract, layer, intervention, evidence record). Each follows one hierarchy only, for example
  Atlas > Tract 12086000107, or Atlas > Layers > Land surface temperature (the layer page is `/atlas/layers/:id`, not a child of a tract;
  the tract sheet links to it). Landmarks: banner, navigation (labelled "Primary" and "Footer"), main, contentinfo.
- **Skip link** as the first focusable element, to `main`. A second skip link on Atlas, to the "View as table" link, which sits before the map in reading order (page-specs P05).
- **Footer, the complete list (13 links):** About, How it works, Methodology, Data sources, Governance, Limitations, Changelog,
  Resources, Glossary, Accessibility, Privacy (the 11 transparency pages), plus Help and GitHub (opens another site). Quinn's crawl test uses this list.

### 3.3 Cross-links (each reachable in at most two steps)

| From | To |
|---|---|
| Any number or legend entry | its five labels, then "About this layer" or the evidence record |
| Atlas legend or tract sheet | `/atlas/layers/:id`, and the same tract's table row |
| Table row | the tract on the map and `/atlas/tract/:geoid` |
| Explore chart | `/explore/method`, the underlying layers' "About this layer" |
| Adapt intervention | its evidence records in `/evidence`, tagged measured or modelled |
| Evidence record | the layers and Adapt cards that use it |
| Climate > Now alert strip | the official NWS product (external link, opens with a stated "leaves the Observatory" label) |
| Every page | Help (same position), "Sources and caveats" (same position, at the head of the content), Limitations |

URLs are shareable and encode section, layer, release and tract id. They never encode a typed address.

## 4. Offline and installed behaviour (module 7)

- Tabs are always present. When offline, each page shows an offline banner with the date of the cached copy.
- Cached: public pages already visited, the offline fallback, and the last-viewed data **with its date shown beside it**.
  Never cached: any authenticated response (BUILD-PLAN module 7) and any live alert.
- **Alerts offline show "Can't check alerts now", never "no alerts"** (absence of data is not an all-clear). Exact strings, refresh behaviour
  (no background polling) and the back-online notice are in `page-specs.md` 1.2 and 1.2.1.
- `/help` explains install on iOS, Android and desktop, and what works offline. Install is an action in Help and the Menu, not a tab.

## 5. Roles and what each sees

The role model is **unsettled**. BUILD-PLAN's auth prompt names `user`, `researcher`, `reviewer`, `super_admin`.
ADR-0017 (proposed) names `super_admin`, `editor`, `viewer`, states that `researcher` and `reviewer` are **not created**, and
denies any unknown role on every privileged route. I follow ADR-0017 and mark the gap for the owner (decision 1).

| Visitor | Public pages (all of sections 2 above, except Release 2) | Sign-in and account | Workspace (`/workspace/*`) | Agents, jobs, proposals, kill switch (`/admin/*`) |
|---|---|---|---|---|
| **Signed out** | read all published research and data | can sign in or sign up | not shown; URL redirects to sign-in | not shown; URL redirects to sign-in |
| **`viewer`** (signed in) | same as signed out | account page | not shown | not shown; direct URL gives `/403` |
| **`editor`** (signed in) | same as signed out | account page | **undecided**: ADR-0017 grants no workspace rights | not shown; direct URL gives `/403` |
| **`super_admin`** | same | account page | undecided | all five `/admin/*` pages, shown in the Menu |
| **Unknown or future role** | read published only | account page | not shown | `/403` (deny by default, explicit allow-set) |

Rules:

- **Published only.** Anonymous and every signed-in role see only content marked `published` (RLS, publishable key). Draft,
  unreviewed or agent-proposed content never appears in public navigation.
- **No role changes the Observatory's claims.** Signed-in users do not see "more accurate" numbers; they see additional tools.
- **Nav items for roles are rendered from the server's role answer, not from a browser-stored role.** The `/403` page says
  "You do not have access to this page" with a link to Help; it never names which role would.
- **Never cached:** authenticated pages and API responses (PWA rule); sign-out clears local state.
- **Sign-in meets WCAG 3.3.8.** The method is **Sol's (supabase-auth-engineer) decision**, not mine. My earlier draft listed email
  and password plus Google plus one-time codes; Quinn's A11Y-49 lists magic link or Google. Criteria any choice must meet: paste and
  password managers never blocked, codes and links work by paste, no puzzle or CAPTCHA, session expiry warns and can be extended
  (A11Y-45). Quinn and I align to Sol's choice. Verified by Quinn.
- **Researcher workspace (12B item 5): cannot be specified to final until the owner defines the roles** (ADR-0017 consequence).
  `docs/product/page-specs.md` P32 describes the intended flow and marks it blocked.

---

## 6. Journeys

Four journeys. Each: persona, question in their words, honest scope, numbered steps (S-number, page ids refer to
`page-specs.md`), then a table of where the person could be misled and how the design prevents it. Every journey ends at
sources and caveats with the release version. Status for all four: **illustrative; not validated with users.**
Claim rules: `docs/research/scientific-uncertainty.md`. Numbers appear only as `<value>` placeholders; I computed nothing.

### J1. Student: "What is an urban heat island, and is Miami one?"

- **Persona:** an undergraduate writing a short report; laptop, sometimes phone; screen reader possible.
- **Honest scope:** definitions; the difference between surface and air heat; what the Atlas layers show; what a trend is. Cannot:
  say Miami's urban heat island is "X degrees" for air; give a single number for "how hot is Miami".

1. **Home (P01).** Chooses "I want to learn the basics". Lands on a short guided path, not a tab. [WORDING]
2. **Glossary (P20)** entry "Urban heat island": two kinds are shown side by side, surface UHI (differences in surface
   temperature, from satellite) and canopy-layer UHI (differences in air temperature below roof level)
   (`knowledge/_shared/glossary.md`). The page states which one the Atlas shows.
3. **Atlas (P05),** starter view "Read this map": title "Land surface temperature (LST)" with the one-line caveat "surface, not
   air temperature" visible without scrolling; legend as text ranges; "What am I looking at?" opens the layer page.
4. **About this layer (P08):** reads the five labels; the "What it can and cannot tell you" lists.
5. **Climate > Past (P03):** compares a recent year to the 1991-2020 baseline. The page labels the data type (station or
   reanalysis) and the baseline, and shows one hot year beside the multi-decade record.
6. **Evidence (P27):** follows a link from a statement to its source record: design, place, certainty of evidence, limitation.
7. **Methodology (P19) and Limitations (P22):** end here with the release version, and "Copy citation" for the report.

| Where the student could be misled | How the design prevents it |
|---|---|
| Treats a hot LST map as "the temperature of Miami". | LST is named in the title, not "heat" or "temperature" alone; persistent strip "surface, not air temperature"; in Miami-Dade summer, LST was not significantly related to air temperature in one study [muse2024-miami-lst-sat]. |
| Confuses weather with climate (one hot year as "climate change"). | Past view puts a single year beside a 30-year baseline and states "one year is weather"; no attribution statement is made (scientific-uncertainty.md section 4). |
| Reads "associated with less tree cover" as "caused by". | Association wording only; chart annotations say "association" and the layer page links the method. Evidence class and certainty of evidence shown beside each claim. |
| Cites a screenshot without the baseline or release. | "Copy citation" on layer, chart and evidence pages gives plain text with release version and date; the five labels are part of the exported alt text. |
| Reads a chart through a screen reader and hears numbers with no units. | Each chart has an accessible name and description, and a data table; units are in the table header (accessibility-audit skill, step 3). |

### J2. Public-health researcher: "What does the evidence say about heat and health here, and what can I responsibly compare?"

- **Persona:** an epidemiologist or graduate researcher; desktop; wants methods, certainty of evidence, reproducibility; uses keyboard heavily.
- **Honest scope:** published heat-health studies with certainty of evidence and limits; tract context layers (PLACES, SVI) as labelled context.
  Cannot: provide a local exposure-response estimate for the three counties (none in this library), tract-level heat-health
  predictions, or tract rankings by health.

1. **Evidence (P27).** Searches "heat mortality Florida". Filters: design (time-series, case-crossover), geography, evidence
   class, year. Results show certainty of evidence per row.
2. **Evidence record (P28).** Reads design, place, metric, estimate with its interval, limitations and certainty of evidence. Sees "Not
   Florida-specific" or "Miami-Dade county estimate; method not published" where that applies (scientific-uncertainty.md
   section 4). Where studies disagree (for example cardiovascular outcomes) both positions appear side by side with the reason.
3. **No local study?** The page for "Is there a Miami-Dade exposure-response study?" states what the library holds and "no local
   study found as of release `<version>`", not silence. Links to Limitations (P22) and to Round A's open gap (data-use agreement).
4. **Explore (P11):** "Compare two indicators". Picks an LST layer and a PLACES measure. A **method warning** is part of the
   chart, not a footnote: PLACES values are modelled prevalence, partly built from demographics, so correlations with ACS
   variables are partly circular [cdc-places-methodology] (record flagged unverified in the bibliography; see limits).
5. **Method warnings (P13):** reads the full list: association not effect, area not individual (ecological fallacy
   [greenland1989-ecological]), MAUP, composite indices not probabilities of harm.
6. **Data sources (P18):** release version, source, retrieval date, licence, checksum manifest, pipeline commit.
7. **Reproduce and cite:** "Copy citation" and "Download data with provenance" (CSV including margins of error; GeoJSON for
   geometry). BibTeX and CSL-JSON export of saved references requires the researcher workspace (P32, blocked); until then the
   evidence record offers copy citation and DOI link.

| Where the researcher could be misled | How the design prevents it |
|---|---|
| Reads a tract scatter as an effect estimate. | Axis titles and the chart title carry "association"; the chart headline shows the estimate with its interval first, p-values second; method-warning chip opens P13. |
| Treats PLACES values as observed tract counts. | The value card says "Modelled prevalence (CDC PLACES 2025 release), 95% interval", with the interval beside the value. |
| Treats an SVI rank as heat risk. | SVI appears only in the vulnerability group, labelled "composite index, not a probability of harm", never combined with temperature on one colour ramp. |
| Borrows a global attributable fraction (for example the global cold-versus-heat split) as a Miami figure. | Global and multi-country estimates are tagged "multi-country" with place; a "Not a Miami-Dade figure" badge is mandatory on them. |
| Believes unreviewed claims are published. | Only `published` records render; each shows its release and review status. |
| Compares certainty across frameworks. | Every "Certainty of evidence" names its framework (GRADE-style, project rule); a source's own rating, such as the Navigation Guide, appears only in the panel as "the source's own rating, not comparable" (scientific-uncertainty.md section 5). |

### J3. City planner: "Which neighbourhoods have high surface heat and low tree canopy, and what could we do about it?"

- **Persona:** a municipal planner; desktop and tablet; needs exports, defensible wording, caveats to paste into a report.
- **Honest scope:** tract layers of LST, canopy and impervious surface, shown side by side with uncertainty, and an overlay of the
  two separate layers; intervention evidence with measured or modelled tags. Cannot: a single priority list, a vulnerability
  ranking, "plant N trees to cut temperature by Y", or intervention effects in South Florida unless a study reports them.

1. **Atlas (P05).** Selects layers Land surface temperature and Tree canopy, using the **overlay of two layers** ("high on both
   measures"). The legend shows each layer's own label and the overlay says it is two layers, not a risk score.
   **Pending:** the overlay has no visual encoding yet (Sable to design; a blended colour is not acceptable). Until then the planner switches between the two layers and reads both columns in the table.
2. **Tract sheet (P07).** Reads LST with spread and number of clear scenes, canopy fraction with its limits (modelled, tends to
   miss narrow street-tree canopy), and "Insufficient data" where under half the land pixels were valid.
3. **Context beside it.** The sheet shows displacement-pressure context next to any greening or cooling opportunity
   (research-governance.md section 8): a greening map is never shown alone.
4. **Table (P06).** Switches to the table. Default order is tract id. **There is no LST sort** on a single-summer snapshot layer, and none on any layer until owner decision D15c, V6 and V7 are in place (methodology-auditor ruling 1); the LST header is plain text with the note "Sorting is not offered for this layer: one summer of satellite data is not enough to put tracts in order." The planner narrows by the county filter and the data-state counts and reads the visible values side by side with canopy. If sorting is later offered, order is by rank band only ("Band `<k>` of `<K>`", from simulated rank distributions, no rank numbers, fixed note, tied tracts in tract-id order). Sorting is never offered on a composite, "vulnerability" or any health measure. Selects tracts.
5. **Adapt (P14, P15).** Opens "Tree canopy". Reads mechanism, evidence with certainty of evidence, effect ranges **only where studies report
   them**, each tagged measured or modelled with the place, costs only with a source, trade-offs. Notes "No South Florida
   measured effect found" where that is so.
6. **Compare (P16).** Compares tree canopy, cool roofs and shade structures side by side. The table shows certainty of evidence and tag per row,
   not a computed score or a "best option".
7. **Export (P05/P06).** "Download with provenance" gives CSV with estimate, margin of error, flags, release, data types, and a
   caveats text file, plus a citation. Ends at Data sources (P18) and Limitations (P22).

| Where the planner could be misled | How the design prevents it |
|---|---|
| Reads an overlay as "priority areas" or "risk". | Overlay legend reads "Two layers shown together. Not a risk score." No default "top N" list; no composite default (owner decision 4). |
| Reads "hottest tract" as "highest heat risk" or as air heat. | "Hottest" never appears without "surface"; LST strip persists; exposure, vulnerability and risk are separate layers and cards. |
| Reads canopy-LST association as "planting would cool this much". | The canopy layer page says land-cover associations are not intervention effects; any local scenario is labelled "scenario" with uncertainty; Adapt shows no computed benefit for a tract. |
| Takes a modelled effect as measured. | Mandatory tag "measured" or "modelled" and the place on every effect; modelled effects never graded above low. |
| Uses a cooling-centre or warning-system claim as proven. | These cards state "no evidence of reduced deaths found in this library" where that is so (scientific-uncertainty.md section 4). |
| Ranks neighbourhoods whose estimates are not statistically different, or screenshots a "hottest tracts" list. | Default order tract id; no LST sort on a snapshot or ungated layer; where offered, bands only (never interval overlap), no rank numbers, fixed note ("Tracts in the same band cannot be told apart"); health-outcome headers are plain text with a stated reason. |
| Exports numbers and loses the caveats. | Export always bundles the caveats and labels; there is no "numbers only" option. |

### J4. Curious resident: "Why does my neighbourhood look hot on the map? Is it dangerous to live here?"

- **Persona:** a Miami-Dade resident; phone; not a scientist; may use large text or VoiceOver; may be outdoors, in glare.
- **Honest scope:** what the layer measures (surface temperature on clear late-morning summer days), how this tract compares,
  what land features are associated with hotter surfaces, how uncertain it is, and where to get today's official heat information.
  Cannot: air temperature at home, personal risk, or cause. Builds on `knowledge/.../resident-hot-neighbourhood-journey.md`.

1. **Home (P01).** Taps "Look up my area". The search page says what happens to what is typed (privacy line, owner decision 2).
2. **Atlas (P05) place search.** Enters a street or place. Result: "Showing the census tract that contains this place". Never
   "your home". Result announced to screen readers.
3. **See colour.** Tract is outlined (not only recoloured). Title: "Land surface temperature (LST): how hot surfaces get on clear
   summer mornings"; caveat strip "Surface, not air temperature" above the map. [WORDING]
4. **Tract sheet (P07), "Why does this area look hot?"** (a) what LST is; (b) the value with spread and number of clear scenes;
   (c) no rank number; a band only where the layer has passed the gate, otherwise "Not ranked: `<reason>`"; (d) "Across US cities, hotter surfaces are associated with more built-up land and less
   vegetation" [benz2021-surface-heat-race-class]; (e) the tract's impervious and canopy share if loaded.
5. **"Is it dangerous?" box.** A separate block, not part of the map: "This map does not measure the air temperature you feel
   or your personal risk" with the Miami-Dade study sentence [muse2024-miami-lst-sat] and a link to Climate > Now for official
   NWS alerts. Heat-emergency line [WORDING by heat-stress-scientist].
6. **Climate > Now (P02).** Reads alerts for the forecast zone with issuer and expiry; if the feed failed: "Can't check alerts now." with the time last checked (exact strings in `page-specs.md` 1.2.1).
7. **Sources and caveats (P08).** "Where does this come from?" opens the layer page; five labels in plain language, then technical
   detail collapsed.
8. **Non-map path.** "Table" button shows the tract with its text summary pinned at the top (P06).
9. **Share.** The link encodes layer, release and tract id, not the typed place.

| Where the resident could be misled | How the design prevents it |
|---|---|
| "The darkest colour means my home is the hottest and most dangerous." | Calm sequential palette (Sable), no warning icons on measurements; the caveat strip and "what this shows" line are above the fold; "is it dangerous?" is a separate box. |
| "The map shows the temperature where I live." | Always "land surface temperature"; "area, not individual" line: "This is about the area, not about you or your household." [WORDING] |
| "No alerts shown, so I am safe." | Distinct states: "No active NWS heat alerts as of `<time>`" versus "Can't check alerts now". Offline never shows "none". |
| "My tract is red, so I will get ill." | No individual statement anywhere; no tract health prediction; no PLACES-times-temperature figure; context shown as context. |
| "The map is wrong, my street is cooler." | Plain statement of resolution and limits: surfaces averaged over the tract; the neighbourhood can differ from the tract average [WORDING]. |
| Cannot use the map (screen reader, WebGL failure, glare). | Table with the same data; text summary; large text reflow at 320 CSS px; targets 44 px. |
| Shares a link containing their address. | Link encodes tract and layer only; copy says so. |

---

## 7. Where each journey passes through the pages

| Page | J1 Student | J2 Researcher | J3 Planner | J4 Resident |
|---|:-:|:-:|:-:|:-:|
| P01 Home | 1 | | | 1 |
| P02 Climate Now | | | | 6 |
| P03 Climate Past | 5 | | | |
| P05 Atlas | 3 | | 1, 7 | 2, 3 |
| P06 Atlas table | | | 4 | 8 |
| P07 Tract details | | | 2, 3 | 4, 5 |
| P08 About this layer | 4 | | | 7 |
| P11 Explore | | 4 | | |
| P13 Method warnings | | 5 | | |
| P14 to P16 Adapt | | | 5, 6 | |
| P18 Data sources | | 6 | 7 | |
| P19 Methodology / P22 Limitations | 7 | 5, 7 | 7 | |
| P20 Glossary | 2 | | | |
| P27, P28 Evidence | 6 | 1 to 3 | | |

## 8. Accessibility requirements that shape the IA (details in each page spec)

- WCAG 2.2 AA is the bar; automated checks cover only part, so Quinn's audit includes keyboard and screen-reader passes.
  Nothing in this document has been tested; no VoiceOver, TalkBack or NVDA pass has happened.
- **2.4.11** sheets and sticky bars never hide the focused element; **2.5.7** every map drag has buttons, and the table is the
  full alternative; **2.5.8** targets 24 px minimum, 44 px designed; **3.2.6** Help in the same place on every page, including
  offline and error pages; **3.3.7** a searched place and chosen layers carry from Atlas to Table to Export without re-entry;
  **3.3.8** authentication needs no memory test.
- Caveats and errors never auto-dismiss; no time-limited UI. Reduced motion respected.
- Language: English only in Release 1 unless the owner decides otherwise (open question 5).

## 9. Open questions and decisions for the owner

**Decisions for the owner**

1. **Role model.** BUILD-PLAN names `user, researcher, reviewer, super_admin`; ADR-0017 creates only `super_admin, editor, viewer` and
   blocks workspace work until roles are decided. Which roles exist, and what may `editor` and `viewer` do? Until then the
   researcher workspace (P32) is unspecified beyond its intended flow.
2. **Place search and privacy.** Are typed places sent to a third-party geocoder, stored, or logged (including Netlify logs)?
   Wren needs the answer to write the privacy line. Security-engineer and netlify-engineer decide; recommended default:
   not stored, and the search result says so. Blocks P09 privacy copy and J4 step 1.
3. **Alerts as a tab or a section.** I recommend section (Climate > Now plus a Home strip). Confirm, or reinstate a tab.
4. **Composite views.** Whether any composite (vulnerability, risk) view is shown at all (EJ researcher decision 1). My IA works
   without one: overlays are two separate layers. If a composite is allowed, it appears only on `/explore/groups` with weight
   spread and survey error, never on the Atlas default.
5. **Exposure by group (`/explore/groups`).** Population-weighted comparison by income fifth, and race and ethnicity as a
   stratifier (EJ researcher decision 2; statistician decision 1: within-county or pooled headline). The page ships only after
   those are decided and Ingrid reviews the wording.
6. **Languages.** Spanish and Haitian Creole are widely spoken in the pilot counties (not verified in this project; the ACS tables
   are on the evidence librarian's list). Release 1 English only, or translated key pages? Recommended: decide before Sable's type scale.
7. **Hot-night and projection blocks.** The climatologist says a station comparison is a precondition for any published
   hot-night figure and that no multi-model projection range exists yet. I design those blocks with a visible "Not yet
   published, and why" state and do not show a single-model figure. Confirm that this is acceptable for the first release.

**Open questions (not owner decisions)**

1. Do residents read an LST map as "my home's heat" even with the caveat? Comprehension test; Wren designs it, the owner
   approves recruiting, Quinn includes assistive-technology users. No test has run.
2. Sorting rule: **ruled** (methodology-auditor, 2026-12-10, `docs/research/audits/step10-rulings-2026-12-10.md` ruling 1). Default order tract id; no LST sort until D15c, V6 and V7, never on a single-summer snapshot; bands from simulated rank distributions, no rank numbers, fixed note; no sort on health-outcome columns. Open for others: D15c (owner), band method (Theo), canopy and impervious stability gate (statistician).
3. Exact plain-language wording for LST, association and uncertainty: remote-sensing-specialist and methodology-auditor.
4. What planners must export and under what licence (open question 6 of the knowledge folder): with data-pipeline-engineer.
5. Whether a global search is needed in Release 1 (HIG: one prominent search); today there are two scoped searches.
6. Whether Methods should be a sixth desktop navigation item (section 2 table).
7. Any bibliography record flagged unverified, such as `cdc-places-methodology`, must be checked by the evidence-librarian before it
   backs on-screen text.

## 10. Limitations of this document

- Not tested with users; no prototype exists; tab names are placeholders; navigation patterns are interpretations of Apple HIG
  (native-app guidance) for the web.
- Only "What's New in WCAG 2.2" was read; the Understanding documents for each new criterion were not.
- Round A interviews are design proposals. No real tract values, layers or releases exist; every number in the journeys is a
  `<value>` placeholder. The Round A figures were not re-computed by me.
- Library facts such as "no local exposure-response study" come from the epidemiologist's Round A answer; the evidence-librarian
  should confirm before it appears on screen.
