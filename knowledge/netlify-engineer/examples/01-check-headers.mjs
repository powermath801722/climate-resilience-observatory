// Runnable with Node 22: `node 01-check-headers.mjs [path/to/_headers]`
// Parses Netlify `_headers` text (syntax per https://docs.netlify.com/manage/routing/headers/, retrieved 2026-12-10)
// and checks that the catch-all rule `/*` sets the required security headers with safe values.
// Runs offline on sample-headers.txt (SYNTHETIC) plus built-in SYNTHETIC failing cases. Exit 1 on unexpected results.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export function parseHeaders(text) {
  const rules = [];                          // [{ path, headers: Map(lowercase name -> [values]) }]
  let current = null;
  text.split(/\r?\n/).forEach((raw, i) => {
    if (/^\s*#/.test(raw) || raw.trim() === '') return;          // comments and blank lines ignored
    if (!/^\s/.test(raw)) {                                       // unindented line = path
      current = { path: raw.trim(), headers: new Map(), line: i + 1 };
      rules.push(current);
      return;
    }
    if (!current) throw new Error(`line ${i + 1}: header before any path`);
    const idx = raw.indexOf(':');
    if (idx < 1) throw new Error(`line ${i + 1}: not "Name: value"`);
    const name = raw.slice(0, idx).trim().toLowerCase();         // names are case-insensitive
    const value = raw.slice(idx + 1).trim();
    if (!current.headers.has(name)) current.headers.set(name, []);
    current.headers.get(name).push(value);                        // repeated names = multi-value (joined with ",")
  });
  return rules;
}

function parseCsp(value) {
  const d = new Map();
  for (const part of value.split(';')) {
    const [name, ...srcs] = part.trim().split(/\s+/);
    if (name) d.set(name.toLowerCase(), srcs);
  }
  return d;
}

export function checkRequired(rules) {
  const problems = [];
  const all = rules.find(r => r.path === '/*');
  if (!all) return ['no "/*" rule: required headers are not applied site-wide'];
  const get = (n) => (all.headers.get(n) ?? []).join(',');

  const cspRaw = get('content-security-policy');
  if (!cspRaw) problems.push('missing Content-Security-Policy (Report-Only alone does not enforce)');
  else {
    const csp = parseCsp(cspRaw);
    for (const dir of ['default-src', 'script-src', 'connect-src', 'object-src', 'base-uri', 'frame-ancestors'])
      if (!csp.has(dir)) problems.push(`CSP lacks ${dir}`);
    const script = csp.get('script-src') ?? csp.get('default-src') ?? [];
    for (const bad of ["'unsafe-inline'", "'unsafe-eval'", '*', 'data:']) if (script.includes(bad)) problems.push(`CSP script-src allows ${bad}`);
    const connect = csp.get('connect-src') ?? [];
    if (connect.includes('*') || connect.includes('https:')) problems.push('CSP connect-src is a wildcard');
    if (connect.some(s => /anthropic\.com/.test(s))) problems.push('CSP connect-src allows Anthropic: the browser must never call it');
    if (!(csp.get('frame-ancestors') ?? []).includes("'none'")) problems.push("CSP frame-ancestors is not 'none'");
  }
  const hsts = get('strict-transport-security');
  const maxAge = Number((/max-age=(\d+)/i.exec(hsts) ?? [])[1] ?? NaN);
  if (!hsts) problems.push('missing Strict-Transport-Security');
  else if (!(maxAge >= 31536000)) problems.push(`HSTS max-age ${isNaN(maxAge) ? 'missing' : maxAge} < 31536000 (1 year)`);
  else if (/preload/i.test(hsts) && !/includesubdomains/i.test(hsts)) problems.push('HSTS preload without includeSubDomains');
  if (get('x-content-type-options').toLowerCase() !== 'nosniff') problems.push('X-Content-Type-Options is not "nosniff"');
  const ref = get('referrer-policy').toLowerCase();
  if (!['strict-origin-when-cross-origin', 'strict-origin', 'same-origin', 'no-referrer'].includes(ref))
    problems.push(`Referrer-Policy "${ref || 'missing'}" is not one of the strict values`);
  const pp = get('permissions-policy');
  if (!pp) problems.push('missing Permissions-Policy');
  else for (const f of ['camera', 'microphone']) if (!new RegExp(`(^|,)\\s*${f}=\\(\\)`).test(pp)) problems.push(`Permissions-Policy does not disable ${f}`);
  return problems;
}

const here = dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] ?? join(here, 'sample-headers.txt');
const sample = readFileSync(file, 'utf8');
const rules = parseHeaders(sample);
console.log(`file: ${file.split('/').pop()} -> ${rules.length} rules: ${rules.map(r => `${r.path} (${r.headers.size} headers)`).join(', ')}`);
const sampleProblems = checkRequired(rules);
console.log(sampleProblems.length ? `FAIL sample: ${sampleProblems.join(' | ')}` : 'PASS sample: all required security headers present on /*');

// SYNTHETIC failing variants: each must be caught.
const variants = [
  ['missing HSTS', sample.replace(/^\s*Strict-Transport-Security:.*$/m, '')],
  ['unsafe-inline script', sample.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")],
  ['wildcard connect-src', sample.replace(/connect-src [^;]+/, 'connect-src *')],
  ['Report-Only instead of enforcing CSP', sample.replace('Content-Security-Policy:', 'Content-Security-Policy-Report-Only:')],
  ['weak HSTS max-age', sample.replace('max-age=63072000', 'max-age=300')],
  ['sniffing allowed', sample.replace(/^\s*X-Content-Type-Options:.*$/m, '')],
  ['lax referrer', sample.replace('strict-origin-when-cross-origin', 'unsafe-url')],
  ['no Permissions-Policy', sample.replace(/^\s*Permissions-Policy:.*$/m, '')],
  ['headers only on /index.html', sample.replace(/^\/\*$/m, '/index.html')],
  ['Anthropic in connect-src', sample.replace("connect-src 'self'", "connect-src 'self' https://api.anthropic.com")],
];
let unexpected = sampleProblems.length ? 1 : 0;
for (const [label, text] of variants) {
  const p = checkRequired(parseHeaders(text));
  const caught = p.length > 0;
  if (!caught) unexpected += 1;
  console.log(`${caught ? 'PASS' : 'FAIL'} variant "${label}" rejected: ${p.join(' | ') || 'NOT CAUGHT'}`);
}
console.log(`summary: sample ${sampleProblems.length ? 'failed' : 'passed'}; ${variants.length} synthetic bad variants, ${unexpected} unexpected results. Static text check only: it does not prove what the deployed site serves.`);
process.exit(unexpected ? 1 : 0);
