---
title: Apple HIG navigation, search, charts and accessibility guidance for the Observatory's flows
agent: ux-designer-apple-hig
sources:
  - {url: "https://developer.apple.com/design/human-interface-guidelines/tab-bars", retrieved: "2026-12-10", institution: "Apple (change log to 2026-06-08)"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/searching", retrieved: "2026-12-10", institution: "Apple (read as page summary)"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/charting-data", retrieved: "2026-12-10", institution: "Apple"}
  - {url: "https://developer.apple.com/design/human-interface-guidelines/accessibility", retrieved: "2026-12-10", institution: "Apple"}
summary: HIG rules that shape information architecture and flows - tab bars for top-level sections, one prominent search, charts with summaries plus accessibility labels, gesture alternatives, no time-boxed UI - mapped to Observatory decisions.
related: [knowledge/ux-designer-apple-hig/methods/02-information-architecture.md, knowledge/ui-designer-apple-liquid-glass/docs/01-apple-hig-principles-for-a-scientific-platform.md]
---

# HIG guidance for flows

## 1. Tab bars (fetched 2026-12-10)

| HIG rule | Observatory consequence |
|---|---|
| Tab bar is for **navigation, not actions** (actions go in toolbars) | "Download", "Share", "Install" are not tabs |
| Keep the tab bar visible across sections (except under a modal) | the user always knows where they are |
| Use the number of tabs the hierarchy needs; fewer is easier; consider a sidebar for complex structures (iPad) | five or fewer top-level sections |
| Avoid overflow ("More") tabs | do not put Methods or Help behind "More" |
| **Don't disable or hide tabs when content is unavailable**; explain why | offline: Evidence tab still opens and explains what is cached |
| Labels under icons; single words where possible | "Map", "Evidence", "Methods", "Alerts", "About" (proposal) |
| Badges only for critical information | alert badge only for an active official NWS heat product, never for our own data |
| On iOS the tab bar floats on Liquid Glass; a dedicated search tab can sit at the trailing end | search may be its own tab or the top field on Map |
| iPadOS: let people customise; default list five or fewer | default five |

## 2. Searching (page summary)

Prominent placement, a single clear place to search, show the current search scope, offer suggestions, respect privacy of
search history. For us: one place-search on the Map; scope shown ("Search places in Miami-Dade, Broward, Palm Beach");
do not store typed addresses by default (open question).

## 3. Charting data (fetched)

- Every chart accessible: accessibility labels for values and components.
- A headline summary helps but does not replace labels.
- Some data is better as a scrollable, searchable, sortable list or table.
- Reveal detail progressively; keep the same visual style when the same data appears at different detail levels.

## 4. Accessibility page items that affect flows

- Offer alternatives to gestures (a button for every swipe or drag action).
- Minimise time-boxed elements; prefer explicit dismissal (caveats and errors never auto-dismiss).
- Keep actions simple and consistent; prefer familiar system behaviours over custom gestures.
- Support keyboard-only navigation (Full Keyboard Access on Apple devices; keyboard on the web).

## Limitations

- Searching page read as a summary. HIG pages target native apps; web equivalents are our interpretation.

## How this applies to the Observatory

The top-level IA in methods/02 follows these rules; every page spec states its tab, its search scope, its non-gesture
alternatives and where help lives.
