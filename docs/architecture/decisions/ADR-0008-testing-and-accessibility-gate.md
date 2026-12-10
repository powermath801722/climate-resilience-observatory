# ADR-0008: CI gate with Playwright + axe-core, accessible charts, and installable-PWA checks

- Status: accepted (proposed 2026-12-10)

## Context
Every agent PR must be blocked unless CI passes (ADR-0001). The app must be accessible and installable on Android and iOS.
Playwright documents accessibility testing with `@axe-core/playwright` (`AxeBuilder`, `withTags` for WCAG A/AA). Chromium install
requires a manifest with `name` or `short_name`, 192x192 and 512x512 icons and `start_url`, served over HTTPS; iOS/iPadOS has no
install prompt (users use Share -> Add to Home Screen). Chart options with documented accessibility features include Observable Plot
(`ariaLabel`/`ariaDescription`) and Highcharts (accessibility module with keyboard navigation and screen-reader support; licence not
checked).

## Decision
- Required checks on `main`: build + typecheck, unit tests, pgTAP RLS tests, Playwright e2e on Chromium and WebKit, axe scan of
  every route with tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` (axe tags are listed one by one and do not include lower levels; there is no `wcag22a` tag, so WCAG 2.2 Level A criteria need manual checks) (zero violations, explicit documented exclusions only), manifest
  validation test (fields + icon sizes), allow-list diff check, bundle secret scan.
- Charts: Observable Plot by default, always paired with a data table and text summary; Highcharts only if the human accepts its
  licence.
- iOS: in-app instructions for Add to Home Screen; do not rely on `beforeinstallprompt`.

## Consequences
- Automated axe checks catch only a subset of issues; schedule manual screen-reader passes before releases.
- WebKit runs in CI approximate iOS Safari but do not replace device testing.

## Sources (retrieved 2026-12-10)
- https://playwright.dev/docs/accessibility-testing
- https://web.dev/articles/add-manifest
- https://web.dev/learn/pwa/installation
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
- https://observablehq.com/plot/features/accessibility
- https://www.highcharts.com/docs/accessibility/accessibility-module-feature-overview
