# ILLUSTRATIVE accessibility finding and audit summary (not a real audit)

Status: **illustrative**. No app exists yet; routes, results and devices below are invented to show the expected format.
Nothing here is a finding about the Observatory. Format follows the accessibility-audit skill step 7 and
methods/01-honest-test-reporting.md.

## Audit header
| Field | Value |
|---|---|
| Commit | `<sha>` (placeholder) |
| Date (UTC) | `<date>` |
| Scope | `/` signed out; `/map` with layer panel open; `/agents` as super_admin |
| Not in scope | iOS VoiceOver on a real device (no device available); `/admin` |
| axe | `@axe-core/playwright` `<version>`, tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`; CI run `<url>` |
| Keyboard | manual, desktop Chromium `<version>` and WebKit `<version>` |
| Screen reader | NVDA `<version>` + Firefox `<version>` on Windows (real machine); TalkBack: **not tested** |

## Finding QA-A11Y-EXAMPLE-01 (illustrative)
| Field | Value |
|---|---|
| Route / state | `/map`, layer panel open as a bottom sheet at 390 CSS px width |
| Criterion | WCAG 2.2 SC 2.4.11 Focus Not Obscured (Minimum), Level AA |
| Severity | major (focus lost for keyboard users on phones; not a blocker because the data table route is unaffected) |
| Method | keyboard (manual); axe reported no violation on this state, which is expected: the issue depends on layout |
| Steps | 1. Open `/map` at 390 px. 2. Open "Layers". 3. Tab past the last toggle. |
| Expected | the focused "Zoom in" button is at least partially visible |
| Actual | focus moves to "Zoom in", which is entirely behind the sheet |
| Evidence | screenshot `<path>`, Playwright trace `<path>` (contains no secrets: local stack, test user) |
| Suggested fix (for the owner of the component, not Quinn) | close or resize the sheet when focus leaves it, or scroll the focused control into view |
| Re-test | `<date>`, result `<pass/fail>` |

## Summary line as it would appear in the release report
`axe: 0 violations on 3 routes x 4 states (live, CI <url>); 2 incomplete items reviewed manually; keyboard: 1 major
(QA-A11Y-EXAMPLE-01); screen reader: NVDA pass on 3 routes, TalkBack and VoiceOver not tested; verdict: block until
QA-A11Y-EXAMPLE-01 is fixed or the owner accepts it.`
