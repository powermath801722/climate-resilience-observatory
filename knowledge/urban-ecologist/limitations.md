# Limitations: urban-ecologist evidence, data and tools

Last updated 2026-12-10. Each item names its source.

## Evidence

1. **Almost all cooling numbers are LST.** Multi-city tree-cooling estimates are satellite surface temperature
   [yang2022-global-tree-cooling-efficiency; yu2025-tree-cooling-229-cities; schwaab2021-urban-trees-lst]. In Miami-Dade,
   summer LST and air temperature are not significantly correlated [muse2024-miami-lst-sat].
2. **No humid subtropical air-temperature or heat-index evidence on canopy.** Nearest analogue: one Singapore park
   [chow2016-tropical-urban-forest-comfort]; tropical zones under-represented [alonzo2025-trees-cooling-review].
3. **The 40% threshold rests on one temperate city, one summer** [ziter2019-canopy-impervious].
4. **Health evidence is either not heat-specific or modelled.** Greenness-mortality meta-analysis I² = 95%, NDVI-based
   [rojasrueda2019-greenspace-mortality-meta]; HIA is modelled [iungman2023-trees-mortality]; effect-modification study
   did not assess causality [choi2022-greenness-heat-mortality]. No meta-analysis pooling heat-specific health outcomes of
   greening was located (`docs/research/urban-ecology.md`).
5. **Several key sources were not reviewed** (no abstract): [bowler2010-urban-greening-cooling],
   [roman2011-street-tree-survival-meta], [wolch2014-just-green-enough], [wong2021-greenery-urban-heat-review]. They may be
   cited for topic only.
6. **Hurricane survival rankings are relative and observational**, with species-site confounding, and storm-specific results
   are not always consistent [duryea2007-hurricanes-urban-forest-1; duryea2007-hurricanes-urban-forest-2].
7. **Establishment mortality evidence is mostly North American and European** [hilbert2019-urban-tree-mortality-review].
8. **Local equity evidence is old**: Miami-Dade tree-equity studies use circa-2010 or older imagery
   [flocks2011-miami-dade-tree-equity; szantoi2012-miami-tree-cover].
9. **Corrections:** [choi2022-greenness-heat-mortality] and [rojasrueda2019-greenspace-mortality-meta] carry erratum
   flags in `docs/research/citation-audit.md`. The Rojas-Rueda notice was read on 2026-12-10: it reorders forest-plot boxes
   in figure 2 and states no change to the pooled HR (`knowledge/evidence-librarian/examples/correction-flag-review-record.md`).
   The Choi notice has not been read.

## Data

- Canopy, street-tree inventory and LST URLs in `urban-ecology.md` "Relevant datasets" were not reachable from the research
  session and are unverified; the county street-tree inventories' existence and licensing are unknown.
- NDVI/EVI cannot distinguish trees from grass [schwaab2021-urban-trees-lst].
- Landsat overpass in late morning (about 11:43-11:55 EDT in the summer 2024 scenes, `knowledge/remote-sensing-specialist/docs/02-clear-sky-overpass-emissivity-resolution.md`) misses the afternoon peak and night (`urban-ecology.md`, "Methods and measurement limits").

## Tools

- The urban ecologist has no shell (`.claude/agents/urban-ecologist.md`); all analysis is specified here and run by the
  statistician or pipeline.
- No local canopy-temperature analysis has been run; the spec in `methods/02` is untested.
