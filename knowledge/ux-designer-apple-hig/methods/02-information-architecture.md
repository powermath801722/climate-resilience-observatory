---
title: Information architecture for the Observatory (proposal)
agent: ux-designer-apple-hig
sources:
  - {url: "https://developer.apple.com/design/human-interface-guidelines/tab-bars", retrieved: "2026-12-10", institution: "Apple"}
  - repo: "docs/architecture/system-architecture.md (PWA shell: routing, map, evidence library, agents UI)"
  - repo: "docs/architecture/data-architecture.md section 5 (RLS: what anon users may see)"
  - repo: docs/architecture/research-pipeline.md section 5 (methods page renders manifest + QA report)
summary: A proposed top-level structure (five tabs), page inventory, cross-links and rules for where public vs signed-in content lives, derived from HIG tab-bar guidance and the system architecture.
related: [knowledge/ux-designer-apple-hig/docs/01-hig-navigation-search-and-charts.md, knowledge/ux-designer-apple-hig/examples/about-this-layer-page-spec.illustrative.md]
---

# Information architecture (proposal)

## 1. Top level (five tabs or fewer; no "More")

| Tab | Contains | Public? |
|---|---|---|
| **Map** | place search, layer picker (grouped: Hazard, Exposure, Vulnerability, Context), legend, tract sheet, table view | yes |
| **Evidence** | claims with grades and sources, literature syntheses, disagreements shown side by side | published items only (RLS) |
| **Alerts** | live NWS heat products for pilot zones, HeatRisk (badge "experimental") | yes; live, never cached as current |
| **Methods** | per-layer "About this layer", release history, manifests, QA reports, glossary | yes |
| **About** | project, limits, help, install instructions, contact, sign-in | yes |

Signed-in areas (projects, agents console, proposals) are reached from About → Sign in, then appear as an extra section
for permitted roles only; they never replace public tabs. Rationale: public visitors are the majority audience and the
tab bar must be stable (HIG: don't hide tabs).

## 2. Layer grouping follows risk decomposition

Hazard (LST, heat-day counts, alerts), Exposure (population, outdoor work proxies if any), Vulnerability (ACS, PLACES,
SVI with badges), Context (impervious, canopy, NRI). Risk is never one merged layer (scientific-uncertainty.md section 2).
Greening/cooling opportunity layers sit next to displacement-risk context (research-governance.md section 8).

## 3. Cross-links (each in at most two steps)

- Legend → About this layer; tract sheet → table row; table row → tract on map.
- Claim → source record → layers that use it.
- Any number → its five labels.
- Every page → Help (same position; WCAG 3.2.6).

## 4. Rules

- Labels are words, one per tab where possible (HIG).
- No empty tabs: offline or no data shows an explanation, never a disabled tab.
- URLs are shareable and encode layer, release and tract (never a typed address).
- Draft or unreviewed content never appears in public IA (data-architecture.md RLS: anon sees `published` only).

## Limitations

- Not tested with users; tab names are placeholders.
- The agents console IA is out of scope here (agent-console-engineer).

## How this applies to the Observatory

Page specs name their tab and cross-links from this table; changing a tab is an IA decision Wren records in docs/product/ with the reason.
