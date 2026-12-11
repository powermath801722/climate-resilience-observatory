// End-to-end and accessibility runner (step 12A, Release 1). Chromium only: WebKit and Firefox are not installed in this environment.
// Usage: npm run build (with VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY set to placeholders), then npm run test:e2e.
// It serves dist/ itself on localhost, applying public/_redirects (tract shell, real 404) and the headers of public/_headers (CSP etc.).
// Results: tests/e2e/artifacts/results.json (+ screenshots of failures). Tests whose title carries [mock] use fixtures from tests/e2e/fixtures/.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { buildMockRelease, mockAlerts, MOCK_VERSION, TRACT_OK, TRACT_NULL, TRACT_SUPPRESSED, VALUE_OK } from './fixtures/mock_release.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const DIST = process.env.E2E_DIST ? path.resolve(process.env.E2E_DIST) : path.join(ROOT, 'dist'); // E2E_DIST lets a run use a private copy of the build
const ART = path.join(HERE, 'artifacts');
const PORT = 4175;
const BASE = `http://localhost:${PORT}`;
if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('dist/ missing: run npm run build first'); process.exit(2); }
fs.rmSync(ART, { recursive: true, force: true }); fs.mkdirSync(ART, { recursive: true });

// ---------- static server that applies _redirects and _headers ----------
const headerBlock = fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8').split('\n');
const globalHeaders = {};
{ let on = false; for (const l of headerBlock) { if (/^\/\*\s*$/.test(l)) { on = true; continue; } if (on && /^\S/.test(l)) break; if (on && l.trim() && !l.trim().startsWith('#')) { const i = l.indexOf(':'); globalHeaders[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace('__SUPABASE_HOST__', 'placeholder.supabase.co'); } } }
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.geojson': 'application/geo+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, BASE).pathname);
  if (/^\/atlas\/tract\/.+/.test(p)) p = '/atlas/tract/index.html';
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST)) { res.writeHead(400); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  let status = 200;
  if (!fs.existsSync(f)) { f = path.join(DIST, '404.html'); status = 404; }
  const h = { ...globalHeaders, 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' };
  if (/^\/assets\//.test(p)) h['Cache-Control'] = 'public, max-age=31536000, immutable';
  res.writeHead(status, h); const st = fs.createReadStream(f); st.on('error', () => res.destroy()); st.pipe(res);
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

// ---------- harness ----------
const results = []; const cspSeen = []; const expectedNoise = {};
const VIEWPORTS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  tablet: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
};
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const slug = (s) => s.replace(/[^a-z0-9]+/gi, '_').slice(0, 90);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

function record(name, status, detail = '', { mock = false, shot = null } = {}) { results.push({ name, status, detail, mock, shot }); console.log(`${status.toUpperCase().padEnd(8)} ${mock ? '[mock] ' : ''}${name}${detail ? ' :: ' + detail.split('\n')[0].slice(0, 200) : ''}`); }

async function newPage(vp, { webgl = true, mockRelease = null, alerts = null, route = null } = {}) {
  const ctx = await browser.newContext({ ...VIEWPORTS[vp], serviceWorkers: 'block', baseURL: BASE });
  const log = { console: [], pageerrors: [], failed: [], requests: [], csp: [] };
  await ctx.addInitScript(() => { addEventListener('securitypolicyviolation', (e) => console.error(`CSPV ${e.violatedDirective} blocked=${e.blockedURI} src=${e.sourceFile}:${e.lineNumber}`)); });
  if (!webgl) await ctx.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/i.test(t) ? null : o.call(this, t, ...a); }; });
  const state = { release: mockRelease, alerts, mode: 'serve' };
  await ctx.route('**/data/releases/**', (r) => {
    const u = new URL(r.request().url()).pathname;
    if (state.mode === 'abort') return r.abort('internetdisconnected');
    if (typeof state.release === 'function') return state.release(r, u);
    if (state.release && state.release[u] !== undefined) return r.fulfill({ status: 200, contentType: 'application/json', body: state.release[u] });
    return r.continue();
  });
  await ctx.route('**/api/alerts', (r) => (state.alerts ? state.alerts(r) : r.continue()));
  await ctx.route('**/data/geometry/**', (r) => { const u = new URL(r.request().url()).pathname; if (state.mode === 'abort') return r.abort('internetdisconnected'); if (state.release && typeof state.release !== 'function' && state.release[u] !== undefined) return r.fulfill({ status: 200, contentType: 'application/json', body: state.release[u] }); return r.continue(); });
  const page = await ctx.newPage(); page.setDefaultTimeout(15000);
  page.on('console', (m) => { if (m.type() === 'error') log.console.push({ text: m.text(), url: m.location()?.url || '' }); });
  page.on('pageerror', (e) => log.pageerrors.push(String(e)));
  page.on('requestfailed', (r) => { if (r.failure()?.errorText !== 'net::ERR_INTERNET_DISCONNECTED') log.failed.push(`${r.url()} ${r.failure()?.errorText}`); });
  page.on('request', (r) => log.requests.push(r.url()));
  return { ctx, page, log, state };
}
/** Console errors that are not explained: the static server has no /api/alerts function and the real no_release state IS a 404 on CURRENT. */
function unexplained(log, label) {
  const out = [];
  for (const c of log.console) {
    if (/^Failed to load resource/.test(c.text) && /\/data\/releases\/CURRENT$|\/api\/alerts$/.test(c.url)) { expectedNoise[c.url.replace(BASE, '')] = (expectedNoise[c.url.replace(BASE, '')] || 0) + 1; continue; }
    if (/^CSPV|Content Security Policy|Refused to/.test(c.text)) cspSeen.push({ where: label, text: c.text.slice(0, 300) });
    out.push(c.text.slice(0, 300));
  }
  return [...out, ...log.pageerrors.map((e) => 'pageerror: ' + e.slice(0, 300)), ...log.failed.map((f) => 'requestfailed: ' + f)];
}
async function settle(page) { await page.waitForLoadState('load'); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(250); }
async function shot(page, name) { const f = path.join(ART, slug(name) + '.png'); try { await page.screenshot({ path: f, fullPage: true }); return path.relative(ROOT, f); } catch { return null; } }
/** Run one named check on a page; failures get a screenshot. */
async function check(name, page, fn, opts = {}) {
  try { const d = await fn(); record(name, 'passed', typeof d === 'string' ? d : '', opts); return true; }
  catch (e) { record(name, 'failed', String(e.message || e), { ...opts, shot: await shot(page, name) }); return false; }
}
async function pool(items, n, fn) { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); }

// ---------- 1. every route x viewport: loads, no console errors, axe, reflow ----------
function distRoutes() {
  const out = [];
  const walk = (d, rel) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (['assets', 'data', 'icons', 'pwa'].includes(e.name) && rel === '') continue; walk(f, rel + '/' + e.name); } else if (e.name === 'index.html') out.push(rel || '/'); } };
  walk(DIST, '');
  const ev = out.filter((r) => r.startsWith('/evidence/') && r !== '/evidence');
  const rest = out.filter((r) => !ev.includes(r)).map((r) => (r === '/' ? r : r + '/'));
  const routes = [...rest, '/evidence/' + path.basename(ev.find((r) => /benz2021|stevens2026/.test(r)) || ev[0]) + '/', `/atlas/tract/${TRACT_OK}`, '/does-not-exist-e2e'];
  return { routes: [...new Set(routes)].sort(), evidenceTotal: ev.length };
}
const { routes, evidenceTotal } = distRoutes();
console.log(`Routes: ${routes.length}; evidence pages in dist: ${evidenceTotal} (one tested)`);
const jobs = routes.flatMap((r) => Object.keys(VIEWPORTS).map((vp) => ({ r, vp })));
await pool(jobs, 4, async ({ r, vp }) => {
  const label = `${vp} ${r}`; const { ctx, page, log } = await newPage(vp);
  try {
    const resp = await page.goto(r, { waitUntil: 'load' }); await settle(page);
    const is404 = r === '/does-not-exist-e2e';
    await check(`route load, no console errors: ${label}`, page, async () => {
      const st = resp.status();
      if (is404 ? st !== 404 : st >= 400) throw new Error(`HTTP ${st}`);
      if (is404) log.console = log.console.filter((c) => c.url !== BASE + r); // Chromium logs the 404 of the document itself; that is the expected 404 page
      const un = unexplained(log, label); if (un.length) throw new Error(un.join(' | '));
      if (!(await page.title()).trim()) throw new Error('empty <title>');
      if (!(await page.locator('main, [role=main]').count())) throw new Error('no main landmark');
      if (!(await page.locator('h1').count())) throw new Error('no h1');
    });
    await check(`axe wcag2a/2aa/21a/21aa/22aa: ${label}`, page, async () => {
      const a = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      if (a.violations.length) throw new Error(a.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length} nodes; e.g. ${v.nodes[0].target.join(' ')}; ${v.helpUrl})`).join('\n'));
      return `${a.passes.length} rules passed, ${a.incomplete.length} incomplete`;
    });
    if (vp === 'phone') await check(`reflow at 320 CSS px (1.4.10), no horizontal scroll: ${r}`, page, async () => {
      await page.setViewportSize({ width: 320, height: 640 }); await page.waitForTimeout(150);
      const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (o.sw > o.cw + 1) throw new Error(`scrollWidth ${o.sw} > clientWidth ${o.cw}`);
    });
  } catch (e) { record(`route ${label}`, 'failed', String(e.message), { shot: await shot(page, 'route ' + label) }); }
  await ctx.close();
});

// ---------- 2. keyboard passes ----------
async function keyboardPass(page, label, max = 70) {
  const stops = []; let prevKey = null, same = 0;
  await page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0); });
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return { body: true };
      const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
      const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none');
      let covered = false;
      if (r.width && r.height && r.top >= 0 && r.bottom <= innerHeight) { const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); covered = !!t && !(e === t || e.contains(t) || t.contains(e)); }
      const key = (e.id ? '#' + e.id : e.tagName) + '|' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 30) + '|' + Math.round(r.top + scrollY) + ',' + Math.round(r.left);
      return { key, tag: e.tagName, text: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40), ring, covered, tabindex: e.getAttribute('tabindex'), visible: r.width > 0 && r.height > 0 };
    });
    if (s.body) { stops.push(s); break; }
    if (s.key === prevKey) { same++; if (same >= 2) { stops.push({ ...s, trap: true }); break; } } else same = 0;
    prevKey = s.key; stops.push(s);
  }
  return stops;
}
async function keyboardChecks(label, url, vp, setup) {
  const { ctx, page, log } = await newPage(vp, setup?.opts || {});
  await page.goto(url); await settle(page); if (setup?.after) await setup.after(page);
  const stops = await keyboardPass(page, label);
  const real = stops.filter((s) => !s.body);
  await check(`keyboard: first Tab stop is a visible skip link: ${label}`, page, async () => {
    await page.evaluate(() => { document.activeElement?.blur?.(); }); await page.goto(url); await settle(page); if (setup?.after) await setup.after(page);
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); return { text: e.textContent.trim(), href: e.getAttribute('href'), inView: r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth }; });
    if (!/skip/i.test(f.text) || !f.href?.startsWith('#')) throw new Error(`first stop is "${f.text}" (${f.href})`);
    if (!f.inView) throw new Error('skip link focused but not visible in viewport');
    await page.keyboard.press('Enter');
    const g = await page.evaluate((h) => { const t = document.querySelector(h); if (!t) return { missing: true }; const a = document.activeElement; return { hash: location.hash, targetFocused: a === t || t.contains(a) }; }, f.href);
    if (g.missing) throw new Error('skip target ' + f.href + ' not found');
    await page.keyboard.press('Tab');
    const after = await page.evaluate((h) => { const t = document.querySelector(h); const a = document.activeElement; return t === a || !!(t.compareDocumentPosition(a) & (Node.DOCUMENT_POSITION_FOLLOWING | Node.DOCUMENT_POSITION_CONTAINED_BY)); }, f.href);
    if (!after) throw new Error('after the skip link, the next Tab stop is not inside or after the target');
  });
  await check(`keyboard: visible focus indicator on every tab stop (${real.length} stops): ${label}`, page, async () => {
    if (real.length < 3) throw new Error('only ' + real.length + ' tab stops reached');
    const bad = real.filter((s) => !s.ring); if (bad.length) throw new Error('no outline/box-shadow on: ' + bad.map((b) => `${b.tag} "${b.text}"`).join('; '));
  });
  await check(`keyboard: no focus trap, focus not obscured (2.4.11): ${label}`, page, async () => {
    const trap = stops.find((s) => s.trap); if (trap) throw new Error(`focus stuck on ${trap.tag} "${trap.text}"`);
    const cov = real.filter((s) => s.covered); if (cov.length) throw new Error('focused element covered by another element: ' + cov.map((c) => `${c.tag} "${c.text}"`).join('; '));
    const pos = real.filter((s) => s.tabindex && Number(s.tabindex) > 0); if (pos.length) throw new Error('positive tabindex used');
    if (!stops.at(-1).body && real.length >= 70) return 'cap of 70 stops reached without leaving the page; no repeat seen';
  });
  await check(`keyboard: tab order follows DOM order: ${label}`, page, async () => {
    // Sequential order without positive tabindex is DOM order by definition (HTML spec); checked via the "no positive tabindex" assertion above. Visual-vs-DOM order checked on stops' document positions:
    const ys = real.map((s) => Number(s.key.split('|')[2]?.split(',')[0] ?? 0));
    let backJumps = 0; for (let i = 1; i < ys.length; i++) if (ys[i] < ys[i - 1] - 400) backJumps++;
    if (backJumps > 1) throw new Error(`${backJumps} large upward jumps in focus order`);
  });
  await ctx.close();
  return stops;
}
for (const vp of ['phone', 'desktop']) {
  await keyboardChecks(`${vp} /atlas (real no_release)`, '/atlas/', vp);
  await keyboardChecks(`${vp} /atlas (ok [mock])`, '/atlas/', vp, { opts: { mockRelease: buildMockRelease() } });
  await keyboardChecks(`${vp} /atlas with map, canopy layer (ok [mock])`, '/atlas/?layer=canopy_mock', vp, { opts: { mockRelease: buildMockRelease() } });
  await keyboardChecks(`${vp} /atlas/table (ok [mock])`, '/atlas/table/', vp, { opts: { mockRelease: buildMockRelease() } });
  for (const a of ['/adapt/', ...fs.readdirSync(path.join(DIST, 'adapt'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `/adapt/${e.name}/`)]) await keyboardChecks(`${vp} ${a}`, a, vp);
}
// results of keyboard checks on [mock] pages are labelled by name; mark them as mocked
for (const r of results) if (/\[mock\]/.test(r.name)) r.mock = true;

// ---------- 3. release states ----------
const REL_UI = { noRelease: 'No data release has been published yet.', error: 'We could not use the data release. A check failed, so no numbers are shown.', offline: 'You are offline. Showing a saved copy' };
for (const vp of ['phone', 'desktop']) {
  { // no_release (real: dist has no data/releases/CURRENT)
    const { ctx, page, log } = await newPage(vp);
    for (const u of ['/atlas/', '/atlas/table/', `/atlas/tract/${TRACT_OK}`]) {
      await page.goto(u); await settle(page);
      await check(`release no_release (real) shows the no-release message, no table or numbers: ${vp} ${u}`, page, async () => {
        const t = await page.locator('main').innerText(); if (!t.includes(REL_UI.noRelease)) throw new Error('message missing; main text starts: ' + t.slice(0, 120));
        if (await page.locator('main table').count()) throw new Error('a table is shown');
        if (/\d+(\.\d+)?\s*(°C|degC)/.test(t)) throw new Error('a temperature value is shown');
      });
    }
    await ctx.close();
  }
  { // ok [mock]
    const { ctx, page, log } = await newPage(vp, { mockRelease: buildMockRelease() });
    await page.goto('/atlas/table/'); await settle(page);
    await check(`release ok [mock] table shows rows and release version: ${vp}`, page, async () => {
      const t = await page.locator('main').innerText(); if (!t.includes(MOCK_VERSION)) throw new Error('release version not shown');
      if ((await page.locator('main table tbody tr').count()) !== 4) throw new Error('expected 4 rows, got ' + (await page.locator('main table tbody tr').count()));
      if (!t.includes(String(VALUE_OK))) throw new Error('known value ' + VALUE_OK + ' missing');
      const un = unexplained(log, 'ok ' + vp); if (un.length) throw new Error(un.join(' | '));
    }, { mock: true });
    await page.goto(`/atlas/tract/${TRACT_OK}`); await settle(page);
    await check(`release ok [mock] tract page shows value card: ${vp}`, page, async () => { const t = await page.locator('main').innerText(); if (!t.includes(String(VALUE_OK))) throw new Error('value missing:\n' + t.slice(0, 300)); }, { mock: true });
    await check(`axe on ok [mock] tract page: ${vp}`, page, async () => { const a = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze(); if (a.violations.length) throw new Error(a.violations.map((v) => `${v.id} (${v.nodes.length}; ${v.nodes[0].target.join(' ')})`).join('\n')); }, { mock: true });
    await page.goto('/atlas/table/'); await settle(page);
    await check(`axe on ok [mock] table page: ${vp}`, page, async () => { const a = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze(); if (a.violations.length) throw new Error(a.violations.map((v) => `${v.id} (${v.nodes.length}; ${v.nodes[0].target.join(' ')})`).join('\n')); }, { mock: true });
    await page.goto('/atlas/?layer=canopy_mock'); await settle(page); await page.waitForTimeout(800);
    await check(`axe on ok [mock] atlas page (with map): ${vp}`, page, async () => { const a = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze(); if (a.violations.length) throw new Error(a.violations.map((v) => `${v.id} (${v.nodes.length}; ${v.nodes[0].target.join(' ')})`).join('\n')); const un = unexplained(log, 'ok atlas ' + vp); if (un.length) throw new Error('console: ' + un.join(' | ')); }, { mock: true });
    await ctx.close();
  }
}
{ // offline_cached [mock]
  const { ctx, page, state } = await newPage('phone', { mockRelease: buildMockRelease() });
  await page.goto('/atlas/table/'); await settle(page);
  await page.evaluate(async (urls) => { const c = await caches.open('mock-offline'); for (const [u, b] of Object.entries(urls)) await c.put(u, new Response(b, { headers: { 'content-type': 'application/json' } })); }, buildMockRelease());
  state.mode = 'abort'; await page.goto('/atlas/table/'); await settle(page);
  await check('release offline_cached [mock] shows saved-copy banner and rows from cache', page, async () => {
    const t = await page.locator('main').innerText(); if (!t.includes(REL_UI.offline)) throw new Error('offline banner missing; main: ' + t.slice(0, 150));
    if (!(await page.locator('main table tbody tr').count())) throw new Error('no rows from cached copy');
  }, { mock: true });
  state.mode = 'abort'; await ctx.close();
  const b = await newPage('phone', { mockRelease: buildMockRelease() }); b.state.mode = 'abort';
  await b.page.goto('/atlas/table/'); await settle(b.page);
  await check('release offline with NO saved copy [mock] shows error state, no numbers', b.page, async () => { const t = await b.page.locator('main').innerText(); if (!t.includes(REL_UI.error)) throw new Error('error message missing: ' + t.slice(0, 150)); if (await b.page.locator('main table').count()) throw new Error('table shown'); }, { mock: true });
  await b.ctx.close();
}
const errCases = [
  ['CURRENT returns HTTP 500', (r, u) => (u.endsWith('/CURRENT') ? r.fulfill({ status: 500, body: 'boom' }) : r.continue())],
  ['CURRENT is not JSON (HTML with 200)', (r, u) => (u.endsWith('/CURRENT') ? r.fulfill({ status: 200, contentType: 'text/html', body: '<html>captive portal</html>' }) : r.continue())],
  ['CURRENT has an unknown field', (r, u) => (u.endsWith('/CURRENT') ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ version: MOCK_VERSION, manifest_sha256: 'a'.repeat(64), extra: 1 }) }) : r.continue())],
  ['manifest SHA-256 does not match CURRENT', null],
];
for (const [name, h] of errCases) {
  const rel = h ? h : buildMockRelease({ wrongManifestSha: true });
  const { ctx, page } = await newPage('phone', typeof rel === 'function' ? { mockRelease: rel } : { mockRelease: rel });
  for (const u of ['/atlas/', '/atlas/table/', `/atlas/tract/${TRACT_OK}`]) {
    await page.goto(u); await settle(page);
    await check(`release error [mock]: ${name}: error state and no numbers on ${u}`, page, async () => {
      const t = await page.locator('main').innerText();
      if (!t.includes(REL_UI.error)) throw new Error('error message missing; main: ' + t.slice(0, 200));
      if (await page.locator('main table').count()) throw new Error('a table is shown');
      if (t.includes(String(VALUE_OK)) || /\d+(\.\d+)?\s*(°C|degC)/.test(t)) throw new Error('a number is shown');
    }, { mock: true });
  }
  await ctx.close();
}
{ // wrong hash on one layer file
  const { ctx, page } = await newPage('phone', { mockRelease: buildMockRelease({ wrongLayerSha: true }) });
  await page.goto('/atlas/table/'); await settle(page);
  await check('release [mock]: layer file with wrong SHA-256 shows error and none of that layer\'s numbers', page, async () => {
    const t = await page.locator('main').innerText(); if (!t.includes(REL_UI.error)) throw new Error('error missing: ' + t.slice(0, 200)); if (t.includes(String(VALUE_OK))) throw new Error('tampered layer number shown');
  }, { mock: true });
  await ctx.close();
}
{ // CURRENT never answers -> timeout (client timeout is 15 s)
  const { ctx, page } = await newPage('phone', { mockRelease: (r, u) => (u.endsWith('/CURRENT') ? new Promise(() => {}) : r.continue()) });
  await page.goto('/atlas/table/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(17000);
  await check('release error [mock]: CURRENT times out (15 s client timeout) shows error, no numbers', page, async () => { const t = await page.locator('main').innerText(); if (!t.includes(REL_UI.error)) throw new Error('error missing after 17 s: ' + t.slice(0, 150)); }, { mock: true });
  await ctx.close();
}

// ---------- 4. alerts [mock] on / ----------
const ALERT_CASES = [
  ['API success with an active alert', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockAlerts('active')) }), (t) => { if (!/Heat Advisory \[mock\]/.test(t)) throw new Error('alert text missing'); if (/No active NWS heat alert/.test(t)) throw new Error('"no alert" shown with an active alert'); }, 3000],
  ['API success, empty list', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockAlerts('empty')) }), (t) => { if (!/No active NWS heat alert/.test(t)) throw new Error('none-text missing'); if (!/No alert does not mean safe/.test(t)) throw new Error('safety sentence missing'); }, 3000],
  ['API failure HTTP 500', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x"}' }), (t) => { if (!/Can't check alerts now/.test(t)) throw new Error("failure text missing: " + t.slice(0, 160)); if (/No active NWS heat alert/.test(t)) throw new Error('failure shown as "none"'); }, 3000],
  ['API returns 200 with HTML (not JSON)', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html>x</html>' }), (t) => { if (!/Can't check alerts now/.test(t)) throw new Error('failure text missing'); if (/No active NWS heat alert/.test(t)) throw new Error('shown as none'); }, 3000],
  ['API timeout (never answers; 10 s client timeout)', () => new Promise(() => {}), (t) => { if (!/Can't check alerts now/.test(t)) throw new Error('failure text missing after 11.5 s: ' + t.slice(0, 160)); if (/No active NWS heat alert/.test(t)) throw new Error('timeout shown as "none"'); }, 11500],
];
for (const [name, handler, assert, wait] of ALERT_CASES) {
  const { ctx, page, log } = await newPage('phone', { alerts: handler });
  await page.goto('/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(wait);
  await check(`alerts [mock]: ${name}`, page, async () => { assert(await page.locator('#alert-strip').innerText()); }, { mock: true });
  if (/success with an active/.test(name) || /empty/.test(name)) await check(`axe on / with alerts [mock]: ${name}`, page, async () => { const a = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze(); if (a.violations.length) throw new Error(a.violations.map((v) => `${v.id} (${v.nodes.length}; ${v.nodes[0].target.join(' ')})`).join('\n')); }, { mock: true });
  await ctx.close();
}

// ---------- 5. missing data shows "No data", not zero ----------
{
  const { ctx, page } = await newPage('desktop', { mockRelease: buildMockRelease() });
  await page.goto('/atlas/table/?layer=lst_mock'); await settle(page);
  const cells = async (g) => page.locator('main table tbody tr', { hasText: g }).first().locator('th,td').allInnerTexts();
  await check('missing data [mock]: null value renders "No data", never 0', page, async () => { const c = await cells(TRACT_NULL); const row = c.join(' | '); if (!/No data/.test(row)) throw new Error('"No data" missing in row: ' + row); if (c.some((x) => /^\s*0(\.0+)?\s*$/.test(x))) throw new Error('a cell reads zero: ' + row); }, { mock: true });
  await check('missing data [mock]: suppressed tract renders "Suppressed", no number', page, async () => { const row = (await cells(TRACT_SUPPRESSED)).join(' | '); if (!/Suppressed/.test(row)) throw new Error('row: ' + row); if (/\b\d+\.\d+\b/.test(row.replace(TRACT_SUPPRESSED, ''))) throw new Error('number in suppressed row: ' + row); }, { mock: true });
  await check('missing data [mock]: count line reports the no-data tract', page, async () => { const t = await page.locator('main').innerText(); if (!/1 no data/.test(t)) throw new Error('count line lacks "1 no data": ' + t.slice(0, 300)); }, { mock: true });
  await page.goto(`/atlas/tract/${TRACT_NULL}`); await settle(page);
  await check('missing data [mock]: tract page for null tract says no data, shows no 0 degC', page, async () => { const t = await page.locator('main').innerText(); const lst = t.split(/\n/).find((l) => /land surface temperature/i.test(l)); if (!/no data/i.test(t)) throw new Error('no "no data" text: ' + t.slice(0, 400)); if (/(^|\s)0(\.0)?\s*(°C|degC)/.test(t)) throw new Error('zero degC shown'); }, { mock: true });
  await ctx.close();
}

// ---------- 6. MapLibre lazy load and table without WebGL ----------
const MAPRE = /maplibre|atlas-map/i;
{
  const mapReq = (log) => log.requests.filter((u) => MAPRE.test(u));
  for (const u of ['/', '/atlas/', '/atlas/table/', '/atlas/layers/', `/atlas/tract/${TRACT_OK}`, '/adapt/', '/explore/']) {
    const { ctx, page, log } = await newPage('desktop'); await page.goto(u); await settle(page);
    await check(`lazy map: no map code requested on ${u} (no_release, real)`, page, async () => { if (mapReq(log).length) throw new Error('requested: ' + mapReq(log).join(', ')); });
    await ctx.close();
  }
  { // static HTML must not preload the map chunk
    const bad = []; for (const u of ['atlas/index.html', 'index.html', 'atlas/table/index.html']) { const h = fs.readFileSync(path.join(DIST, u), 'utf8'); if (MAPRE.test(h)) bad.push(u); }
    if (bad.length) record('lazy map: built HTML does not reference map chunk', 'failed', bad.join(', ')); else record('lazy map: built HTML does not reference map chunk (/atlas, /, /atlas/table)', 'passed');
  }
  for (const u of ['/atlas/table/', `/atlas/tract/${TRACT_OK}`]) {
    const { ctx, page, log } = await newPage('desktop', { mockRelease: buildMockRelease() }); await page.goto(u); await settle(page);
    await check(`lazy map: no map code on ${u} with an ok release`, page, async () => { if (mapReq(log).length) throw new Error('requested: ' + mapReq(log).join(', ')); }, { mock: true });
    await ctx.close();
  }
  { // WebGL available, ok release: map module loads only after release verified
    const { ctx, page, log } = await newPage('desktop', { mockRelease: buildMockRelease() }); await page.goto('/atlas/?layer=canopy_mock', { waitUntil: 'domcontentloaded' });
    const before = mapReq(log).length; await settle(page); await page.waitForTimeout(1500);
    await check('lazy map [mock]: with WebGL and an ok release the map chunk loads after page start (not in initial requests) and a canvas appears', page, async () => {
      if (before) throw new Error('map code requested before the release was verified'); if (!mapReq(log).length) throw new Error('map chunk never requested');
      if (!(await page.locator('#map-a canvas').count())) throw new Error('no canvas in #map-a (WebGL in headless Chromium may be unavailable)');
    }, { mock: true });
    await ctx.close();
  }
  { // layer without declared breaks: table only, no map code
    const { ctx, page, log } = await newPage('desktop', { mockRelease: buildMockRelease() }); await page.goto('/atlas/?layer=lst_mock'); await settle(page); await page.waitForTimeout(500);
    await check('lazy map [mock]: layer with no declared breaks is table-only: message shown, map code never loaded', page, async () => {
      if (mapReq(log).length) throw new Error('map code requested'); const n = await page.locator('#map-note').innerText(); if (!/No map is drawn for this layer/.test(n)) throw new Error('message: ' + n);
    }, { mock: true });
    await ctx.close();
  }
  { // no WebGL
    const { ctx, page, log } = await newPage('phone', { webgl: false, mockRelease: buildMockRelease() }); await page.goto('/atlas/?layer=canopy_mock'); await settle(page); await page.waitForTimeout(500);
    await check('no WebGL (simulated by stubbing getContext) [mock]: map code never loaded; fallback message links to the table', page, async () => {
      if (mapReq(log).length) throw new Error('map code requested: ' + mapReq(log).join(', '));
      const n = await page.locator('#map-note').innerText(); if (!/The map could not load/.test(n)) throw new Error('fallback text missing: ' + n); if (!(await page.locator('#map-note a[href^="/atlas/table"]').count())) throw new Error('no table link');
    }, { mock: true });
    await page.goto('/atlas/table/'); await settle(page);
    await check('no WebGL (simulated) [mock]: the table works (rows, sort button, county filter)', page, async () => {
      const n = await page.locator('main table tbody tr').count(); if (n !== 4) throw new Error('rows: ' + n);
      await page.locator('#t-county').selectOption('12086'); await page.waitForTimeout(300);
      const n2 = await page.locator('main table tbody tr').count(); if (n2 !== 2) throw new Error('Miami-Dade filter rows: ' + n2);
    }, { mock: true });
    await ctx.close();
  }
}

// ---------- 6b. re-run additions (2026-12-11): resources page, alert guidance, Explore chart, sign-in forms, Adapt evidence rows ----------
const manifestSite = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/_site/_manifest.json'), 'utf8'));
for (const vp of ['phone', 'tablet']) {
  const { ctx, page } = await newPage(vp); await page.goto('/about/resources/'); await settle(page);
  await check(`/about/resources: axe target-size and all WCAG 2.2 AA rules: ${vp}`, page, async () => { const a = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze(); if (a.violations.length) throw new Error(a.violations.map((v) => `${v.id} (${v.nodes.length}; ${v.nodes[0].target.join(' ')})`).join('\n')); });
  await check(`/about/resources: no horizontal page scroll at 320 px; table sits in a scrollable, keyboard-reachable region: ${vp}`, page, async () => {
    await page.setViewportSize({ width: 320, height: 640 }); await page.waitForTimeout(150);
    const o = await page.evaluate(() => { const t = document.querySelector('table'); let r = t?.parentElement; while (r && r !== document.body && getComputedStyle(r).overflowX === 'visible') r = r.parentElement; return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, region: r && r !== document.body ? { ox: getComputedStyle(r).overflowX, tab: r.getAttribute('tabindex'), role: r.getAttribute('role'), label: r.getAttribute('aria-label') || r.getAttribute('aria-labelledby') } : null }; });
    if (o.sw > o.cw + 1) throw new Error(`page scrollWidth ${o.sw} > ${o.cw}`);
    if (!o.region) throw new Error('table has no overflow container');
    if (o.region.tab !== '0') throw new Error('scroll region not focusable (tabindex=' + o.region.tab + ')');
    return JSON.stringify(o.region);
  });
  await ctx.close();
}
// alert strip: guidance blocks and link uniqueness
const GUIDE_CASES = [
  ['N1 (no active alert)', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockAlerts('empty')) })],
  ['fallback: API HTTP 500', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{}' })],
  ['active alert', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockAlerts('active')) })],
];
for (const vp of ['phone', 'desktop']) for (const [name, h] of GUIDE_CASES) {
  const { ctx, page } = await newPage(vp, { alerts: h }); await page.goto('/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(2500);
  await check(`alert strip [mock] ${name}: G1 then G2 when guidance is shown, each link once: ${vp}`, page, async () => {
    const d = await page.evaluate(() => { const st = document.querySelector('#alert-strip'); return { ids: [...st.querySelectorAll('[data-guidance]')].map((e) => e.dataset.guidance), hrefs: [...st.querySelectorAll('a[href]')].map((a) => a.href), text: st.innerText }; });
    if (/N1/.test(name) && JSON.stringify(d.ids) !== '["G1","G2"]') throw new Error('N1 guidance blocks: ' + JSON.stringify(d.ids));
    if (d.ids.length && JSON.stringify(d.ids) !== '["G1","G2"]') throw new Error('order/membership: ' + JSON.stringify(d.ids));
    const dup = d.hrefs.filter((x, i) => d.hrefs.indexOf(x) !== i); if (dup.length) throw new Error('link repeated: ' + dup.join(', '));
    return `guidance=${JSON.stringify(d.ids)}, ${d.hrefs.length} links`;
  }, { mock: true });
  await ctx.close();
}
// Explore chart (Plot): any CSP violation fails (security F4)
for (const vp of ['phone', 'desktop']) {
  const { ctx, page, log } = await newPage(vp, { mockRelease: buildMockRelease() }); await page.goto('/explore/'); await settle(page); await page.waitForTimeout(1500);
  await check(`Explore [mock] renders the Plot chart and reports ZERO CSP violations (F4): ${vp}`, page, async () => {
    const un = unexplained(log, 'explore ' + vp); const csp = un.filter((x) => /CSPV|Content Security Policy|Refused to/.test(x)); if (csp.length) throw new Error('CSP: ' + csp.join(' | '));
    if (un.length) throw new Error('console: ' + un.join(' | '));
    if (!(await page.locator('#ex-chart svg').count())) throw new Error('no <svg> inside #ex-chart; main: ' + (await page.locator('main').innerText()).slice(0, 300));
    if (await page.locator('#ex-chart svg style').count()) throw new Error('Plot <style> element left in the chart');
    const lab = await page.locator('#ex-chart svg').first().getAttribute('aria-label'); if (!lab) throw new Error('chart svg has no aria-label');
    if (!(await page.locator('#ex-table tbody tr').count())) throw new Error('data table missing');
  }, { mock: true });
  await check(`Explore [mock] axe with chart: ${vp}`, page, async () => { const a = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze(); if (a.violations.length) throw new Error(a.violations.map((v) => `${v.id} (${v.nodes.length}; ${v.nodes[0].target.join(' ')})`).join('\n')); }, { mock: true });
  await ctx.close();
}
// sign-in, sign-up, reset forms
for (const [u, form] of [['/sign-in/', '#f-signin'], ['/sign-up/', '#f-signup'], ['/reset-password/', '#f-reset']]) {
  const { ctx, page } = await newPage('phone');
  let release; const held = new Promise((r) => { release = r; });
  await page.route('**/assets/account-*.js', async (r) => { await held; await r.continue(); });
  await page.route('https://placeholder.supabase.co/**', (r) => r.abort());
  const navs = []; page.on('framenavigated', (f) => { if (f === page.mainFrame()) navs.push(f.url()); }); const posts = []; page.on('request', (r) => { if (r.method() === 'POST' && r.isNavigationRequest()) posts.push(r.url()); });
  await page.goto(u, { waitUntil: 'commit' }); await page.waitForTimeout(1200);
  await check(`form ${u}: submit button is disabled until account.js attaches; Enter in a field does not submit`, page, async () => {
    const dis = await page.locator(`${form} button[type=submit]`).isDisabled(); if (!dis) throw new Error('submit button enabled before account.js loaded');
    await page.locator(`${form} #email`).fill('qa@example.invalid'); const pw = page.locator(`${form} #password`); if (await pw.count()) await pw.fill('correct horse battery'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    if (page.url().replace(/#$/, '') !== BASE + u) throw new Error('URL changed: ' + page.url()); if (posts.length) throw new Error('navigation POST: ' + posts.join(','));
  });
  release(); await page.waitForTimeout(800);
  await check(`form ${u}: button enabled after attach; submit does not navigate to a URL containing "password" or put credentials in the URL`, page, async () => {
    if (await page.locator(`${form} button[type=submit]`).isDisabled()) throw new Error('still disabled after account.js loaded');
    await page.locator(`${form} button[type=submit]`).click(); await page.waitForTimeout(1200);
    const bad = [page.url(), ...navs].filter((x) => /password|qa%40example|qa@example|correct/i.test(x.replace(/\/(reset-)?password\/?$/, '')) || /\?/.test(x));
    if (bad.length) throw new Error('URL carries data: ' + bad.join(' | ')); if (posts.length) throw new Error('navigation POST: ' + posts.join(','));
    if (u === '/reset-password/') return 'note: the path itself is /reset-password; checked for credentials/query, not the word in the path';
  });
  await ctx.close();
}
// Adapt cards: every evidence row, D1 text
for (const [id, c] of Object.entries(manifestSite.compare)) for (const vp of ['phone', 'desktop']) {
  const { ctx, page } = await newPage(vp); await page.goto(`/adapt/${id}/`); await settle(page);
  await check(`Adapt /${id}: shows all ${c.evidence.length} evidence rows, no raw PLACEHOLDER text: ${vp}`, page, async () => {
    const n = await page.locator('main section:has(> h2:text-is("Evidence")) article').count(); if (n !== c.evidence.length) throw new Error(`rows shown ${n}, expected ${c.evidence.length}`);
    const t = await page.locator('main').innerText(); if (/PLACEHOLDER/.test(t)) throw new Error('raw placeholder text visible');
  });
  if (id === 'building-efficiency') await check(`Adapt /${id}: D1 row shows "Contested, pending owner decision D1" inside an evidence row: ${vp}`, page, async () => {
    const n = await page.locator('main section:has(> h2:text-is("Evidence")) article', { hasText: 'Contested, pending owner decision D1' }).count(); if (!n) throw new Error('no evidence row contains the D1 text');
  });
  await ctx.close();
}
for (const vp of ['phone', 'desktop']) { const { ctx, page } = await newPage(vp); await page.goto('/adapt/compare/'); await settle(page); await page.check('input[value="building-efficiency"]'); await page.check('input[value="cool-roofs"]'); await page.waitForTimeout(300); await check(`Adapt /compare (building efficiency vs cool roofs): table shows the D1 contested wording and no raw PLACEHOLDER: ${vp}`, page, async () => { const t = await page.locator('main').innerText(); if (!/pending owner decision D1/.test(t)) throw new Error('D1 wording missing from the comparison table'); if (/PLACEHOLDER/.test(t)) throw new Error('raw placeholder'); }); await ctx.close(); }

// ---------- 7. CSP is enforced by this server and the monitor can see violations (control test) ----------
{
  const { ctx, page } = await newPage('desktop'); const resp = await page.goto('/'); await settle(page);
  await check('CSP: server applies the public/_headers policy (placeholder Supabase host)', page, async () => { const h = resp.headers()['content-security-policy']; if (!h || !/script-src 'self'/.test(h) || !h.includes('placeholder.supabase.co')) throw new Error('header missing or unexpected: ' + h); });
  await check('CSP control: an injected inline script is blocked and reported (proves violations would be seen)', page, async () => {
    const seen = new Promise((res) => page.on('console', (m) => { if (/CSPV|Content Security Policy|Refused to/.test(m.text())) res(m.text()); }));
    await page.evaluate(() => { const s = document.createElement('script'); s.textContent = 'window.__injected = 1'; document.head.append(s); });
    const t = await Promise.race([seen, new Promise((r) => setTimeout(() => r(null), 2000))]); if (!t) throw new Error('no violation reported'); if (await page.evaluate(() => window.__injected)) throw new Error('inline script ran');
  });
  await ctx.close();
}

// ---------- summary ----------
const count = (s) => results.filter((r) => r.status === s).length;
const mocked = results.filter((r) => r.mock);
const csp = {}; for (const c of cspSeen) { const k = c.text.replace(/\s+/g, ' ').slice(0, 160); (csp[k] ||= new Set()).add(c.where.split(' ')[1] || c.where); }
const summary = { date: new Date().toISOString(), browser: 'chromium ' + browser.version(), total: results.length, passed: count('passed'), failed: count('failed'), mockedRun: mocked.length, mockedFailed: mocked.filter((r) => r.status === 'failed').length, expectedConsoleNoise: expectedNoise, routes, evidenceTotal, csp: Object.entries(csp).map(([k, v]) => ({ violation: k, pages: [...v].slice(0, 5), pageCount: v.size })) };
fs.writeFileSync(path.join(ART, 'results.json'), JSON.stringify({ summary, results }, null, 1));
console.log('\n' + JSON.stringify(summary, null, 1));
for (const r of results.filter((x) => x.status === 'failed')) console.log(`FAILED: ${r.name}\n   ${r.detail.split('\n').join('\n   ')}\n   shot: ${r.shot}`);
await browser.close(); server.close();
process.exit(summary.failed ? 1 : 0);
