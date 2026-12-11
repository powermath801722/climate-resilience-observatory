// Security tests for the Release 1 front end (Vera, 2026-12-11; review docs/security/release1-frontend-review-2026-12-11.md).
// Run:  node --test tests/security/frontend/frontend.security.test.mjs
//       DIST=dist node --test tests/security/frontend/frontend.security.test.mjs   (adds checks on a built dist/)
// Tests named "[open F..]" assert the SECURE behaviour for a finding that is still open: they FAIL until it is fixed.
// Tests named "[static]" read source text; they are weaker than behaviour tests and say so. No network, no secrets.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { renderMarkdown, renderContentPage, BuildError } from '../../../src/build/content.mjs';
import { safeUrl, html, esc } from '../../../src/ui/html.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const DIST = process.env.DIST ? path.resolve(ROOT, process.env.DIST) : null;

// ---------- T12: Markdown and template escaping (O2-e) ----------
const ctx = () => ({ ids: new Set(['real-id']), errors: [] });
const md = (s) => renderMarkdown(s, ctx()).html.value;
// Allow-list check on the markup the renderer emits: every tag and every attribute must be one the renderer itself writes, and
// every href must be "#", a site path or http(s). Escaped text such as "&lt;img onerror=...&gt;" is inert and is not a tag.
const TAGS = new Set(['h2', 'h3', 'h4', 'p', 'a', 'code', 'pre', 'strong', 'em', 'ul', 'ol', 'li', 'blockquote', 'hr', 'div', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'br']);
const ATTRS = new Set(['id', 'href', 'rel', 'class', 'role', 'aria-label', 'tabindex', 'scope']);
function activeMarkup(out) {
  const problems = [];
  for (const m of out.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g)) {
    if (!TAGS.has(m[1].toLowerCase())) problems.push(`tag <${m[1]}>`);
    for (const a of m[2].matchAll(/([^\s=]+)(?:="([^"]*)")?/g)) {
      if (!ATTRS.has(a[1].toLowerCase())) problems.push(`attribute ${a[1]}`);
      if (a[1] === 'href' && !/^(#|\/(?![\/\\])|https?:\/\/)/.test(a[2] ?? '')) problems.push(`href ${a[2]}`);
    }
  }
  return problems.length ? problems.join('; ') : null;
}

test('markdown: raw HTML in every block type is escaped, never active', () => {
  const inputs = [
    '<script>alert(1)</script>',
    '## <img src=x onerror=alert(1)>',
    '- <svg onload=alert(1)>',
    '> <iframe src="//evil.example"></iframe>',
    '| a | b |\n|---|---|\n| <style>*{}</style> | <base href="//evil.example/"> |',
    '**<b onmouseover=alert(1)>x</b>**',
    '`<script>` and <meta http-equiv="refresh" content="0;url=//evil.example">',
    '<!-- x --><script>alert(1)</script>',
    '<script>alert(1)</script> before **bold** and after <img src=x onerror=1>',
    '```\n<script>alert(1)</script>\n```',
    '1. <a href="javascript:alert(1)">x</a>\n   <script>continued</script>',
  ];
  for (const s of inputs) assert.equal(activeMarkup(md(s)), null, s);
});

test('markdown: hostile link targets become "#"; labels are escaped', () => {
  const bad = ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,<script>x</script>', 'vbscript:x', '//evil.example/',
    '/\\evil.example/', 'https://x"onmouseover="alert(1)', '&#106;avascript:alert(1)', 'mailto:a@b.c'];
  for (const u of bad) {
    const out = md(`[click](${u})`);
    assert.match(out, /href="#"/, `${u} -> ${out}`);
  }
  assert.equal(activeMarkup(md('[<img src=x onerror=1>](https://ok.example/)')), null);
  assert.match(md('[ok](https://ok.example/a?b=1&c=2)'), /href="https:\/\/ok\.example\/a\?b=1&amp;c=2" rel="noopener noreferrer"/);
});

test('content page: an unknown [source-id] fails the build; a known one links to /evidence/', () => {
  const base = { ids: new Set(['real-id']), release: null, sourceCount: 1 };
  assert.throws(() => renderContentPage('See [not-a-real-id].', 'x.md', base), BuildError);
  assert.match(renderContentPage('See [real-id].', 'x.md', base).html.value, /<a href="\/evidence\/real-id\/">real-id<\/a>/);
});

test('content page: placeholder values from a release are escaped like any text; leftovers fail', () => {
  const base = { ids: new Set(), sourceCount: 1, release: { version: '2026.12.1', manifest_sha256: 'a'.repeat(64), manifest: { finished_at: '<script>alert(1)</script>', run_url: 'javascript:alert(1)' }, sidecars: {} } };
  const out = renderContentPage('Built {{release.date}}. [Run]({{release.actions_run_url}})', 'x.md', base).html.value;
  assert.equal(activeMarkup(out), null, out);
  assert.match(out, /&lt;script&gt;/);
  assert.throws(() => renderContentPage('x {{ unknown.key }}', 'x.md', base), BuildError);
  assert.throws(() => renderContentPage('x {{', 'x.md', { ...base, release: null }), BuildError);
});

test('html``: attribute and text contexts are escaped; safeUrl allows only site paths and http(s)', () => {
  const v = '"><script>alert(1)</script>';
  assert.doesNotMatch(html`<a title="${v}">${v}</a>`.value, /<script/);
  assert.equal(esc('`'), '&#96;');
  for (const u of ['javascript:x', ' javascript:x', '//evil.example', '/\\evil.example', 'data:x', 'blob:https://a/b']) assert.equal(safeUrl(u), '#', u);
  for (const u of ['/atlas', 'https://www.weather.gov/']) assert.equal(safeUrl(u), u);
});

// ---------- Service worker: auth and account routes are never stored ----------
const mod = { exports: {} };
vm.runInNewContext(read('src/pwa/policy.js'), { module: mod, URL, Response }, { filename: 'policy.js' });
const P = mod.exports;
const swctx = { origin: 'https://obs.example', supabaseOrigin: 'https://abc.supabase.co', build: 'b1' };

test('sw policy: auth, account and token-bearing URLs are network-only and never stored', () => {
  const never = ['/sign-in', '/sign-in/', '/sign-up/', '/reset-password/', '/account', '/account/', '/auth/callback/?code=abc',
    '/auth/confirm/', '/auth/reset/?code=abc', '/?code=abc', '/atlas/?access_token=x', '/atlas/?token_hash=x', '/api/alerts', '/.netlify/functions/alerts',
    '/admin', '/agents/x', '/workspace/'];
  for (const p of never) {
    for (const mode of ['navigate', 'cors']) {
      const r = P.decide({ method: 'GET', url: 'https://obs.example' + p, headers: {}, mode }, swctx);
      assert.equal(r.strategy, 'network-only', `${p} ${mode}: ${JSON.stringify(r)}`);
    }
  }
  assert.equal(P.decide({ method: 'GET', url: 'https://obs.example/atlas/#access_token=x', headers: {} }, swctx).strategy, 'network-only');
  assert.equal(P.decide({ method: 'GET', url: 'https://abc.supabase.co/auth/v1/user', headers: {} }, swctx).strategy, 'network-only');
  assert.equal(P.decide({ method: 'GET', url: 'https://obs.example/atlas/', headers: {}, mode: 'navigate' }, swctx).cache, 'shell-b1');
});

test('sw policy: an unknown same-origin navigation is not stored (default deny)', () => {
  const r = P.decide({ method: 'GET', url: 'https://obs.example/something-new/', headers: {}, mode: 'navigate' }, swctx);
  assert.equal(r.cache, null);
});

// ---------- Open findings (fail until fixed) ----------
test('[open F1][static] build data copy refuses symlinks and non-data files (see probe_data_copy.sh for the behaviour test)', () => {
  const s = read('src/vite.config.mjs');
  const fn = /function copyDir[\s\S]*?\n}\n/.exec(s)?.[0] ?? '';
  assert.match(fn, /lstat|isSymbolicLink/, 'copyDir must lstat entries and fail on symlinks');
  assert.match(fn, /\.json|ALLOWED|allow/i, 'copyDir must allow-list data file extensions');
});

test('[open F2][static] prerender validates data/releases/CURRENT with the same strict schema as the browser', () => {
  const s = read('src/build/prerender.mjs');
  assert.match(s, /validateCurrent/, 'prerender must reject a CURRENT whose version is not YYYY.MM.N (path traversal into path.join)');
});

test('[open F3] sign-in and sign-up forms cannot submit credentials in a GET URL if the script has not run', () => {
  const s = read('src/build/pages.mjs');
  // The JS reads fields by id; a `name` on a password field plus the default GET submit puts the password in the URL.
  assert.doesNotMatch(s, /<input[^>]*name="password"/, 'drop name= from password inputs, or disable submit until the handler is attached');
});

test('[open F4][static] Plot charts strip Plot\'s inline <style> before insertion (CSP style-src \'self\')', () => {
  const s = read('src/charts/plot.js');
  assert.match(s, /querySelectorAll\(['"]style['"]\)|querySelector\(['"]style['"]\)/, 'remove the <style> Plot appends, and ship its rules in site CSS');
});

test('[open M3][static] service worker SAVE_RELEASE accepts only a valid version and that version\'s release files', () => {
  const s = read('src/pwa/sw.js');
  assert.match(s, /SAVE_RELEASE[\s\S]{0,400}(test\(|match\()/, 'validate d.version and every d.files entry before fetching');
});

// ---------- Built output (only with DIST=...) ----------
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

test('dist: no inline scripts, event-handler attributes, style attributes or javascript: URLs in any page', { skip: !DIST && 'set DIST=dist after npm run build' }, () => {
  const bad = [];
  for (const f of walk(DIST).filter((x) => x.endsWith('.html'))) {
    const t = fs.readFileSync(f, 'utf8');
    if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(t)) bad.push(`${f}: inline script`);
    if (/\son[a-z]+\s*=/i.test(t)) bad.push(`${f}: event handler attribute`);
    if (/\sstyle\s*=/i.test(t)) bad.push(`${f}: style attribute`);
    if (/javascript:/i.test(t)) bad.push(`${f}: javascript: URL`);
  }
  assert.deepEqual(bad, []);
});

test('[open F4] dist: no inline <style> element in any page (offline.html has one)', { skip: !DIST && 'set DIST=dist after npm run build' }, () => {
  const bad = walk(DIST).filter((x) => x.endsWith('.html')).filter((f) => /<style[\s>]/i.test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(bad.map((f) => path.relative(DIST, f)), []);
});

test('dist: only the Supabase URL and an sb_publishable_ key are inlined; no secret prefixes, JWTs or symlinks', { skip: !DIST && 'set DIST=dist after npm run build' }, () => {
  const files = walk(DIST);
  const prefixes = ['sb_' + 'secret_', 'sk-' + 'ant-', 'github_' + 'pat_', 'ghp_'];
  const jwt = /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./;
  const hits = [];
  const viteNames = new Set();
  for (const f of files) {
    if (fs.lstatSync(f).isSymbolicLink()) hits.push(`${f}: symlink`);
    const t = fs.readFileSync(f, 'latin1');
    if (prefixes.some((p) => t.includes(p)) || jwt.test(t)) hits.push(`${f}: secret-like`);
    for (const m of t.matchAll(/\b(VITE_[A-Z0-9_]+)\s*:/g)) viteNames.add(m[1]);
  }
  assert.deepEqual(hits, []);
  assert.deepEqual([...viteNames].sort(), ['VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_URL']);
});

test('dist: _headers keeps the __SUPABASE_HOST__ placeholder for the Netlify build check, CSP has no unsafe-*', { skip: !DIST && 'set DIST=dist after npm run build' }, () => {
  const h = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');
  const csp = /Content-Security-Policy:\s*(.*)/.exec(h)?.[1] ?? '';
  assert.match(csp, /connect-src 'self' https:\/\/__SUPABASE_HOST__;/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|\*/);
});
