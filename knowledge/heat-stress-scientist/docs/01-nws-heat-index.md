---
title: The NWS heat index (Rothfusz regression with adjustments), its range of validity and alternatives
agent: heat-stress-scientist
sources:
  - {url: "https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml", retrieved: "2026-12-10", institution: "NOAA/NWS Weather Prediction Center (read via Firecrawl; page last modified 12 May 2022)"}
  - {id: "steadman1979-sultriness"}
  - {id: "anderson2013-heat-index-methods"}
  - {id: "lu2022-extended-heat-index"}
  - {id: "romps2022-heatwaves-underestimated"}
  - {id: "davis2016-humidity-primer"}
summary: Exact NWS algorithm as published by WPC, the ambiguity in its branch rule, where the polynomial is invalid, and why the extended heat index is needed in severe humid heat.
related: [knowledge/heat-stress-scientist/examples/nws_heat_index.py, docs/research/atmospheric-science.md, .claude/skills/heat-stress-metrics/SKILL.md]
---

# NWS heat index

## The algorithm (from the WPC page, read 2026-12-10)

Inputs: T in deg F, RH in percent. Output: heat index (HI), "an apparent temperature in degrees F".

1. **Simple formula** (for HI below about 80 F, consistent with Steadman):
   `HI = 0.5 * {T + 61.0 + [(T-68.0)*1.2] + (RH*0.094)}`
2. **Rule**: "the simple formula is computed first and the result averaged with the temperature. If this heat index value is
   80 degrees F or higher, the full regression equation along with any adjustment ... is applied."
3. **Rothfusz regression** (NWS Technical Attachment SR 90-23, 1990):
   `HI = -42.379 + 2.04901523*T + 10.14333127*RH - .22475541*T*RH - .00683783*T*T - .05481717*RH*RH + .00122874*T*T*RH + .00085282*T*RH*RH - .00000199*T*T*RH*RH`
4. **Low-humidity adjustment** (RH < 13% and 80 <= T <= 112 F), subtracted:
   `[(13-RH)/4]*SQRT{[17-ABS(T-95.)]/17}`
5. **High-humidity adjustment** (RH > 85% and 80 <= T <= 87 F), added: `[(RH-85)/10] * [(87-T)/5]`
6. The page states the regression "is not valid for extreme temperature and relative humidity conditions beyond the range of
   data considered by Steadman". It gives **no numeric bounds** and **no error statistic** for the regression.

## Ambiguity we found

Step 2 can be read two ways: test `0.5*(simple + T) >= 80` (reading A, the literal text) or test `simple >= 80` (reading B,
treating the 0.5 in the simple formula as the averaging). Our implementation computes both; in a grid of T 76-84 F and RH 0-100%
they disagreed in 11 cases by up to 2.15 F (examples/nws_heat_index.output.txt). The disagreement is confined to HI near 80 F,
well below Miami advisory criteria, but a published layer must state which reading it uses. Which reading NWS operational code
uses is **unverified** (open-questions.md).

## Validity and alternatives

- Steadman's apparent temperature models a reference adult walking in shade; the HI is a fit to it [steadman1979-sultriness].
- 21 heat index algorithms mostly agree in normal ranges; some are problematic in certain conditions; Anderson et al. provide an
  open-source R implementation of the NWS algorithm [anderson2013-heat-index-methods].
- Steadman's model is undefined in very hot-humid air (at 80% RH, defined only for 59-88 F); the **extended heat index** defines
  it everywhere [lu2022-extended-heat-index]. The NWS polynomial underestimates by up to 10 C (20 F) in severe US heat waves
  [romps2022-heatwaves-underestimated].
- Compute from simultaneous T and RH (hourly). Do not average RH over a day first; RH follows the diurnal temperature cycle and
  mass-based humidity (dew point) is preferred for storage [davis2016-humidity-primer].

## Unit traps (repo evidence)

- api.weather.gov hourly forecasts report `temperature` in degF and `dewpoint` in degC within the same object; convert per field
  (heat-stress-metrics skill step 8).
- Open-Meteo `apparent_temperature` is not the NWS heat index; its formula was not confirmed (climate-science.md caveat 4).

## How this applies to the Observatory

- The app's heat index layer uses this algorithm (reading stated) for HI up to where the polynomial is valid, and flags or
  switches to the extended heat index beyond (decision pending: open-questions.md).
- Labels: "Heat index (NWS Rothfusz regression with adjustments, shade, reference adult)", data type, place, hours, uncertainty.
- Unit tests: examples/nws_heat_index.py test table plus a comparison against NWS-reported values for a few station-days
  (heat-stress-metrics skill "Validate"; not done yet).
