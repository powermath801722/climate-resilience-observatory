---
title: Designing the canopy-layer air-temperature and heat-index layer (Tier-1 gap 1)
agent: urban-climatologist
sources:
  - {id: "shandas2019-ground-satellite"}
  - {id: "venter2021-crowdsourced-cuhi"}
  - {id: "meier2017-citizen-weather-stations"}
  - {id: "clement2023-miami-hyperlocal"}
  - {id: "ziter2019-canopy-impervious"}
  - {id: "stewart2012-lcz"}
  - {id: "jiang2019-amplified-uhi-heatwave"}
  - {id: "muse2024-miami-lst-sat"}
summary: Proposed design for getting street-level air temperature and humidity in the pilot - which data sources, how to stratify sites, how to time traverses, QC and what the layer may claim. All design choices are proposals for statistician and owner approval.
related: [docs/research/research-gaps.md, .claude/skills/in-situ-sensing/SKILL.md, knowledge/urban-climatologist/methods/02-traverse-detrending.md, knowledge/urban-climatologist/examples/traverse_detrend_synthetic.py]
---

# Campaign design for the air-temperature layer

STATUS: proposed design. Statistician (Theo) approves sampling and interpolation; owner approves any campaign cost or partner.

## 1. Inventory what exists before collecting anything

| Source | Use | Known issues |
|---|---|---|
| MIA, FLL, PBI (GHCN-Daily / ASOS) | Regional temporal signal; reference for detrending | Airport siting; sparse (in-situ-sensing skill) |
| Miami-Dade hyperlocal sensors 2018-2021 [clement2023-miami-hyperlocal] | Prior evidence of intra-urban HI contrast | Data availability not confirmed |
| Citizen weather stations | Dense coverage where they exist | Siting, solar loading, indoor units; density follows wealth [venter2021-crowdsourced-cuhi]; QC reference [meier2017-citizen-weather-stations] not reviewed |
| Community heat-mapping campaigns (traverse + ML) [shandas2019-ground-satellite] | Snapshot maps on hot days | South Florida coverage not verified (heat.gov unreachable) |

## 2. Stratify where to measure

- Strata: LCZ class [stewart2012-lcz] x distance to coast (sea breeze) x canopy tercile x tract income quintile.
- Require coverage in every income quintile before any spatial summary; tracts with no sensor are "no data", not cool.
- Name the reference site(s): one inland and one coastal at minimum; test the alternative (coastal references reversed UHI
  behaviour in Shanghai [jiang2019-amplified-uhi-heatwave]).

## 3. Fixed sensors (seasonal signal, night)

- Radiation-shielded, ventilated where possible, mounted at a stated height (record it), away from walls and AC exhausts.
- Co-locate every sensor model with a reference for at least a stated period before and after deployment to estimate bias and
  drift (proposed method, statistician to approve).
- Log temperature and humidity (dew point) at <= 10-minute intervals so night-time hourly metrics and HI can be computed.

## 4. Traverses (spatial detail)

- Routes cross strata, start and end at the same point (loop closure), last <= 60 min, and pass a fixed reference station.
- Timing: afternoon (~15:00-16:00), evening and pre-dawn runs; the Landsat overpass time (~11:45 EDT) only if comparing LST with air temperature (air temperature cannot validate LST).
- Detrend to a common time (methods/02). Record weather regime (sea breeze onset, cloud, rain) per run; drop runs crossed by
  storms.
- Results describe the sampled days (few, typically clear and calm), not seasonal exposure.

## 5. From points to a layer

- Prefer reporting at sensor/route-segment level with uncertainty; any interpolation or ML surface states its cross-validated
  error and is reviewed by the statistician (spatial-statistics skill).
- Compare with LST by season and time; Muse et al. found no significant summer relationship [muse2024-miami-lst-sat], so LST may
  not be used as the sole predictor in summer.

## 6. What the layer may claim

"Air temperature (or heat index), [sensor class], N sensors / N traverse runs, [dates and hours], [QC applied], uncertainty
[interval]". Never individual exposure, never seasonal typical heat from a few runs.
