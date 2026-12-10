---
title: Heat index from low-cost sensors (Tier-1 gap 1) and multi-index rule for greening (gap 3)
agent: heat-stress-scientist
sources:
  - {id: "clement2023-miami-hyperlocal"}
  - {id: "davis2016-humidity-primer"}
  - {id: "lu2022-extended-heat-index"}
  - {id: "romps2022-heatwaves-underestimated"}
  - {id: "simpson2023-indices-disagree"}
  - {id: "chakraborty2022-urban-humidity"}
  - {id: "brimicombe2023-wbgt-global"}
summary: What a heat index computed from low-cost or crowdsourced sensors must record and check before it can fill the neighbourhood heat-index gap, and why any greening (canopy) heat-stress question must report the heat index plus at least one other index.
related: [docs/research/research-gaps.md, knowledge/heat-stress-scientist/methods/01-metric-spec.md, knowledge/urban-climatologist/methods/01-air-temperature-layer-campaign-design.md, .claude/skills/in-situ-sensing/SKILL.md, .claude/skills/heat-stress-metrics/SKILL.md]
---

# Heat index for gaps 1 and 3

## Gap 1: neighbourhood heat index from low-cost sensors

Tier-1 gap 1 (docs/research/research-gaps.md): no neighbourhood air-temperature or heat-index map of the pilot exists. The
only local sensor study reported +6.1 C maximum heat index over MIA, with low-cost sensors at non-random sites
[clement2023-miami-hyperlocal]. Before a sensor heat index is used:

1. **RH accuracy at high humidity.** Record the manufacturer's stated RH accuracy for each sensor model across its range,
   and specifically above 90% RH (how many pilot hours fall there is not yet measured). No sensor specification has been read for this
   project; values are unverified until the datasheet is cited. Report the share of hours above 90% RH.
2. **Propagate the RH error.** Recompute the heat index at RH plus and minus the stated accuracy and report the spread per
   hour, so the effect of RH error is shown, not assumed.
3. **Radiation shielding.** Unshielded or sunlit units read high and inflate daytime HI (in-situ-sensing skill step 3);
   record shield type and ventilation; drop or flag unshielded units, never correct them silently.
4. **Calibration and drift** against a co-located reference or station (method for statistician approval); record it.
5. **Store dew point**, not RH alone; compute HI hourly from simultaneous T and RH, never from daily-mean RH
   [davis2016-humidity-primer].
6. **Algorithm**: NWS regression with the reading stated, plus the extended heat index every hour, flagging differences
   [lu2022-extended-heat-index]; the polynomial can underestimate by up to 10 C in severe heat [romps2022-heatwaves-underestimated].
7. **Labels**: "Heat index, low-cost sensor observation (n sensors, model, shield), hours, RH-error spread".

## Gap 3: greening and humidity, always more than one index

Indices weigh temperature and humidity differently, and can reach opposite conclusions on whether urban greening (which adds
humidity) reduces heat stress [simpson2023-indices-disagree]. Vegetation's association with heat index was about one sixth of
its association with LST in European crowdsourced data [chakraborty2022-urban-humidity] (audit row 2g: very low certainty).

Rule for any canopy or greening heat-stress analysis or claim:
- Report the heat index **and** at least one other index (e.g. WBGT with its estimation method and sun/shade stated
  [brimicombe2023-wbgt-global], or UTCI with its MRT source), plus air temperature and dew point separately.
- If the indices disagree in direction, show both and call the result contested; do not pick the favourable one.
- Never quote LST cooling as heat-stress benefit.

## Limitations

- No sensor data, datasheet or RH-error propagation exists yet; this note sets requirements only.
- WBGT and UTCI need radiation and wind that most low-cost sensors do not measure; state the assumption.

## How this applies to the Observatory

Sensor heat-index layers and greening cards are blocked until these fields are filled. Reviewers: urban climatologist,
statistician, methodology auditor; urban ecologist for greening cards.
