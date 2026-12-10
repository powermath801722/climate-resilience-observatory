---
title: Install paths on iPhone/iPad and Android
agent: pwa-mobile-engineer
sources:
  - {url: "https://web.dev/learn/pwa/installation", retrieved: "2026-12-10", institution: "Google web.dev (page last updated 2024-09-20)"}
  - {url: "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable", retrieved: "2026-12-10", institution: "MDN"}
summary: How installation actually happens on iOS/iPadOS (manual Share > Add to Home Screen, standalone only, apple-touch-icon) and Android (WebAPK vs browser-badged shortcut vs QuickApp), with what each path can and cannot do.
related: [knowledge/pwa-mobile-engineer/docs/01-manifest-and-installability.md, knowledge/ux-designer-apple-hig/examples/resident-hot-neighbourhood-journey.md]
---

# iOS and Android install paths

## 1. iOS and iPadOS

| Fact | Source |
|---|---|
| No browser install prompt; users add manually via the Share menu: Share → Add to Home Screen → confirm (editable) name → Add | web.dev |
| iOS 16.3 and earlier: install only from Safari. iOS 16.4 and later: from the Share menu in Safari, Chrome, Edge, Firefox and Orion | MDN |
| Only `standalone` display is supported: `minimal-ui` falls back to a browser shortcut; `fullscreen` falls back to standalone | web.dev |
| Add `<link rel="apple-touch-icon" href="/icons/ios.png">`; without it the home-screen icon is a screenshot of the page | web.dev |
| Installed apps appear on the home screen, Spotlight, Siri Suggestions and App Library search; no badging or app shortcuts | web.dev |
| `beforeinstallprompt` is not supported | MDN |
| Safari on macOS Sonoma (Safari 17) and later: File → Add to Dock for any web app | MDN |

**Consequence:** the app needs an in-app "How to install on iPhone" help item with those steps, reachable from the same
place on every page (WCAG 2.2 SC 3.2.6 Consistent Help). Never show an "Install" button that does nothing on iOS.

## 2. Android

| Path | When | What it gets | Source |
|---|---|---|---|
| **WebAPK** | Chrome on devices with Google Mobile Services; Samsung Internet on Samsung devices | launcher and home-screen icon, listed in Settings → Apps, can update icon/metadata, cannot install twice | web.dev, MDN |
| **Shortcut** | Firefox, Edge, Opera, Brave, Samsung Internet on non-Samsung devices; Chrome if minting fails or criteria not met | browser-badged home-screen icon; not in launcher or Settings; no install-only capabilities; can't update icon; can be added many times sharing one storage | web.dev |
| **QuickApp** | some Huawei/ZTE browsers | similar to a shortcut, badged | web.dev |

Install UI wording varies ("Install" vs "Add to Home screen"), and prompts differ by device (web.dev).

## 3. What this means for testing

- Chromium installability can be tested in CI; WebKit in Playwright approximates Safari but **is not a device**
  (pwa-development skill). Record "real-device check not done" when it was not done.
- Test the shortcut path too (Firefox on Android): it shares storage with the browser, so offline behaviour may differ.

## Limitations

- The web.dev page was last updated 2024-09-20; iOS behaviour may have changed since. MDN (modified 2026-10-06) is newer
  and agrees on the Share-menu path.
- Storage eviction rules for home-screen web apps on iOS were not researched; do not promise that the offline release
  survives indefinitely.

## How this applies to the Observatory

Write device-specific install help (iOS steps; Android "Install" menu) and keep the core public experience identical
whether or not the app is installed: installation is an enhancement, not a gate.
