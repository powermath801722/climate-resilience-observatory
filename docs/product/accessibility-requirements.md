<!-- Copy of docs/qa/accessibility-requirements.md (Quinn), saved by the main session. The docs/qa/ copy is canonical. -->
# Accessibility requirements (WCAG 2.2 AA) for the Observatory

> **Status: design requirements, 2026-12-10. Nothing is built; no test or audit has run.** Author: Quinn. Standard: WCAG 2.2
> Level AA, per `docs/research-governance.md` section 7 and the `accessibility-audit` skill. Criterion numbers and levels come from
> W3C "What's New in WCAG 2.2" as summarised in `knowledge/qa-accessibility-engineer/docs/02-axe-and-wcag22.md` (retrieved
> 2026-12-10 by the knowledge writer). The Understanding documents were not read; where I give a threshold beyond the table in that
> file (for example 4.5:1, 3:1, 320 CSS px, 200% resize) it is the long-standing WCAG value stated in the accessibility-audit
> skill, and should be re-checked against the Recommendation text by whoever copies this into `docs/product/`.
> The standard is a floor. Conformance is not claimed by any automated run.

Each requirement has an ID (A11Y-n), the criterion, what the app must do, and how it is verified: **axe** (automated), **kbd**
(manual keyboard), **SR** (screen reader, AT named in the report), **meas** (measured manually), **vis** (visual pass).
Owners of the fix: Sable (visual), Wren (flow), Juno (map and charts), Pip (PWA), Sol (auth), Ezra (agents page); I test and report.

## 1. Maps (ADR-0003: the map is never the only way to reach a finding)

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-1 | 1.1.1, 1.3.1 | Every map has an adjacent, equivalent **data table** (tract, value, units, the five labels, and a data state in the exact words of `docs/product/page-specs.md` section 1.3: "Normal", "Use with caution", "Suppressed", "Flagged data", "No data"; a withheld or absent value is never blank, "0" or a bare "missing"; water is not a row) reachable before the map in reading order, plus a text summary of what the layer shows and its limits. The table is first-class, not hidden. | axe, SR, kbd |
| A11Y-2 | 2.1.1, 2.1.2 | All map functions (pan, zoom, layer switch, tract select, open details) work with the keyboard alone, with no trap; leaving the map is possible with Tab or Escape, and the exit is announced in the instructions. | kbd |
| A11Y-3 | 2.5.7 | Pan and zoom each have single-pointer alternatives: visible buttons for pan (4 directions), zoom in and out, and "reset". Any slider (time, opacity) has step buttons or typed input. No function needs a drag or a multi-finger gesture. | kbd, meas |
| A11Y-4 | 4.1.2, 1.3.1 | Map controls have accessible names, roles and states (layer toggles as `aria-pressed` or radio group; current layer announced). The map canvas has a label and a pointer to the table and instructions. | axe, SR |
| A11Y-5 | 2.4.3, 2.4.7 | Selecting a tract (by map or table) moves focus predictably to the details panel heading and Escape returns focus to the trigger. | kbd |
| A11Y-6 | 1.4.1 | Layers are never distinguished by colour alone: legend with labelled classes and values, patterns or direct labels for categories, a "no data" swatch with its own pattern. | vis |
| A11Y-7 | 1.4.11 | Tract boundaries, selection outline, hover and focus outlines and legend swatches reach 3:1 against adjacent colours across the basemap; the selection outline is a two-tone ring so it works on light and dark fills. | meas |
| A11Y-8 | 1.4.13 | Tooltips and popovers appear on focus as well as hover, are dismissible with Escape, stay open while hovered, and never carry information that exists nowhere else. | kbd |
| A11Y-9 | 2.4.11 | Focused tract, control or table row is never entirely hidden by the map overlay, bottom sheet, sticky header or cookie/install banner (use scroll padding). | kbd |

## 2. Charts and tables (ADR-0008: charts always paired with a data table and text summary)

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-10 | 1.1.1 | Every chart has an `ariaLabel` (what and where) and `ariaDescription` or adjacent text summary stating the main pattern, the range, units, source, date, and the caveat (association not effect, LST not air temperature). Decorative gridlines are hidden from AT. | axe, SR |
| A11Y-11 | 1.3.1 | Every chart has a **data table** with caption, scoped headers, and units in headers; the table holds the same numbers as the chart, including uncertainty (interval or MOE). A visible control reveals it; it is not `display:none` for sighted users while present for AT only. | axe, SR |
| A11Y-12 | 1.4.1, 1.4.11 | Series are distinguished by more than hue (marker shape, line style, direct labels). Colour scales are checked for common colour-vision deficiencies and use sequential or diverging scales with adjacent steps still distinguishable in greyscale; chart marks that carry meaning have 3:1 against the background. | vis, meas |
| A11Y-13 | 1.4.3 | Axis labels, tick labels, legends and annotations at 4.5:1 (3:1 only for text of at least 18 pt or 14 pt bold), on the actual background, including glass panels. | meas, axe |
| A11Y-14 | 1.3.1, 1.3.2 | Uncertainty is available as text (for example "12.1 to 14.3, 95% interval"), not only as shaded bands or error bars. | SR, vis |
| A11Y-15 | 1.4.10 | Charts reflow at 320 CSS px: the table or a simplified view replaces dense charts rather than forcing two-dimensional scroll. Data tables may scroll horizontally inside their own region (a permitted exception) with a focusable, labelled scroll container. | vis |
| A11Y-16 | 2.1.1 | Interactive chart elements (points, brush) are keyboard operable or have an equivalent table action; no hover-only value. | kbd |

## 3. Contrast, colour and glass (Sable)

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-17 | 1.4.3 | Body and UI text 4.5:1; large text 3:1; measured in light, dark and any high-contrast mode, and over translucent (Liquid Glass) panels at the lightest and darkest content behind them. If a glass panel cannot guarantee 4.5:1, it gets an opaque fallback fill. | meas, axe (partial; axe cannot see through blur) |
| A11Y-18 | 1.4.11 | Non-text contrast 3:1: input borders, buttons, toggles, focus rings, icons that carry meaning, chart marks, map outlines, legend swatches, the offline and status icons. | meas, vis |
| A11Y-19 | 1.4.1 | Status (offline, stale, error, modelled vs measured, grade) uses text plus icon plus colour, never colour alone. | vis |
| A11Y-20 | 1.4.12 | Text spacing overrides (line height 1.5, paragraph spacing 2x, letter 0.12em, word 0.16em) cause no clipping or overlap, including in chart labels and cards. | meas |
| A11Y-21 | 1.4.5 | Text is real text, not images of text (logos exempt). Chart titles and legends are live text. | vis |

## 4. Focus and keyboard

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-22 | 2.4.7, 1.4.11 | A visible focus indicator on every focusable element with at least 3:1 against adjacent colours, on light, dark, glass and map backgrounds; never removed with `outline: none` without a replacement. | kbd, meas |
| A11Y-23 | 2.4.11 | Focused element not entirely hidden by sticky or floating UI (header, bottom tab bar, sheets, install banner, offline banner, toasts). Test with each at its largest. | kbd |
| A11Y-24 | 2.4.3 | Focus order follows reading order; after a route change in the single-page app focus moves to the page heading (or main) and the document title updates; after closing a dialog or sheet focus returns to the trigger. | kbd, SR |
| A11Y-25 | 2.4.1 | Skip link to main and, on map pages, a skip to the data table; works on first Tab; visible on focus. | kbd |
| A11Y-26 | 2.1.1, 2.1.2, 2.1.4 | Everything operable by keyboard, no trap; any single-key shortcut is off by default, remappable or active only on focus. | kbd |
| A11Y-27 | 2.4.2, 2.4.6 | Unique page titles per route and state; descriptive headings and labels; one `h1`; no skipped heading levels; landmarks (header, nav, main, footer, complementary) present once or labelled. | axe, SR |
| A11Y-28 | 3.2.6 | Help (how it works, contact, limitations) appears in the same relative position on every page, including the footer links to the eight transparency pages. (Level A; no axe tag, manual.) | kbd, manual across routes |

## 5. Target size and touch

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-29 | 2.5.8 | Every pointer target at least 24x24 CSS px or meeting a stated exception (adequate spacing, inline in text, user-agent control, essential). Layer toggles, map zoom buttons, table row actions, chart legend items, close buttons, filter chips, and bottom-tab items are measured at 360 px width. Design target 44 CSS px on phones for primary controls (a recommendation above the AA minimum; Apple HIG is Wren's reference). | meas, axe (partial) |
| A11Y-30 | 2.5.1, 2.5.2 | Actions fire on release (up event) and can be cancelled by moving away; no path-based or multi-point gesture is required. | kbd, manual touch |
| A11Y-31 | 1.3.4 | Works in portrait and landscape; no locked orientation. | vis |
| A11Y-32 | 2.5.3 | Visible labels are contained in the accessible name (voice control: "tap Layers"). | axe, SR |

## 6. Text resize, reflow, zoom

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-33 | 1.4.4 | Text resizes to 200% without loss of content or function; layout uses relative units; respects the user's default font size and iOS Dynamic Type where feasible in a PWA. | vis |
| A11Y-34 | 1.4.10 | Reflow at 320 CSS px width (equivalent to 400% zoom on 1280 px) with no two-dimensional scrolling, except maps and data tables, which keep their table alternatives. | vis, e2e at 320 |
| A11Y-35 | 1.4.4 | Viewport meta does not disable pinch-zoom (`user-scalable=no` and `maximum-scale` below 5 are forbidden). | axe, e2e assert |

## 7. Reduced motion and animation

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-36 | 2.3.3 (AAA, adopted by us), 2.2.2 | Under `prefers-reduced-motion: reduce`, no map fly-to animations, no animated chart transitions, no parallax, no auto-advancing carousels; state changes are instant or cross-fade. Playwright emulates the media feature. Level AA requires 2.2.2 (pause, stop, hide for moving content over 5 s) and 2.3.1 (nothing flashes more than three times per second); our reduced-motion rule goes beyond AA. | e2e emulation, vis |
| A11Y-37 | 2.2.2 | Any auto-updating content (live conditions, alerts) can be paused or is only updated on user action; no auto-refresh of the page. | kbd, SR |
| A11Y-38 | 2.3.1 | Nothing flashes more than three times per second; temperature animations (time-lapse) have a pause control and a still alternative. | vis |

## 8. Screen-reader announcements for live and changing data

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-39 | 4.1.3 | Status messages are announced without moving focus: filter result counts ("32 records"), layer changed ("Layer: land surface temperature, summer 2024"), data loaded, load failure, offline or back online, job status changes on the Agents page, save confirmations. Use a polite live region (`role="status"`); errors that block the task use `role="alert"` sparingly. Security side: job-status and model-generated text is rendered **as text, not HTML** (threat model T12; tested in test-strategy 4.8.7). | SR (VoiceOver iOS and macOS, TalkBack, NVDA if available) |
| A11Y-40 | 4.1.3 | Live regions exist in the DOM at load and are updated, not inserted with the message (a common cause of silent announcements); updates are debounced so rapid changes are not read repeatedly (for example the time slider). | SR, e2e DOM assertion |
| A11Y-41 | 3.3.1, 3.3.3 | Error messages name the field, state what is wrong and how to fix it, are tied to the field (`aria-describedby`), and receive focus or a summary link on submit. API-failure messages say what the user can do (retry, view cached data dated X). | SR, kbd |
| A11Y-42 | 1.3.1, 3.1.2 | Units and abbreviations are read sensibly: "degrees Celsius" not "C", LST is expanded on first use and has an accessible abbreviation, scientific notation avoided, intervals read as "from 12.1 to 14.3". Language of the page is declared; the language of foreign-language citations is marked if any are shown. | SR |
| A11Y-43 | 1.3.1 | Grade, "measured" or "modelled", and the five labels are text that a screen reader reads in the same order as sighted reading, adjacent to the number. | SR |

## 9. Offline, install and status notices

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-44 | 4.1.3, 1.4.1 | Going offline and returning online produce a visible and announced (polite) notice stating that shown data is cached and its date. The notice is persistent text, not a toast that disappears before it is read; if it is a toast it stays at least until dismissed. | e2e offline, SR |
| A11Y-45 | 2.2.1 | No time limit on reading or acting on notices; session expiry (sign-in) warns and allows extending, or preserves entered work. Security side: "preserves entered work" must **not** persist authenticated content in the service-worker cache or `localStorage` (test-strategy 4.6 and 4.8.11), and an extension must not exceed the server-side session policy (Sol sets it). | kbd, e2e cache assertion |
| A11Y-46 | 3.3.7 | Install help (iOS Add to Home Screen steps) is text with images having alternatives; the iOS steps are not shown only as a screenshot. Information entered once in a flow is not requested again (Level A, manual). | manual |
| A11Y-47 | 3.2.1, 3.2.2 | Install banners and update prompts do not take focus, do not cover content that has focus (A11Y-23), and can be dismissed by keyboard and remembered. A service-worker update never reloads the page mid-task. | kbd |
| A11Y-48 | 1.1.1 | The offline fallback page and the 404 and error pages meet every requirement here (axe-scanned, with offline emulation). | axe |

## 10. Authentication, forms, workspace and Agents page

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-49 | 3.3.8 | **Sign-in method pending Sol (supabase-auth-engineer).** Wren's IA and P29 list email and password, Continue with Google and one-time codes with no CAPTCHA; my earlier text said magic link or Google. Whatever Sol decides, the requirement is method-neutral: no cognitive-function test (no puzzle, no CAPTCHA that needs one; transcribing a code is allowed only if paste works); paste and password managers are never blocked. Where a flag-on action (turning agent switches on) asks for recent sign-in or MFA, the same rule applies and paste is allowed. I align this row and the tests to Sol's choice. (Level AA; axe does not test this.) | manual |
| A11Y-50 | 1.3.5, 3.3.2 | Form fields have visible labels, instructions, and `autocomplete` tokens where the field is about the user. | axe, SR |
| A11Y-51 | 4.1.2 | Dialogs, sheets and menus: `role=dialog` with a name, focus moves in, modal state keeps focus inside, Escape closes, focus returns. Applies to tract details sheet on phones. | kbd, SR |
| A11Y-52 | 2.4.4, 2.4.9 | Link text is meaningful out of context ("DOI for Smith 2019", not "link"); external DOI links are marked; icon buttons all have names. | axe, SR |

## 11. Page-level and content

| ID | Criterion | Requirement | Verified by |
|---|---|---|---|
| A11Y-53 | 3.1.1 | `lang` set. | axe |
| A11Y-54 | 1.3.1 | Tables used for data only, with headers; layout built with CSS. | axe |
| A11Y-55 | 2.4.5 | More than one way to reach any page (navigation and search or sitemap). | manual |
| A11Y-56 | 3.2.3, 3.2.4 | Navigation and component naming consistent across pages. | manual |
| A11Y-57 | 1.4.2 | No audio autoplay. | manual |
| A11Y-58 | 2.5.4 | No function triggered by device motion (shake or tilt). | manual |
| A11Y-59 | n/a (usability) | Plain language for the resident persona; reading level target set by the research-director (owner decision D4 in the test strategy). Not a WCAG AA requirement. | usability test |

## 12. Test plan for accessibility, per release

1. **Axe**, every route and state, five tags, both browsers, 320 and 1280 px, light and dark, offline variants. Attach JSON. Zero
   violations; exclusions documented; `incomplete` items go to the manual list.
2. **Keyboard pass**, every route (A11Y-2, 5, 8, 9, 22 to 26, 47, 51), recorded per row: route, state, criterion, method, browser, tester, date, result.
3. **Measurement pass**: 24x24 targets (A11Y-29), contrast including glass samples and non-text (A11Y-7, 13, 17, 18), text spacing (A11Y-20).
4. **Reflow and zoom** (A11Y-33 to 35).
5. **Reduced motion** emulation (A11Y-36).
6. **Screen reader**: VoiceOver on iPhone Safari and on an installed Home Screen app; TalkBack on Android Chrome; NVDA if available. Scripts:
   open atlas, switch a layer, hear the announcement, reach the table, read one tract row; open a chart and hear label, summary, table;
   go offline and hear the notice; submit a form with an error; open and close the details sheet.
7. **WCAG 2.2 additions** (manual, since axe has no `wcag22a` tag and cannot decide most): 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8.
8. **Usability with assistive-technology users** (test strategy section 6): at least two participants.

Severity: blocker (a task cannot be completed with an AT or keyboard, or content is misrepresented), major, minor. Any blocker blocks
release. The Quality gate fails if any item above is "not run" without an owner-accepted reason.

## 13. What I cannot establish from the repository alone

- Whether Liquid Glass translucency can meet 4.5:1 everywhere over the basemap: only a measured sample over real map positions can show this.
- Real VoiceOver and TalkBack behaviour of MapLibre-based maps and Observable Plot output: unknown until a device pass.
- Which axe rules carry `wcag22aa` in the pinned version; the first CI run must record rule lists and versions.
- The Recommendation text and Understanding documents were not read this session (no web access); thresholds stated from the skill and knowledge files.
