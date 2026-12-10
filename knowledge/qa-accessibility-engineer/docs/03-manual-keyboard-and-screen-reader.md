---
title: Manual keyboard and screen-reader passes
agent: qa-accessibility-engineer
sources:
  - {url: "https://playwright.dev/docs/accessibility-testing", retrieved: "2026-12-10", institution: "Microsoft Playwright (disclaimer on manual testing)"}
  - {url: "https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/", retrieved: "2026-12-10", institution: "W3C WAI"}
summary: What a manual pass covers, how it is recorded, and what may not be claimed (an emulator run is not a device run; a pass names the assistive technology, version, browser and device).
related: [docs/02-axe-and-wcag22.md, methods/02-release-signoff.md, examples/02-accessibility-finding.illustrative.md, .claude/skills/accessibility-audit/SKILL.md]
---

# Manual keyboard and screen-reader passes

The procedure itself is in the accessibility-audit skill (steps 2-6). This note adds why it is needed and how we record it.

## Why manual passes are required
- Playwright's own docs: "many accessibility problems can only be discovered through manual testing"; they recommend
  automated + manual + inclusive user testing.
- axe returns `incomplete` items that need a human (docs/02), and the WCAG 2.2 A criteria (3.2.6, 3.3.7) have no axe tag.
- ADR-0008: "Automated axe checks catch only a subset of issues; schedule manual screen-reader passes before releases" and
  "WebKit runs in CI approximate iOS Safari but do not replace device testing."

## Keyboard pass (per route and state)
Record for each: reachable by Tab/Shift+Tab in a logical order; operable by Enter/Space/arrows; visible focus; no trap;
focus not entirely hidden behind sticky header, bottom sheet or map controls (2.4.11); dialogs move focus in and return it
on close; skip link works; map pan/zoom possible without dragging (2.5.7).

## Screen-reader pass
Record: page title, landmarks, heading order; names and roles of map controls, layer toggles, chart elements; the map's
data table and text summary read in a sensible order; live job status on the Agents page announced without stealing focus.
Assistive technologies named in the skill: VoiceOver (iOS/macOS), TalkBack (Android), NVDA (Windows) if available.
Keyboard commands for each screen reader are not documented here (not verified); use the vendor's own help.

## Recording rules (ours)
- Each result row: route, state, criterion, method (`keyboard` / `screen reader: <name> <version>` / `axe`), browser and
  version, device (real model or "emulator"/"simulator"), tester, date, result, evidence (screenshot, video, notes).
- "Not tested" is a valid, required entry. Never write "screen reader: pass" without the AT, version and device.
- A pass on an emulator or simulator is labelled as such and does not satisfy a "device" requirement.
- Quinn has no device lab by default: if no iOS/Android device was used, the release report says so explicitly.

## Limitations
- No assistive-technology vendor documentation was read in this session.
- WCAG Understanding documents for each criterion were linked from the W3C page but not read.
