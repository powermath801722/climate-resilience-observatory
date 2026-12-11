# PWA layer

- `sw.js` + `policy.js`: service worker and its pure rules (`decide`, `shouldStore`, `cachesToDelete`, `purgePrivate`, `saveRelease`).
  The build must copy `sw.js` to `/sw.js` (served `Cache-Control: no-cache`) and `policy.js` to `/pwa/policy.js`, and replace
  `__BUILD_ID__` and `BUILD_PRECACHE` (hashed assets, public routes). Netlify headers are Nico's; CSP `worker-src 'self'` is Vera's.
- `register.js`: ES module; call `initPwa()` once and `purgePrivate(window)` on sign-out (supabase-auth-engineer wires it).
- `make_icons.py`: generates placeholder PNG icons (flat disc on theme colour). Sable should supply final artwork.
- Head tags for the front end (Rowan): `<link rel="manifest" href="/manifest.webmanifest">`,
  `<link rel="apple-touch-icon" href="/icons/ios-180.png">`, `<meta name="theme-color" content="#0b3d5c">`.
- Not built: iOS install help item, "Save for offline" UI, offline map tiles (v1 network-only).
