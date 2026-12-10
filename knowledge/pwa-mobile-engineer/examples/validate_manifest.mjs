// Validate web app manifest objects against the installability fields documented by MDN and web.dev.
//
// Worked example for knowledge/pwa-mobile-engineer (step 8). Node 22, no dependencies, no network.
// Run from the repo root:  node knowledge/pwa-mobile-engineer/examples/validate_manifest.mjs
//
// Rules and where they come from (all fetched 2026-12-10):
//  R1 name or short_name ............................ MDN "Making PWAs installable" (Chromium required members); web.dev add-manifest
//  R2 icons include 192x192 and 512x512 ............. MDN (Chromium); web.dev ("at least a 192x192 pixel icon and a 512x512 pixel icon")
//  R3 each icon has src, sizes, type ................ web.dev add-manifest ("Each object must include the src, a sizes property, and the type")
//  R4 start_url present ............................. MDN (Chromium); web.dev ("start_url is a required property")
//  R5 display and/or display_override ............... MDN (Chromium)
//  R6 prefer_related_applications false or absent ... MDN (Chromium)
//  R7 start_url inside scope ........................ web.dev ("The start_url must be in the scope")
//  R8 display value is a known mode ................. web.dev display table (fullscreen, standalone, minimal-ui, browser)
// Advisory (warnings, not failures):
//  A1 id set (web.dev: removes dependency on start_url/manifest location)
//  A2 iOS/iPadOS support only standalone; minimal-ui falls back to a browser shortcut (web.dev learn/pwa/installation)
//  A3 a maskable icon present (web.dev: "purpose": "any maskable")
//  A4 description and screenshots shown in the Android install prompt only (MDN)
//  A5 HTTPS is a SERVING requirement (MDN: https, localhost or loopback); it cannot be checked from the manifest alone.
// Project rule: start_url must not point at an authenticated route (/agents, /admin) - pwa-development skill.

const KNOWN_DISPLAY = new Set(['fullscreen', 'standalone', 'minimal-ui', 'browser']);
const AUTH_ROUTES = [/^\/agents\b/, /^\/admin\b/, /^\/api\//];

function hasSize(icons, size) {
  return icons.some((i) => typeof i.sizes === 'string' && i.sizes.split(/\s+/).includes(size));
}

export function validateManifest(m, base = 'https://observatory.example/') {
  const errors = [];
  const warnings = [];
  if (!(typeof m.name === 'string' && m.name.trim()) && !(typeof m.short_name === 'string' && m.short_name.trim())) {
    errors.push('R1 name or short_name required');
  }
  const icons = Array.isArray(m.icons) ? m.icons : [];
  if (!hasSize(icons, '192x192')) errors.push('R2 icon 192x192 missing');
  if (!hasSize(icons, '512x512')) errors.push('R2 icon 512x512 missing');
  icons.forEach((ic, k) => {
    for (const f of ['src', 'sizes', 'type']) if (!ic[f]) errors.push(`R3 icons[${k}] missing ${f}`);
  });
  if (!m.start_url) errors.push('R4 start_url required');
  if (!m.display && !(Array.isArray(m.display_override) && m.display_override.length)) {
    errors.push('R5 display or display_override required');
  }
  if (m.prefer_related_applications === true) errors.push('R6 prefer_related_applications must be false or absent');
  if (m.display && !KNOWN_DISPLAY.has(m.display)) errors.push(`R8 unknown display mode ${JSON.stringify(m.display)}`);
  if (m.start_url) {
    const start = new URL(m.start_url, base);
    const scope = new URL(m.scope ?? './', new URL(m.start_url, base)); // default scope ~ start_url directory
    if (!start.href.startsWith(scope.href)) errors.push(`R7 start_url ${start.pathname} outside scope ${scope.pathname}`);
    if (AUTH_ROUTES.some((r) => r.test(start.pathname))) errors.push(`PROJECT start_url ${start.pathname} is an authenticated route`);
  }
  if (!m.id) warnings.push('A1 no id: app identity will depend on start_url/manifest location');
  if (m.display === 'minimal-ui') warnings.push('A2 minimal-ui: iOS/iPadOS falls back to a browser shortcut');
  if (!icons.some((i) => String(i.purpose ?? '').split(/\s+/).includes('maskable'))) warnings.push('A3 no maskable icon');
  if (!m.description || !Array.isArray(m.screenshots)) warnings.push('A4 no description/screenshots (Android richer install UI only)');
  warnings.push('A5 HTTPS must be checked on the served origin, not in the manifest');
  return { ok: errors.length === 0, errors, warnings };
}

// ---- Sample manifests -------------------------------------------------------------------------------------
const proposed = {
  id: '/',
  name: 'Climate Resilience and Urban Heat Intelligence Observatory',
  short_name: 'Heat Observatory',
  description: 'Public research map and evidence library on urban heat in South Florida (pilot).',
  start_url: '/map',
  scope: '/',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#1f3b57',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  screenshots: [{ src: '/screens/map-narrow.png', sizes: '1080x1920', type: 'image/png' }],
};

const broken = {
  short_name: 'Heat',
  start_url: '/agents',
  scope: '/map/',
  display: 'minimal-ui',
  prefer_related_applications: true,
  icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
};

for (const [label, m] of [['proposed Observatory manifest (illustrative)', proposed], ['deliberately broken manifest', broken]]) {
  const r = validateManifest(m);
  console.log(`--- ${label}`);
  for (const e of r.errors) console.log(`ERROR   ${e}`);
  for (const w of r.warnings) console.log(`WARNING ${w}`);
  console.log(`RESULT  ${r.ok ? 'PASS' : 'FAIL'} (${r.errors.length} errors, ${r.warnings.length} warnings)\n`);
}
const okGood = validateManifest(proposed).ok;
const okBad = !validateManifest(broken).ok;
console.log(`summary: proposed passes=${okGood}; broken rejected=${okBad}`);
console.log('not checked here: icon files exist with the stated pixel sizes; HTTPS; <link rel="manifest"> on every page;');
console.log('                  <link rel="apple-touch-icon"> in HTML for iOS (web.dev recommends it).');
process.exitCode = okGood && okBad ? 0 : 1;
