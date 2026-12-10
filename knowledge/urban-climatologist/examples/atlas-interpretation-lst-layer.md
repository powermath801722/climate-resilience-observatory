# Example (illustrative): atlas interpretation text and caveats for the daytime LST layer

ILLUSTRATIVE model output. It shows the wording standard for atlas text; no layer has been released and the bracketed values
are placeholders, not findings. Obeys docs/research/scientific-uncertainty.md.

## On-screen text (plain language, about 120 words)

**What this map shows.** Land surface temperature: how hot roofs, roads, lawns and tree tops were, measured from a satellite
on clear summer mornings (Landsat 8 and 9, about 11:45 a.m., [dates]). Darker areas had hotter surfaces.

**What it does not show.** It is not the air temperature you feel, and not night-time heat. In Miami-Dade, summer surface
temperature has not been found to track air temperature closely [muse2024-miami-lst-sat]. Satellites cannot see through clouds,
so cloudy, humid days are missing.

**Why some places are hotter.** Dark, dry, unshaded surfaces absorb and store sunlight [phelan2015-uhi-remedies]; tree
canopy stays cooler at the surface [schwaab2021-urban-trees-lst] [yang2022-global-tree-cooling-efficiency]. These are
patterns, not proof that changing one feature would change temperatures by a set amount.

## Layer label (five labels)

| Label | Value |
|---|---|
| Metric | Land surface temperature (LST) |
| Data type | Satellite retrieval, Landsat 8/9 Collection 2 Level-2 ST |
| Place and scale | Tract mean and 90th percentile of 30 m pixels (native thermal 60-120 m), water excluded |
| Time | Clear-sky scenes JJA [year], ~11:43-11:55 EDT overpass, N = [n] observations per pixel |
| Uncertainty | Per-pixel ST_QA; RMSE about 2.2-2.3 K at non-urban land validation sites (Landsat 5/7) [malakar2018-landsat-lst]; 0.6-0.7 K only over water; urban and humid error not quantified; clear-pixel fraction [x]% |

## Caveats panel (required)

- Surface heat islands are typically several times larger than air-temperature heat islands [venter2021-crowdsourced-cuhi].
- Tract values describe areas, not any resident's exposure.
- Air-temperature and heat-index layers are pending (Tier-1 gap 1); until then this map must not be used as a heat-exposure map.

Reviewers: remote-sensing specialist (processing), statistician (aggregation), methodology-auditor (labels).
