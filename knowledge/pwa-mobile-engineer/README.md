# Knowledge: pwa-mobile-engineer (Pip)

Who uses it: Pip, before touching the manifest, service worker, offline behaviour, install UI or phone layouts. Deeper
than the preloaded skills (pwa-development, automated-testing, accessibility-audit); read on demand.

Last updated: 2026-12-10 (step 8).

## Reading order

1. `docs/03-service-worker-caching-strategies.md`: strategies and the never-cache list (most safety-critical).
2. `methods/01-observatory-caching-policy.md`: our route table and the tests.
3. `docs/01-manifest-and-installability.md`: required members and HTTPS.
4. `docs/02-ios-and-android-install-paths.md`: what installation means on each platform.
5. `methods/02-offline-release-labelling.md`: banners, live layers, copy patterns.
6. `examples/` (run them), `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| Will this manifest install on Chrome/Android? | docs/01, examples/validate_manifest.mjs |
| Why is there no install button on iPhone? | docs/02 |
| Can I cache this response? | docs/03 section 3, methods/01, examples/cache_policy.mjs |
| What does the user see offline? | methods/02, examples/cache_policy.mjs (offlineLabel) |
| Which tests prove no private data is cached? | methods/01 |

## Examples (Node 22, no dependencies)

```
node knowledge/pwa-mobile-engineer/examples/validate_manifest.mjs   # manifest rules R1-R8 + advisories
node knowledge/pwa-mobile-engineer/examples/cache_policy.mjs        # SW routing decisions + offline label
```
