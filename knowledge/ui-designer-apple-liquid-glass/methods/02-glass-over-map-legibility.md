---
title: How we keep glass controls legible over a data map
agent: ui-designer-apple-liquid-glass
sources:
  - {url: "https://developer.apple.com/design/human-interface-guidelines/materials", retrieved: "2026-12-10", institution: "Apple"}
  - {url: "https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/", retrieved: "2026-12-10", institution: "W3C WAI"}
  - repo: ".claude/skills/accessibility-audit/SKILL.md (common failure: translucent panels over the map)"
summary: A worst-case method for checking translucent controls over a map whose colours change with the data, plus the focus-not-obscured rule for floating bars and sheets.
related: [knowledge/ui-designer-apple-liquid-glass/docs/02-liquid-glass-and-materials.md]
---

# Glass over the map

The background under a floating control is not fixed: it is whichever tract colours and basemap features are there.

1. **Worst-case backgrounds.** Test each control against every heat class, the basemap's lightest and darkest features,
   and the hatch pattern. The contrast script's `glass-35%` rows show the approach (approximate compositing).
2. **Choose the variant by text load** (HIG): controls with labels or significant text use the regular (blurred,
   luminosity-adjusted) treatment or an opaque fallback; clear treatment only for icon-only controls that pass 3:1 on
   every background.
3. **Icon glyphs need 3:1** against the effective background (SC 1.4.11), measured on the worst case.
4. **Fallbacks**: reduced transparency and increased contrast switch to opaque surfaces.
5. **Focus not obscured** (SC 2.4.11, AA): when keyboard focus moves to a map control or table row, floating bars and
   sheets must not entirely hide it; sheets should scroll the focused item into view or collapse.
6. **Targets**: glass buttons at least 44x44 CSS px (HIG default), never below 24x24 CSS px (SC 2.5.8), with spacing.
7. **Screenshot set for review**: each control over class 1, class 3, class 5, basemap water, hatch; light and dark.

## Limitations

The compositing in the script ignores blur and luminosity adaptation, so real glass may do better or worse; screenshots
on devices decide.

## How this applies to the Observatory

Floating map controls may look like glass; legends, sheets, banners and anything carrying data or caveats sit on opaque surfaces.
