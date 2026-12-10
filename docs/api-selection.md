# Step 2: Idea and API selection

Selected from the Vibe Coding API Directory (https://mcp-api.netlify.app, card data read 2026-12-10, 4,142 cards).
Each "Directory card" column quotes that card's own access note. "Live check" is what our research
agents actually saw when they called the API on 2026-12-10 (details in `docs/research/api-inventory.md`).

## The idea

**Climate Resilience and Urban Heat Intelligence Observatory**: an installable research platform
(PWA on Netlify) investigating urban heat, climate change, environmental inequality and
evidence-based adaptation. Pilot region: Miami-Dade, Broward and Palm Beach counties, Florida.

**Primary research question:** How do climate change, urban development, environmental conditions
and socioeconomic inequalities interact to produce unequal heat exposure and health risks, and which
scientifically supported interventions most effectively improve urban resilience?

## Picks from the directory

| Directory card | Category | Directory card says | Live check 2026-12-10 | Role in the Observatory |
|---|---|---|---|---|
| **Open-Meteo** (top pick) | Weather & Science | Free for non-commercial use, no key | Forecast and Historical (ERA5) returned Miami data; Climate (CMIP6) API returned HTTP 429 daily limit from the shared IP | Current conditions, apparent temperature, 1991–2020 vs recent reanalysis, CMIP6 projection ranges. Primary API, as in Beach Day. |
| **National Weather Service** (top pick) | Weather & Science | Free, no key (US only) | Worked; 403 without a User-Agent header. Office MFL, zone FLZ173 | Official heat alerts ("Extreme Heat", renamed from "Excessive Heat" in 2025) and forecasts. |
| **US Census API** (top pick) | Government & Public Data | Free with key | Metadata works keyless; every data query now redirects to `missing_key.html` | ACS 5-year income, age, housing, household data by tract. **Needs a free key.** |
| **Data.gov** (top pick) | Government & Public Data | Free with key | Not yet called | One api.data.gov key for federal APIs, including NASA and NREL. |
| **NASA APIs** (top pick) | Weather & Science | Free; DEMO_KEY works | The card covers api.nasa.gov; we use **NASA POWER** (power.larc.nasa.gov), which is keyless and worked | Long-term daily temperature, humidity and solar radiation as an independent check on ERA5. |
| **EPA** | Government & Public Data | Catalog listing | EJScreen removed 2025-02-05, CEJST removed 2025-01-21/22; survive only as unofficial archives | Air quality (AQS, AirNow need keys). Archived EJ indicators shown only as frozen, flagged context. |
| **OpenAQ** | Weather & Science | Free tier, key | Not yet called | Air-quality cross-check (heat and ozone co-occur). Optional. |
| **Socrata** | News & Knowledge | Free tier | data.cdc.gov worked keyless | Delivery API for **CDC PLACES** (2025 tract release `cwsq-ngmh`: 698 Miami-Dade, 415 Broward, 364 Palm Beach tracts). |
| **Crossref Metadata Search** | News & Knowledge | Free, no key | Worked | Citation verification (`scripts/verify_citations.py`). |
| **CORE** / **arXiv** | Weather & Science | Free tier / free | Not used yet | Open-access full text where licensing allows. Optional. |
| **USGS Water Services** | Weather & Science | Free, no key | Not yet called | Later expansion to compound flooding and groundwater. Optional. |
| **Open Topo Data** | Maps & Location | Free, no key | Not yet called | Elevation for flood and heat context. Optional. |
| **OpenStreetMap Nominatim** | Maps & Location | Free; about 1 request/second | Not yet called | "Find my area" address lookup, server-side and cached. |
| **Claude API (Anthropic)** (top pick) | AI & LLMs | Prepaid credits, billed per token | Docs read (platform.claude.com) | Powers the Agents page. Key lives only in Netlify. |
| **Supabase** (top pick) | Databases & Backend | Free plan, 2 projects; pauses when idle | Docs read | Login (email and Google), roles, research workspace, job queue, PostGIS. |
| **Netlify** (top pick) | Hosting & Dev Tools | Free plan | Docs read: 300 credits/month hard cap | Hosting and functions. |
| **GitHub REST API** (top pick) | Productivity | Free; token for writing | Docs read | Agent change proposals open pull requests; CI runs the data pipeline. |

## Sources not in the directory that the research requires

Found and checked by the data-sources agent; see `docs/research/dataset-register.csv`.

- **OpenAlex, Europe PMC, PubMed:** literature discovery (OpenAlex works keyless on a small daily budget; a free key raises it).
- **NOAA NCEI:** station records (Access Data Service keyless and working; Climate Data Online v2 needs a free token).
- **Landsat Collection 2 Level-2 via Microsoft Planetary Computer STAC:** satellite surface temperature; search works keyless.
- **MRLC Annual NLCD and USFS tree canopy:** land cover, impervious surface and canopy.
- **CDC/ATSDR Social Vulnerability Index, FEMA National Risk Index:** official vulnerability and hazard indices.
- **Census TIGER/Line:** tract boundaries.

## Keys you will need (store only in Netlify or GitHub secrets, never in code)

| Key | Where to get it | Needed for |
|---|---|---|
| `CENSUS_API_KEY` | api.census.gov/data/key_signup.html | ACS data (required) |
| `ANTHROPIC_API_KEY` | console.anthropic.com | Agents page |
| `GITHUB_TOKEN` | github.com/settings/personal-access-tokens | Agent pull requests |
| `NOAA_CDO_TOKEN` | ncdc.noaa.gov/cdo-web/token | Optional station queries |
| `OPENALEX_API_KEY` | openalex.org | Optional, higher literature budget |
| `DATA_GOV_API_KEY` | api.data.gov/signup | Optional federal APIs |

## The two rules every agent inherits from this choice

1. Satellite land surface temperature is not the air temperature people feel; ERA5 grid values are not station readings. On 1–7 July 2024 ERA5 daily highs ran about 2 °C below the Miami airport station.
2. CDC PLACES tract values are model estimates of populations, not measurements of individuals, and CDC warns against using them to evaluate programmes.
