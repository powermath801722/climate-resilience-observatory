---
title: Discounting long-lived heat adaptation
agent: environmental-economist
sources:
  - id: drupp2018-discounting-disentangled
  - id: mcdonald2024-tree-inequality
summary: The dossier's 2% central rate comes from Drupp et al. 2018 (more than 75% of surveyed experts found a median risk-free social discount rate of 2% acceptable; expert opinion, risk-free rate only). Use 2% central with a 1-7% sensitivity range, show the rate on screen, and report sign changes. In the SYNTHETIC tree example the NPV is positive at 1% and negative from 2% (IRR 1.23%).
related: [examples/tree_programme_pv_discount_sensitivity.py, docs/01-cba-and-cea.md, .claude/skills/economic-evaluation/SKILL.md]
---

# Discounting

## 1. The central rate and its source

`environmental-economics.md` and the economic-evaluation skill set **2% (real) as the central rate**, citing
[drupp2018-discounting-disentangled]: most surveyed experts do not follow the simple Ramsey rule, and despite disagreement
on its components, more than 75% find a median risk-free social discount rate of 2% acceptable.

Precisely what this does and does not support:

- It is **expert opinion** on a **risk-free** social rate, not market evidence and not a rate for risky benefit streams
  (bibliography limitations field).
- It is not a US government rule. Federal regulatory guidance (OMB Circular A-4) also prescribes rates, but that guidance
  was **not fetched or verified this session**, and its current status is not known here; do not cite a federal rate until
  the evidence librarian verifies it (open-questions.md).

## 2. Why canopy is so rate-sensitive

PV = Σ_t (B_t − C_t) / (1 + r)^t. Trees front-load costs (planting, establishment care) and back-load benefits (canopy
matures over a decade or more). Benefits in year 30 are multiplied by 0.55 at 2% but by 0.13 at 7%. Multi-decade canopy
results can therefore change sign across plausible rates (environmental-economics.md, "Discount rate"), and the published
US analysis finds positive returns mainly in low-canopy neighbourhoods [mcdonald2024-tree-inequality].

SYNTHETIC demonstration (`examples/tree_programme_pv_discount_sensitivity.py`, all inputs invented): NPV +$34,214 at 1%,
−$97,379 at 2%, −$408,183 at 7%; internal rate of return 1.23%; at 2%, ±30% on benefits moves NPV from −$342,690 to
+$147,933. The lesson is structural, not numerical: report the rate at which the sign flips and the inputs that move it.

## 3. Rules for this project

1. Real rates, constant price year stated.
2. Central 2% [drupp2018-discounting-disentangled]; sensitivity at least 1%, 3%, 5%, 7%; user-adjustable on screen.
3. Report the break-even rate (IRR) when cash flows change sign once; if they change sign more than once, report NPV across
   rates instead (IRR may be multiple or undefined).
4. Horizon matches asset life; state residual value treatment (zero in the example).
5. Declining or risk-adjusted schedules: only with a verified source.

## Limitations

Only one discounting source is in the bibliography; its findings were read from the abstract.

## How this applies to the Observatory

Every present value shows "discount rate r% (real), price year Y, horizon H"; the sensitivity table or slider is always
visible; any result that changes sign within 1-7% is labelled "sign depends on discount rate".
