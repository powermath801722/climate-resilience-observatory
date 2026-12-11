// Static checks for the `public` kill-switch scope (kill-switch decision §7 T7 and Amendment A1; ADR-0017 item 4).
// Reads source files only; nothing is executed or fetched. This covers the `public` part of T7 now; the `agents` /
// `proposals` "first statement is the guard" checks are for step 12B when those functions exist.
// Run: node --test tests/agents/public/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  SCOPES, PUBLIC_FUNCTIONS, PUBLIC_ROUTES, EXEMPT_FUNCTIONS, PUBLIC_UPSTREAM_HOSTS, PUBLIC_ALLOWED_IMPORTS, PUBLIC_ALLOWED_ENV,
} from '../../../netlify/functions/_lib/public-scope.mjs';

const FN_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../../netlify/functions');
const EXT = /\.(mjs|mts|js|ts|cjs|cts)$/;

/** Top-level function entry files: files directly in netlify/functions, and <dir>/<dir>.ext or <dir>/index.ext in
 *  non-underscore subdirectories. Directories starting with "_" hold helpers, not functions. */
function functionFiles() {
  const out = [];
  for (const name of readdirSync(FN_DIR)) {
    const p = join(FN_DIR, name);
    if (statSync(p).isFile() && EXT.test(name)) out.push({ name: name.replace(EXT, ''), path: p });
    else if (statSync(p).isDirectory() && !name.startsWith('_')) {
      const entry = readdirSync(p).find((f) => EXT.test(f) && (f.replace(EXT, '') === name || f.replace(EXT, '') === 'index'));
      if (entry) out.push({ name, path: join(p, entry) });
    }
  }
  return out;
}

const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const declaredScope = (src) => /^export const killSwitch = '([a-z]+)';$/m.exec(src)?.[1] ?? null;
const importSpecs = (src) => [
  ...[...src.matchAll(/^\s*import\s[^'"]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]),
  ...[...src.matchAll(/^\s*import\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]),
  ...[...src.matchAll(/^\s*export\s[^'"]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]),
];

/** All modules reachable from `file` by static relative imports, with their (comment-stripped) source. */
function importGraph(file) {
  const seen = new Map();
  const visit = (f) => {
    if (seen.has(f)) return;
    const src = stripComments(readFileSync(f, 'utf8'));
    seen.set(f, src);
    for (const spec of importSpecs(src)) {
      if (!spec.startsWith('./') && !spec.startsWith('../')) { seen.set(`BARE:${spec}`, ''); continue; }
      visit(resolve(dirname(f), spec));
    }
  };
  visit(file);
  return seen;
}

test('[static] every function file declares a known scope; public set == allow-list; exempt within its set', () => {
  const files = functionFiles();
  assert.ok(files.length > 0);
  const publicDeclared = [];
  for (const { name, path } of files) {
    const scope = declaredScope(readFileSync(path, 'utf8'));
    assert.ok(scope, `${name} declares no killSwitch scope (deny by default)`);
    assert.ok(SCOPES.includes(scope), `${name} declares unknown scope ${scope}`);
    if (scope === 'public') publicDeclared.push(name);
    if (scope === 'exempt') assert.ok(EXEMPT_FUNCTIONS.includes(name), `${name} may not be exempt`);
  }
  assert.deepEqual(publicDeclared.sort(), [...PUBLIC_FUNCTIONS].sort());
});

test('[static] every public function has exactly one route; it equals config.path; no _redirects rule duplicates it (B2)', async () => {
  assert.deepEqual(Object.keys(PUBLIC_ROUTES).sort(), [...PUBLIC_FUNCTIONS].sort());
  const redirectsPath = resolve(FN_DIR, '../../public/_redirects');
  const rules = existsSync(redirectsPath)
    ? readFileSync(redirectsPath, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
    : [];
  for (const name of PUBLIC_FUNCTIONS) {
    const route = PUBLIC_ROUTES[name];
    assert.match(route, /^\/api\/[a-z0-9-]+$/, `${name}: route must be a fixed /api/<name> path`);
    const entry = ['.mjs', '.mts'].map((e) => join(FN_DIR, name + e)).find(existsSync);
    const src = readFileSync(entry, 'utf8');
    assert.equal(/^\s*path:\s*'([^']+)'/m.exec(src)?.[1], route, `${name}: config.path must equal PUBLIC_ROUTES.${name}`);
    const { config } = await import(pathToFileURL(entry).href);
    assert.equal(config.path, route);
    for (const r of rules) {
      const [from, to] = r.split(/\s+/);
      assert.ok(from !== route && !from.startsWith('/api/'), `_redirects rule duplicates an API route: ${r}`);
      assert.ok(!to?.includes(`/.netlify/functions/${name}`), `_redirects rule targets public function ${name}: ${r}`);
    }
  }
});

test('[static] every allow-listed public function exists', () => {
  for (const name of PUBLIC_FUNCTIONS) {
    assert.ok(['.mjs', '.mts'].some((e) => existsSync(join(FN_DIR, name + e))), `${name} listed but missing`);
  }
});

for (const name of PUBLIC_FUNCTIONS) {
  const entry = ['.mjs', '.mts'].map((e) => join(FN_DIR, name + e)).find(existsSync);

  test(`[static] ${name}: imports only the public allow-list (no bare packages, no anthropic/github/auth/supabase)`, () => {
    const graph = importGraph(entry);
    const modules = [...graph.keys()].filter((k) => k !== entry);
    for (const m of modules) {
      assert.ok(!m.startsWith('BARE:'), `bare import ${m.slice(5)}`);
      assert.ok(PUBLIC_ALLOWED_IMPORTS.includes(relative(FN_DIR, m).split('\\').join('/')), `not allowed: ${relative(FN_DIR, m)}`);
    }
  });

  test(`[static] ${name}: no secret names, no secret clients, no dynamic import or require, no DB write`, () => {
    for (const [file, src] of importGraph(entry)) {
      for (const bad of [
        /SUPABASE_SECRET_KEY/, /sb_secret_/, /service_role/i, /ANTHROPIC/i, /GITHUB_TOKEN/, /github_pat_/, /sk-ant-/,
        /AGENTS_ENABLED/, /createClient/, /@supabase\//, /_lib\/anthropic/, /_lib\/github/, /_auth\//, /octokit/i,
        /\bimport\s*\(/, /\brequire\s*\(/, /Netlify\.env/, /\.from\(\s*['"][a-z_]+['"]\s*\)\s*\.(insert|update|upsert|delete)/,
      ]) assert.ok(!bad.test(src), `${relative(FN_DIR, file)} matches ${bad}`);
      const envReads = [...src.matchAll(/process\.env(?:\.([A-Za-z_][A-Za-z0-9_]*)|\s*\[)?/g)];
      for (const m of envReads) {
        assert.ok(m[1] && PUBLIC_ALLOWED_ENV.includes(m[1]), `${relative(FN_DIR, file)} reads process.env other than ${PUBLIC_ALLOWED_ENV}`);
      }
    }
  });

  test(`[static] ${name}: every https URL host is in its fixed upstream list or a display link`, () => {
    const src = stripComments(readFileSync(entry, 'utf8'));
    const hosts = [...src.matchAll(/https:\/\/([a-z0-9.-]+)/gi)].map((m) => m[1].toLowerCase());
    assert.ok(hosts.length > 0);
    for (const h of hosts) assert.ok((PUBLIC_UPSTREAM_HOSTS[name] ?? []).includes(h), `host ${h} not fixed for ${name}`);
    assert.ok(!/req\.url[^;]*fetch|fetchImpl\(\s*(?!UPSTREAM_URL)/.test(src), 'fetch target must be the constant');
  });

  test(`[static] ${name}: sets config.rateLimit and Cache-Control in code`, () => {
    const src = readFileSync(entry, 'utf8');
    assert.match(src, /export const config = \{[\s\S]*?rateLimit:\s*\{/);
    assert.match(src, /'Cache-Control'/);
  });
}
