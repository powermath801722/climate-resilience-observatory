/* Vite multi-page build (ADR-0021 item 1). Inputs are the HTML files that src/build/prerender.mjs writes to src/_site/.
   root = src/_site (generated); outDir = <repo>/dist (absolute, so Netlify's publish = "dist" holds). Not verified against vite.dev from this
   environment (ADR-0021 gate G1): config follows the Vite 6.3.5 package types and a successful local build only. */
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SRC, '..');
const SITE = path.join(SRC, '_site');
const DIST = path.join(ROOT, 'dist');

const manifestPath = path.join(SITE, '_manifest.json');
if (!fs.existsSync(manifestPath)) throw new Error('src/_site/_manifest.json missing: run `npm run prebuild` first');
const site = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

/** Plain copy for our own generated files (src/_site/_static); never used for data/. */
function copyOwn(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    e.isDirectory() ? copyOwn(a, b) : fs.copyFileSync(a, b);
  }
}

const DATA_NAME = /^[A-Za-z0-9._-]+$/;
const DATA_EXT = /\.(?:json|geojson)$/;
/**
 * Copy a data tree into dist. Walks with lstat and FAILS the build on a symlink, hardlink or special file, a dotfile, an odd name or a file that is not
 * .json, .geojson, README.md, or the extensionless CURRENT at the releases root (security review F1). Nothing is skipped silently.
 * @param {string} from @param {string} to @param {boolean} releasesRoot
 */
function copyDir(from, to, releasesRoot, top = true, depth = 0) {
  if (!fs.existsSync(from)) return;
  const st0 = fs.lstatSync(from);
  if (!st0.isDirectory()) throw new Error(`data copy: ${from} is not a plain directory (symlink or special file not allowed)`);
  fs.mkdirSync(to, { recursive: true });
  for (const name of fs.readdirSync(from)) {
    const a = path.join(from, name), b = path.join(to, name);
    if (name.startsWith('.') || !DATA_NAME.test(name) || name.includes('..')) throw new Error(`data copy: file name not allowed: ${a}`);
    const st = fs.lstatSync(a);
    if (st.isSymbolicLink()) throw new Error(`data copy: symlink not allowed: ${a}`);
    if (st.isDirectory()) { copyDir(a, b, releasesRoot, false, depth + 1); continue; }
    if (!st.isFile()) throw new Error(`data copy: special file not allowed: ${a}`);
    if (st.nlink > 1) throw new Error(`data copy: hardlink not allowed: ${a}`);
    const ok = DATA_EXT.test(name) || (name === 'README.md' && releasesRoot && depth === 1) || (releasesRoot && top && depth === 0 && name === 'CURRENT');
    if (!ok) throw new Error(`data copy: file type not allowed (only .json, .geojson, README.md, and CURRENT at the releases root): ${a}`);
    fs.copyFileSync(a, b);
  }
}

function observatoryPlugin() {
  const assets = [];
  return {
    name: 'observatory-static',
    apply: /** @type {'build'} */ ('build'),
    generateBundle(_o, bundle) {
      for (const [file, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && (item.isDynamicEntry)) continue; // lazy libraries (MapLibre, Plot) are not precached
        if (/\.(js|css)$/.test(file) && !/maplibre|plot|atlas-map/i.test(file)) assets.push('/' + file);
      }
    },
    closeBundle() {
      copyOwn(path.join(SITE, '_static'), DIST);
      fs.mkdirSync(path.join(DIST, 'pwa'), { recursive: true });
      fs.copyFileSync(path.join(SRC, 'pwa/policy.js'), path.join(DIST, 'pwa/policy.js'));
      // Data releases and geometry are served as static files (ADR-0014). Raw data never is. Strict copy: see copyDir.
      copyDir(path.join(ROOT, 'data/releases'), path.join(DIST, 'data/releases'), true);
      copyDir(path.join(ROOT, 'data/geometry'), path.join(DIST, 'data/geometry'), false);
      const core = ['/offline.html', '/offline.css', '/', '/atlas/', '/atlas/table/', '/atlas/tract/', '/climate/', '/explore/', '/adapt/', '/evidence/', '/about/', '/help/', '/offline/', '/404.html'];
      // Precache = every asset a built page loads eagerly: the scripts and styles named in the HTML plus their static imports.
      // Dynamic imports (MapLibre, Plot, Supabase) are left out. Files Vite dropped after generateBundle are never listed (cache.addAll fails on one 404).
      const seen = new Set();
      const follow = (rel) => {
        if (seen.has(rel) || !fs.existsSync(path.join(DIST, rel))) return;
        seen.add(rel);
        if (rel.endsWith('.js')) for (const m of fs.readFileSync(path.join(DIST, rel), 'utf8').matchAll(/(?:^|[;}])\s*import\s*(?:[^'"]*?from)?\s*["']\.\/([^"']+)["']/g)) follow('/assets/' + m[1]);
      };
      const walkHtml = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'assets' && e.name !== 'data') walkHtml(f); } else if (e.name.endsWith('.html')) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) follow(m[1]); } };
      walkHtml(DIST);
      const list = [...new Set([...core, ...[...seen].sort()])];
      const build = crypto.createHash('sha256').update(JSON.stringify(list) + assets.join()).digest('hex').slice(0, 12);
      let sw = fs.readFileSync(path.join(SRC, 'pwa/sw.js'), 'utf8');
      if (!sw.includes('const BUILD_PRECACHE = [];')) throw new Error('sw.js: BUILD_PRECACHE marker not found');
      sw = sw.replaceAll('__BUILD_ID__', build).replace('const BUILD_PRECACHE = [];', `const BUILD_PRECACHE = ${JSON.stringify(list)};`);
      if (/__BUILD_ID__/.test(sw)) throw new Error('sw.js: placeholder left');
      fs.writeFileSync(path.join(DIST, 'sw.js'), sw);
    },
  };
}

export default defineConfig({
  root: SITE,
  publicDir: path.join(ROOT, 'public'),
  envDir: ROOT,
  envPrefix: 'VITE_',
  base: '/',
  plugins: [observatoryPlugin()],
  build: {
    outDir: DIST,
    emptyOutDir: true,
    assetsInlineLimit: 0,
    cssCodeSplit: true,
    sourcemap: false,
    target: 'es2022',
    rollupOptions: { input: site.inputs },
  },
  server: { fs: { allow: [ROOT] } },
});
