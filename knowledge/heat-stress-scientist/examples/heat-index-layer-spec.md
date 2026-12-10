# Example (illustrative): metric spec for an hourly station heat index layer

ILLUSTRATIVE. This is a model output showing what a complete spec looks like. No layer has been built and no number below is a
finding. It obeys the claim rules (docs/research/scientific-uncertainty.md).

| Field | Value |
|---|---|
| Question | Daytime outdoor humid-heat strain at official stations, for alert context |
| Metric | Heat index |
| Algorithm | NWS Rothfusz regression with low- and high-RH adjustments; simple-formula branch with reading A (test 0.5*(simple+T) >= 80 F), per https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml (read 2026-12-10). Implementation: knowledge/heat-stress-scientist/examples/nws_heat_index.py |
| Out-of-range handling | Compute the extended heat index [lu2022-extended-heat-index] every hour alongside the NWS value and flag hours where the two differ; NWS value shown with the flag until open question 2 (switch or flag) is decided. No extended heat index implementation exists in the repo yet; the RH/T box flag in examples/nws_heat_index.py is a superseded placeholder, not this rule |
| Inputs | Hourly 2 m air temperature and dew point (RH derived per hour), MIA USW00012839, FLL USW00012849, PBI USW00012844; station observation |
| Units | Computed in deg F, displayed deg F and deg C |
| Reference person | Walking adult in shade [steadman1979-sultriness]; not an older adult indoors without AC |
| Aggregation | Daily maximum of hourly HI; hours with HI >= zone criterion |
| Thresholds shown | NWS Miami zone criteria as of the 2024 heat season: 105/110 F (Miami-Dade, Broward), 108/113 F (Palm Beach), each requiring >= 2 h [nws-mfl2024-heat-criteria]; later status unverified |
| Five labels (example) | "Heat index" / "Station observation, NWS algorithm" / "Point: Miami Intl Airport" / "Hourly, local time, 2024-07-01..07" / "Algorithm error not quantified; polynomial may underestimate in severe heat by up to 10 C [romps2022-heatwaves-underestimated]" |
| Caveats on screen | Airport is not a neighbourhood: sensor sites averaged +6.1 C max HI over MIA in 2018-2021 [clement2023-miami-hyperlocal]; HI is not WBGT; not personal exposure |
| Tests | Branch and adjustment tests pass (nws_heat_index.output.txt); NWS-reported comparison: not yet done |
| Reviewers | urban-climatologist, statistician, methodology-auditor |
