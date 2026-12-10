---
title: How we label offline and stale data
agent: pwa-mobile-engineer
sources:
  - repo: docs/research/data-quality-and-provenance.md section 5 ("Live API failure")
  - repo: docs/research/scientific-uncertainty.md section 1 (five labels)
  - repo: .claude/skills/pwa-development/SKILL.md step 4
  - {url: "https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/", retrieved: "2026-12-10", institution: "W3C WAI"}
summary: Exact rules and copy patterns for telling users they are offline, which release they are seeing and how old it is, and why live layers disappear rather than show stale values.
related: [knowledge/pwa-mobile-engineer/examples/cache_policy.mjs, knowledge/ux-designer-apple-hig/docs/02-wcag22-criteria-for-flows.md]
---

# Offline and stale-data labelling

## Rules

1. **Release layers offline:** show them, with a persistent banner: "Offline. Showing saved data release `<version>`,
   built `<date>` (`<n>` days ago). Newer data may exist." Version and date come from the cached `manifest.json`, never
   from the device clock alone.
2. **Live layers offline (NWS alerts, forecasts):** do not show cached values as current. Show "needs a connection" with
   the last-checked time. Freshness limits from data-quality-and-provenance.md section 5: alerts 15 min, forecast 6 h;
   beyond them, "unavailable", never blank or zero.
3. **The five labels stay visible offline** (metric, data type, place/scale, time, uncertainty); offline is not a reason
   to drop caveats.
4. **Disable network actions** (sign-in, agent requests, proposals) with a visible reason, not silent failure.
5. **Back online:** check `CURRENT`; if a newer release exists, offer to update; do not swap data under the user mid-task.
6. **Accessibility:** announce state changes with a polite live region; the banner must not cover the focused element
   (WCAG 2.2 SC 2.4.11 Focus Not Obscured (Minimum): a focused component must not be entirely hidden by author-created
   content such as a sticky banner).

## Copy patterns (illustrative; Wren owns flow, scientists own wording of data labels)

- "Offline. Showing saved data release 2026.12.1, built 2026-12-01 (9 days ago). Newer data may exist."
- "Offline. NWS heat alerts needs a connection and is not shown. Last checked 2026-12-10 09:58 local."
- Avoid: "Last updated just now" from cache; "No alerts" when the alert feed was not reached (absence of data is not an
  all-clear).

## Limitations

- The "days ago" figure depends on the device clock for "now"; a wrong device clock gives a wrong age. Show the build
  date as the primary fact.

## How this applies to the Observatory

Offline users see exactly which release they are reading and never a stale alert presented as current, which keeps the time label of the five labels truthful offline.
