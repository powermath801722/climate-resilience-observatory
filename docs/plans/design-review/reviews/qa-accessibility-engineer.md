# Round B, Wave 3 peer review: geospatial and PWA test design, by Quinn (qa-accessibility-engineer), 2026-12-10

Saved verbatim by the main session (acting as orchestrator) from the reviewer's returned text.

# Peer review (QA): geospatial and PWA test design
Reviewer: Quinn (qa-accessibility-engineer). Date: 2026-12-10.
Reviewed: design-review.md sections 4, 7, 9; docs/plans/design-review/geospatial-viz-engineer.md (Juno); docs/plans/design-review/pwa-mobile-engineer.md (Pip). I also read ADR-0008 (grep only, for tags and the WebKit statement).
Independence: I wrote none of this. I am the roster reviewer for both authors. Neither author reviews me.
Test status: nothing was built or run, and I ran nothing. Every test named below is a design. The authors say this themselves, and I agree.

## Verdict
REVISE. Neither plan is blocking for the design stage, but they are not yet at a "concrete and runnable" bar.
- Juno's T1-T15 are a sound failure-mode list. About half are not yet runnable as written, because thresholds are undefined and the throttling profile and device list are missing.
- Pip's F1-F10 are the more concrete of the two.
- The a11y coverage and the device matrix are thin. They are the two gaps I would need closed before I sign a Quality gate.
- I list 3 major findings that need a design change and 2 findings the owner or the architect must decide. I found no blocking findings against a design-only deliverable. Two items (Q-1 and Q-6) would become blocking at the Quality release gate if still open.

## Findings

### Q-1 (major): No 1.4.11 or keyboard-access test exists for the map, and the plan defers to me without a position
- Location: Juno §8 "Contrast" and §13 ("WCAG 1.4.11 question"); §9 T14. Section 9 row "Map on phone".
- Problem:
  - T14 covers labels, axe and "a manual keyboard pass". axe cannot test canvas content. A MapLibre canvas has no DOM for tract fills, so axe says nothing about 1.4.11 on a choropleth.
  - No test covers keyboard operation of the map. Nothing covers pan/zoom without dragging (2.5.7), focus visibility (2.4.7, 2.4.11, 2.4.13), or a keyboard trap in the canvas.
  - No test covers the tract panel or the tooltip-only values.
- Evidence: accessibility-audit skill steps 2, 4, 5. The text says "the map is never the only way to reach a finding (ADR-0003)". I could not verify the WCAG 2.2 text this session (no web access). The skill and ADR-0008 are the only sources I used.
- My position on the question put to me (state it, subject to the WCAG text being read when access exists):
  - 1.4.11 applies to graphical objects "required to understand the content". I take the colour classes as meeting that definition.
  - The choropleth fill is not by itself a user-interface component. I will not require 3:1 between every pair of adjacent classes, which sequential ramps cannot achieve.
  - The criterion I will test is that every class is distinguishable by something other than colour. Each tract's value must be reachable in the table and in the tract panel, and the legend swatches must have 3:1 against their background.
  - Tract outlines, selected-tract and focus outlines, and the hatch pattern for suppressed tracts must have 3:1 against both neighbours.
  - What would change my mind: the W3C Understanding document for 1.4.11 reading the other way, or the owner setting a stricter bar.
- Fix (tests to add):
  1. Playwright keyboard test on Chromium and WebKit. Tab reaches the map region, the zoom and pan buttons, the layer toggle and the "view as table" link, in a logical order. Escape or Tab leaves the map (no trap). Assert via `toBeFocused()` and `boundingBox()` that the focus ring is not hidden by a sticky header or sheet.
  2. Pan and zoom buttons exist as a single-pointer alternative (2.5.7). Test: click them, assert the view state changed.
  3. Target size test: every control has a bounding box of at least 24x24 CSS px (2.5.8), on a 320 px and a 390 px viewport.
  4. Contrast test: compute legend swatch, outline and hatch contrast from the palette tokens in a unit test (no browser). Add a screenshot sampling test for translucent glass panels at several map positions. The skill names this as a common failure.
  5. Tract selection by keyboard through the table (row to tract), with the selected tract announced. Name the screen reader for any claimed pass.
  6. Name the data table and text summary as the primary conformance path. Test that every number on the map exists in the table (T6 already checks GEOID equality, so extend it to values). Test that the table has a caption, `th` scope and a sortable-header button with an accessible name and `aria-sort`.

### Q-2 (major): Performance budgets are proposals, not yet measurable on a throttled phone
- Location: Juno §6.2, T10, T15. design-review §4 "Phone maps". Pip §2 (sizes).
- Problem:
  - The size budgets (300 KB geometry, 50 KB metrics, 200 KB basemap, 25 MB release, 1 MB shell, 2 MB JS and CSS) can be checked in CI with a file-size script. That part is measurable.
  - Time budgets are missing entirely. There is no target for LCP, time to table visible, time to interactive map, INP or long-task time. T15 says the table must appear "before the map script loads", but gives no throttle profile.
  - "Lighthouse-style run" is not a test. The 4x-6x CPU throttle is a range, and the network preset is "read from the tool at test time". A number that is read at run time cannot be a pass/fail threshold set in advance.
  - The 400 kbps example is labelled assumed. Lab throttling in Chromium cannot throttle WebKit at all. T10 lists WebKit for the map route, but Playwright's network and CPU throttling go through Chrome DevTools Protocol and are Chromium-only. This is from my knowledge of Playwright, not verified this session. It must be checked against the Playwright docs when access exists.
- Fix:
  1. Fix one named profile in `tests/perf/` (for example Chromium via CDP: `Network.emulateNetworkConditions` with explicit down/up/latency values, and `Emulation.setCPUThrottlingRate` with a single rate, 4x). Write the numbers into the test, not "read at run time".
  2. Add time budgets, set after the first measurement and ratified by me. Metrics: table-visible time (a `performance.mark` set when the table's first row renders), map-ready time, and total blocking time. Report the median of at least 5 runs with the spread.
  3. State plainly that CPU-throttled Chromium is a lab proxy and is never reported as a phone result (see the device matrix, Q-6).
  4. Split T10 into T10a (size check, CI, Chromium-independent, can fail the build) and T10b (throttled timing, Chromium only, reported with its variance). WebKit gets the functional map test only.
  5. T15: assert the order of events (table row visible before the `maplibre-gl` chunk request completes) using request interception. That is deterministic and does not depend on the throttle.

### Q-3 (major): Several of Juno's tests have no pass/fail threshold, and some are not tests of the product
- Location: T1, T3, T4, T5, T9 (section 9).
- Problem:
  - T1 ("tolerance to be proposed after measurement") and T5 ("threshold, set after measurement") have no number. A test without a threshold cannot fail. That is acceptable as a stage-1 placeholder only if the table says who sets the number and when.
  - T4 "report the largest difference" is a report, not an assertion. It needs a bound on the synthetic rasters, where the answer is known exactly.
  - T3 combines five checks (shared-edge topology, symmetric difference, validity, visual snapshots, several zooms). Visual snapshots of a WebGL map are flaky across Chromium and WebKit (GPU and antialiasing differences). I would not gate on pixel diffs.
  - T9 is correctly deferred to step 11.
- Fix:
  - Add a column "threshold, set by, set when". For the synthetic cases, give exact expected values now (known areas, a pixel exactly half-covered gives weight 0.5).
  - Replace pixel-snapshot gating with geometry assertions (T3 topology, in code, deterministic). Keep screenshots as non-blocking artefacts, or compare against `maxDiffPixelRatio` with an explicit number and one browser only.
  - T1, T2, T3, T5, T6, T7, T8 run on files and fixtures: they are unit or data-contract tests in `pipeline/tests/`. Say so, so the QA suite in `tests/` does not own them. T10 to T15 are browser tests and belong in `tests/e2e/`.
  - T6 appears twice with different scopes ("GEOID drift" and "no tile may drop a tract at every zoom"). The second needs a browser test: query rendered features per zoom with `queryRenderedFeatures` (or `querySourceFeatures`) after the map is idle. Specify how the test waits for `idle`, because `waitForTimeout` would make it flaky.

### Q-4 (major): Offline tests are concrete but have gaps that would let a defect through
- Location: Pip §8 F1-F10, §3 layer table, design-review §9 "Service worker".
- Strengths (credit due): F2 is built so that it must fail when layer 1 or 2 is removed, as the automated-testing skill requires. F4 deletes `release-*` mid-session. F8 uses an emulated clock. F6 checks `serviceWorker.ready` and CSP console errors. The decide() unit test is the right lowest-level proof.
- Gaps:
  1. `context.setOffline(true)` in Playwright emulates offline at the browser-context level. Whether it affects requests that the service worker itself makes, and its behaviour in WebKit, I have not verified. F1 names both browsers. Treat WebKit offline results as "approximation" in the report until a run shows they behave the same as Chromium. Add one test that kills the server instead (stop the preview server), as a second proof that does not rely on the emulation.
  2. Service worker tests need a production build served over localhost. A dev server with HMR will not register the same SW. State this in the test plan. Also set `serviceWorkers: 'allow'` explicitly (Playwright option, from my knowledge, unverified here).
  3. F3 (update flow) needs two builds served in one test. Say how: two build directories and a switchable static server. It is the hardest test here and the one most likely to be dropped. Give it an owner and a fixture.
  4. F1 asserts the banner contains "version and date" but the axe check on the offline state is the only a11y assertion. Add: the banner is announced once via a polite live region (assert the `role="status"` or `aria-live="polite"` container exists, and the text is injected after load). Add: the banner does not cover the focused element (2.4.11), tested by Tab through the page with the banner showing.
  5. The offline fallback page needs a test that a failed navigation with no cached route returns `/offline.html`, and that a failed `/api` call returns JSON with `no-store` (Pip §6 says both).
  6. F5 says "with the real chosen host". No host is chosen (decision 8). Mark that test not runnable until then, and keep the "mocked" label on any stand-in.
  7. Layer 8 (shell identical for two accounts): a byte diff should compare at the HTTP response level, not the DOM after hydration.
  8. Missing tests: the "Save for offline" action over 25 MB (does the user see a size and a confirm?), a release that fails halfway through download (the pointer must not move; Pip says this in §6 but F4 does not test it), and the storage-full error path (a caught `QuotaExceededError` with a message the user can act on). The last can be simulated by throwing from a stubbed `cache.put`, and the result labelled mocked.
- The geo-<vintage> cache (design-review §7 "new") is not in Pip's F-list or in the decide() unit rules. Add it to F7, F10 and the purge test (it is "kept while a cached release names it", which is a logic rule that needs its own test).

### Q-5 (minor): Axe coverage and tags
- design-review and Juno's T14 require "zero violations". ADR-0008 now lists `wcag22aa`; good. ADR-0008 also notes there is no `wcag22a` tag, so WCAG 2.2 A criteria need manual checks. Neither section mentions this. 
- Fix: add to the plan a short manual checklist for the 2.2 additions (2.4.11 focus not obscured, 2.5.7 dragging, 2.5.8 target size, 3.2.6 consistent help, 3.3.7, 3.3.8). Pip §7.1 already puts install help on every page (3.2.6). Test that it is in the same relative position across routes.
- axe must run on states, not only routes: map with panel open, offline banner on, update prompt shown, install help visible, suppressed-tract hatch legend, error state, 320 px reflow (1.4.10), 200 % zoom, and with `prefers-reduced-motion`. Add `prefers-reduced-motion` and `forced-colors` runs.
- A "documented exclusion" for the canvas element is likely to be needed. Require the reason to be written in the test, as the automated-testing skill says.

### Q-6 (major, would be blocking at the Quality gate): The device matrix does not exist yet, and some claims cannot be proven without real devices
- Location: Juno §6.2 ("a real low-end Android device before release (an owner action)"); Pip §5, §7, §8 ("Real devices: none run"); design-review §9 last row.
- What both authors say is right: Playwright WebKit is not an iPhone, and the plans say "not done until a human runs it". I agree and will hold that line. There is no matrix, though, and the owner has not said which devices exist.
- Proposed split (the wording is mine; the device list needs the owner):

| Test | Emulation sufficient (Chromium/WebKit in CI) | Real device needed |
|---|---|---|
| Size budgets (T10a), GEOID, topology, units | Yes (no browser or file-based) | No |
| Layout at 320, 360, 390, 430 px; reflow; 200 % zoom; 24 px targets | Yes, as a first pass; note that viewport emulation is not a phone | Spot-check one real phone per OS |
| Functional offline: banner, "No saved data", leak tests, update flow | Yes, Chromium and WebKit (labelled "approximation" for WebKit) | One real-device pass for airplane mode |
| Timing budgets (LCP, TBT, map-ready) | Lab proxy only (Chromium, throttled) | **Yes**: a low-end Android; the number is not a phone result until measured there |
| WebGL context loss, memory pressure, thermal | No (WebGL off in T13 is a different test) | **Yes**, low-end Android and an older iPhone |
| iOS Add to Home Screen, standalone, `apple-touch-icon`, standalone detection | No (WebKit cannot do it) | **Yes**, iPhone |
| Android WebAPK install, launch standalone, airplane mode | No (Chromium installability audit only checks the manifest) | **Yes**, Chrome on Android |
| Storage quota, eviction after idle, `navigator.storage.persist()` | No | **Yes**: iPhone installed and tab; Android |
| Shared-phone sign-out and session storage (Pip layer 9) | Partly (cache and storage inspection) | **Yes**, a walkthrough on both OSes |
| VoiceOver (map controls, table, banner, live status) | No | **Yes**, iPhone with VoiceOver |
| TalkBack | No | **Yes**, Android with TalkBack |
| Safe areas, notch, dynamic island, on-screen keyboard overlap, orientation | Partly | **Yes** |

- Fix: the owner is asked to name the devices (minimum: one recent and one older iPhone with the iOS versions recorded; one low-end and one mid-range Android with Chrome versions; VoiceOver and TalkBack enabled). Until then, the Quality report lists each row above as "not run". If no devices exist, an owner choice is a cloud device service, which is a cost and a data-handling question (it needs Vera and the Free-plan stance, so I do not propose it myself).
- The 4x CPU throttle is not a substitute. I will not accept "Chromium throttled" as evidence of a phone result in the sign-off.

### Q-7 (minor): Smaller points
1. Juno T13 "force-disable WebGL in Playwright": give the mechanism (a Chromium launch argument, or stubbing `getContext` to return null via `addInitScript`). The second works in WebKit too. Test both a missing context and a lost context (`WEBGL_lose_context` extension), since the failure modes differ. Assert the table is visible, a message states that the map is unavailable, and focus is not lost.
2. Juno §6.2 "table first": the test must also prove the table is usable without JavaScript for the map chunk, and that the table, not the map, is what a screen reader gets as the landmark and heading structure. Add a heading-order and landmark test.
3. Suppression at 49/51% (T8) tests the rule. Add a UI test that a suppressed tract shows "insufficient data" with the hatch plus legend plus table row (colour-alone rule, 1.4.1).
4. The five labels, unit, source, release, date and caveat are checked by a "component test" (T14). Define the DOM contract (test ids or roles) so the same assertions run offline (F1) and on the map route.
5. Language: LST units read aloud (degC) and "land surface temperature" must be exact text. A string-level test against a label fixture is cheap.
6. Pip §3 layer 6 asserts "no cache key contains token, code= or access_token" but the check on Cache Storage keys does not cover IndexedDB or localStorage. State that scope, as sign-out purge is only about caches.
7. "Mock" labelling: section 9 uses "[mock]" and "live". Adopt the same naming in test titles and file names (`mock_` prefix) as the automated-testing skill says, and in the Quality report columns: run, passed, failed, not run, mocked.
8. Pip §8 test inventory says "Playwright ... Not yet written and nothing has run." Good. Add the test file locations (`tests/e2e/offline/*.spec.ts`, `tests/unit/sw/*.test.mjs`, `tests/perf/`) so the suites are in the right owner folder (tests/ is mine).

## Answers to the questions asked
- Concrete and runnable? Pip's F1-F10: mostly yes, with the Q-4 gaps. Juno's T1-T15: T2, T6, T7, T8, T13, T15 are close; T1, T3, T4, T5, T10 need thresholds or a profile (Q-2, Q-3); T9 and T11 wait on step 11 and decision 8.
- Performance budgets measurable on a throttled phone? Byte budgets yes (CI). Time budgets do not exist. Throttled-phone measurement requires a real low-end Android; lab throttling is Chromium-only and is a proxy (Q-2, Q-6).
- WCAG 2.2 AA coverage: automated axe is planned; manual keyboard, 2.5.7, 2.5.8, 2.4.11, 1.4.11 and screen-reader tests are not specified (Q-1, Q-5).
- Keyboard access to the map: untested in the plan (Q-1).
- Data-table-first approach: the right design and my preferred conformance path. It needs its own tests (value parity map/table, table semantics, no-WebGL, no-JS-for-map) (Q-1, Q-7).
- Offline tests: well designed, with the gaps in Q-4.
- Device matrix: absent; see Q-6.

## What I did not check
- No WCAG 2.2, Playwright or MapLibre page was read this session (no web access). Statements about Playwright's throttling being Chromium-only, `setOffline` scope and SW options come from my knowledge and are marked unverified; they must be confirmed against the Playwright docs before they become requirements.
- I did not open the other sections of design-review.md, Vera's and Dev's test lists, or the knowledge folders.
- No test was written or run. Nothing in this review is a test result.

## Decisions for the owner
1. Which real devices exist for the pre-release check, and whether a cloud-device service is acceptable (Vera to review cost and data handling).
2. Whether the Quality gate may be signed with real-device rows "not run" (my recommendation: no for VoiceOver, iPhone install and a low-end Android timing, yes with a labelled limitation for the rest at pilot).

## Summary
Both plans are honest about being designs and the geospatial tests list the right failure modes. The reviewed material is not yet a runnable test plan. It lacks the pass/fail thresholds, a named throttle profile, time budgets, keyboard and 1.4.11 tests for the map, and a device matrix. Verdict: revise, with Q-1, Q-2, Q-3, Q-4 and Q-6 as the items to close before I sign.

## Uncertainty and limits
See "What I did not check". I had no web access, so every WCAG and Playwright statement is unverified recollection and is flagged as such.

## Files changed
None. This review is returned as text for the main session to save.

## Needs review by
Vera (reviews my work). Authors to respond: Juno, Pip. Rowan to reconcile.
