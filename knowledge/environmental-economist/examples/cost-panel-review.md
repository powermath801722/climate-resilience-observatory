# Illustrative review: a non-compliant cost claim, and the compliant rewrite

**Status: illustrative.** The draft below is invented to show common failures; it is not from any real document. The
rewrite obeys `docs/research/scientific-uncertainty.md` and `methods/01-cost-panel-spec.md`. Not reviewed; not published.

---

## Draft text (invented, non-compliant)

> "Planting 1,000 trees in Little Havana pays for itself: every $1 returns $1.40, and heat costs Miami-Dade $10 billion a
> year, so canopy is the best investment. Households in low-canopy tracts are energy-poor and will save on bills."

## Findings

| # | Problem | Severity | Rule / evidence |
|---|---|---|---|
| 1 | B/C 1.40 given without discount rate, horizon, price year or VSL | High | economic-evaluation skill quality bar; docs/02 |
| 2 | "Pays for itself" stated as fact; tree results depend on place, rate and VSL, and costs exceed modelled benefits in many neighbourhoods | High | [mcdonald2024-tree-inequality]; environmental-economics.md "May NOT claim" |
| 3 | "$10 billion a year" presented as an observed Miami-Dade cost. The county plan cites >$10 bn annual labour-productivity losses from a non-peer-reviewed report | High | scientific-uncertainty.md section 4 (no observed Florida dollar costs); [miamidade2022-extreme-heat-action-plan] limitations |
| 4 | "Best investment" with no comparator analysis | Medium | docs/01 |
| 5 | Household energy poverty inferred from tract canopy | High | Ecological fallacy; [scheier2022-energy-burden-measurement] is modelled area data |
| 6 | Bill savings asserted; no effect estimate, grade or "modelled" tag | Medium | research-governance.md section 2 |
| 7 | Neighbourhood named with no local calibration and no displacement context | Medium | environmental-justice dossier; displacement layer (environmental-justice-researcher) |

**Verdict:** revise before review.

## Compliant rewrite

> "Scenario (modelled inputs): for a 1,000-tree programme with the assumptions listed below, in constant year-0 dollars
> (real; price year stated on the panel), the net present value is positive only at discount rates below about 1.2%
> (real, 40-year horizon, no residual value; planting in year 0 undiscounted, later flows at year end). At 2% it is negative with
> the central benefit assumption, negative if benefits are 30% lower, and positive if benefits are 30% higher. Published US modelling finds tree planting returns are highest in
> low-canopy neighbourhoods and that costs exceed modelled benefits in many others [mcdonald2024-tree-inequality].
> No observed dollar cost of heat exists for Miami-Dade. Benefits to households are area averages, not bill savings for
> any household. The benefit line is a single synthetic lump per tree with no VSL basis: no avoided deaths are
> estimated, so no mortality value is included."

(The numbers in the rewrite are those of the SYNTHETIC programme in `tree_programme_pv_discount_sensitivity.output.txt`
(IRR 1.23%; at 2%, NPV -$97,379 central, -$342,690 at benefits x0.7, +$147,933 at x1.3), used here only to show format.
The synthetic programme has no real price year; a real panel states "[year] dollars, deflated with [index]", uses sourced
inputs, and if it values avoided deaths, states the VSL, its dollar year and an audited effect grade (docs/03).)

**Needs review by:** policy-programme-researcher, statistician, methodology-auditor (via the orchestrator).
