---
title: WCAG 2.2 criteria that shape flows - focus not obscured, target size, dragging, consistent help, redundant entry, accessible authentication
agent: ux-designer-apple-hig
sources:
  - {url: "https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/", retrieved: "2026-12-10", institution: "W3C WAI"}
  - repo: .claude/skills/accessibility-audit/SKILL.md (step 5)
  - repo: "docs/architecture/decisions/ADR-0007-supabase-auth-keys-and-roles.md (sign-in methods: email and Google)"
  - repo: docs/research-governance.md section 7 (WCAG 2.2 AA in the Quality gate)
summary: The nine success criteria added in WCAG 2.2 (published 5 October 2023), quoted where short, with what each means for Observatory journeys - especially map sheets, phone targets, map panning, help placement, multi-step forms and sign-in.
related: [knowledge/ux-designer-apple-hig/examples/resident-hot-neighbourhood-journey.md, knowledge/ui-designer-apple-liquid-glass/docs/03-wcag22-contrast-requirements.md]
---

# WCAG 2.2 criteria for flows

WCAG 2.2 adds 9 success criteria to 2.1 and removes 4.1.1 Parsing (obsolete). Source: W3C "What's New in WCAG 2.2",
fetched 2026-12-10.

| SC | Level | Requirement (W3C wording, shortened) | Where it bites in the Observatory |
|---|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | when a component receives keyboard focus, it is **not entirely hidden** by author-created content | sticky tab bar, floating map controls, legend card and tract bottom sheet can cover focused table rows or map controls |
| 2.4.12 Focus Not Obscured (Enhanced) | AAA | no part hidden | aim for it on the table |
| 2.4.13 Focus Appearance | AAA | indicator area at least a 2 CSS px perimeter, 3:1 between focused and unfocused states | Sable's focus ring |
| 2.5.7 Dragging Movements | AA | anything done by dragging can be done with a single pointer without dragging (unless essential) | map panning: provide pan/zoom buttons and place search; any range sliders (time period) need tap alternatives |
| 2.5.8 Target Size (Minimum) | AA | pointer targets at least **24 by 24 CSS px**, with exceptions (spacing, equivalent control, inline, user-agent, essential) | legend toggles, table sort buttons, map controls on phones (we design 44 px per HIG) |
| 3.2.6 Consistent Help | A | help mechanisms repeated across pages appear in the same relative order | "Help and how to install", "Report a problem" in one fixed place |
| 3.3.7 Redundant Entry | A | information entered earlier in the same process is auto-populated or selectable | a searched place carries from Map to Table to Compare; feedback forms do not re-ask the place |
| 3.3.8 Accessible Authentication (Minimum) | AA | no cognitive function test (remembering a password, solving a puzzle) at any step unless an alternative, a mechanism (password managers, copy-paste), object recognition or personal content is offered | sign-in (ADR-0007: email and Google): allow paste and password managers; magic link counts as an alternative; no CAPTCHA puzzles; one-time codes must be pasteable |
| 3.3.9 Accessible Authentication (Enhanced) | AAA | not even object recognition or personal content | avoid image CAPTCHAs entirely |

## Flow-level rules derived

1. Every bottom sheet or overlay either avoids covering the focused element or moves/collapses when focus moves behind it.
2. Every map interaction has a non-drag path; the table and search are first-class routes, not fallbacks.
3. Help sits in the same place on every page, including offline and error pages.
4. Multi-step tasks (compare two tracts, export, feedback) carry context forward.
5. Sign-in never requires memorising or transcribing without paste/manager support.

## Limitations

- Only the "new in 2.2" page was read; the full Understanding documents for each criterion (exceptions in detail,
  techniques) were not.
- Automated axe checks cover only part of these; 2.4.11 and 3.2.6 need manual review (accessibility-audit skill).

## How this applies to the Observatory

Each page spec includes a short "WCAG 2.2 flow check" listing these criteria and how the page meets them; Quinn audits.
