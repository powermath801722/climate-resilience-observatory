---
title: Web app manifest fields and installability criteria
agent: pwa-mobile-engineer
sources:
  - {url: "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable", retrieved: "2026-12-10", institution: "MDN (page last modified 2026-10-06)"}
  - {url: "https://web.dev/articles/add-manifest", retrieved: "2026-12-10", institution: "Google web.dev"}
  - repo: docs/architecture/system-architecture.md (PWA shell row; public/manifest.webmanifest layout)
  - repo: docs/architecture/platform-limits.md section 5
summary: The manifest members Chromium requires for installability, the HTTPS rule, what id/scope/start_url/display do, and which fields only matter on Android. Encoded in examples/validate_manifest.mjs.
related: [knowledge/pwa-mobile-engineer/docs/02-ios-and-android-install-paths.md, knowledge/pwa-mobile-engineer/examples/validate_manifest.mjs]
---

# Manifest and installability

## 1. Required for Chromium-based browsers (MDN, 2026-12-10)

Chromium browsers (Chrome, Samsung Internet, Edge) require:

- `name` **or** `short_name`
- `icons` containing a **192px and a 512px** icon
- `start_url`
- `display` and/or `display_override`
- `prefer_related_applications` `false` or absent

Every page of a multi-page PWA must reference the manifest with `<link rel="manifest" href="...">`.

**Serving:** installable only over `https`, or `localhost` / `127.0.0.1` in development; stricter than "secure
context" (which also treats `file://` as secure).

A service worker is **not** an installability requirement on MDN's page, though most PWAs use one for offline.

## 2. Member details (web.dev add-manifest, 2026-12-10)

| Member | What it does | Our choice |
|---|---|---|
| `name` / `short_name` | `name` at install; `short_name` where space is limited | both |
| `icons` | array of objects; each **must** have `src`, `sizes`, `type`; `"purpose": "any maskable"` for maskable/adaptive icons; Chromium needs 192 and 512 | 192, 512 and a separate maskable 512 |
| `id` | explicit app identity; removes dependence on `start_url` / manifest location so those can change later | set it once and never change |
| `start_url` | required; where the app opens; send people "straight into your app" | `/map` (public), never an authenticated route |
| `scope` | URLs considered part of the app; default is the start URL's directory; `start_url` must be inside scope | `/` |
| `display` | `fullscreen`, `standalone`, `minimal-ui`, `browser`; spec fallback chain fullscreen → standalone → minimal-ui → browser | `standalone` |
| `display_override` | ordered preferences considered before `display` | not needed |
| `background_color` | splash screen on first mobile launch | neutral |
| `theme_color` | toolbar colour; should match `<meta name="theme-color">` | Sable chooses |
| `description`, `screenshots` | shown in the install prompt **on Android only** (MDN) | include |

## 3. Install promotion

`beforeinstallprompt` fires when the browser decides the app is installable; the page can `preventDefault()` and later
call `prompt()` from its own button. **Not supported on iOS** (MDN). Installability checks can take several seconds after
load (web.dev), so do not show a custom install button until the event fires.

## Limitations

- Requirements above are for Chromium; Firefox does not support manifest-based install (MDN). Safari behaviour is in
  docs/02.
- The validator checks declared icon sizes, not that the PNG files have those pixel dimensions.

## How this applies to the Observatory

ADR-0008 requires a manifest validation test; `examples/validate_manifest.mjs` is that test's rule set. Add a CI step
that also opens each icon and checks its real dimensions.
