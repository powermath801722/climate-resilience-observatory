/* Prebuild (ADR-0021 item 5): generates the multi-page HTML inputs under src/_site/, the evidence pages and index, content pages and
   per-layer pages. Fails on an unknown [source-id], an unreplaced placeholder, an unknown adaptation field or an invalid release.
   Run: node src/build/prerender.mjs   (npm run prebuild) */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { layout } from '../ui/layout.js';
import { validateCurrent, validateManifest } from '../data/release.js';
import { splitFrontMatter, renderContentPage, BuildError } from './content.mjs';
import { buildPages } from './pages.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const SRC = path.resolve(here, '..');
export const ROOT = path.resolve(SRC, '..');
export const SITE_DIR = path.join(SRC, '_site');
const APP = path.join(ROOT, 'docs/research/app-content');

const ADAPT_KEYS = new Set(['revision', 'costs_source', 'id', 'title', 'summary_plain', 'mechanism', 'evidence', 'costs', 'tradeoffs', 'uncertainty', 'does_not_say', 'display_sentence', 'what_was_evaluated_not_advice', 'official_guidance_link', 'official_guidance_link_during', 'official_guidance_source_ids', 'official_guidance_link_note', 'last_reviewed', 'authors', 'review']);
const EVID_KEYS = new Set(['outcome', 'metric', 'certainty', 'grade_ref', 'measured_or_modelled', 'place_climate', 'effect', 'sources', 'contested', 'contested_reason', 'grade_framework', 'n_studies', 'n_studies_note', 'grade_note', 'display_sentence', 'card_text', 'measured_or_modelled_token', 'sources_modelled_not_used_for_grade', 'contested_state', 'certainty_state', 'owner_decision', 'n_studies_verified', 'n_studies_label', 'sources_context_not_used_for_grade', 'contested_decision_by', 'contested_decision_date', 'contested_decision_ref']);
const DECISION_KEYS = new Set(['id', 'status', 'fills', 'placeholder']);
const ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
/** Controlled rendering of an owner-decision placeholder: only a marker whose decision id is declared on the same card is replaced, with a
 *  visible state. Any other "[... PLACEHOLDER" or "[WORDING" text is left in place and fails the page check in generate(). */
export function resolveDecisionMarkers(card) {
  const ids = new Set((card.evidence || []).map((e) => e.owner_decision?.id).filter(Boolean));
  const subject = new Map((card.evidence || []).filter((e) => e.owner_decision?.id).map((e) => [e.owner_decision.id, e.outcome]));
  const walk = (v) => (typeof v === 'string' ? v.replace(/\[([A-Za-z0-9]+) PLACEHOLDER[^\]]*\]/g, (m, id) => (ids.has(id) ? `${subject.get(id)}: wording not yet decided (owner decision ${id}).` : m))
    : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v);
  return walk(card);
}
/** Staff text must never reach a public page (Wren B-05). The build fails on any of these in the generated HTML. */
export const STAFF_TEXT = /\[Pending|\[Sol\b|\[Vera\b|\[Nico\b|\[set by|\[to be set|\(default:|Not yet written|pending a clinical check|PLACEHOLDER|\[WORDING|auditor has not confirmed|Until then this section is not shipped|<strong>Pending:<\/strong>|<strong>Owner:<\/strong>/;
export const UNRESOLVED_MARKER = /\[[A-Za-z0-9 ]*PLACEHOLDER|\[WORDING/;
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha = (/** @type {any} */ b) => crypto.createHash('sha256').update(b).digest('hex');

export function loadRelease() {
  const cur = path.join(ROOT, 'data/releases/CURRENT');
  if (!fs.existsSync(cur)) return null;
  const curText = fs.readFileSync(cur);
  const cv = validateCurrent(JSON.parse(curText.toString()));
  if (!cv.ok) throw new BuildError(`data/releases/CURRENT: invalid (${/** @type {any} */ (cv).reason})`);
  const c = cv.value;
  const mp = path.join(ROOT, 'data/releases', c.version, 'manifest.json');
  const mb = fs.readFileSync(mp);
  if (sha(mb) !== c.manifest_sha256) throw new BuildError('data/releases/CURRENT: manifest hash mismatch');
  const mv = validateManifest(JSON.parse(mb.toString()), c.version);
  if (!mv.ok) throw new BuildError(`manifest.json: invalid (${/** @type {any} */ (mv).reason})`);
  const manifest = mv.value;
  const sidecars = {};
  for (const o of manifest.outputs) {
    const m = /^layers\/([a-z0-9][a-z0-9_-]{0,63})\.provenance\.json$/.exec(o.path);
    if (!m) continue;
    const b = fs.readFileSync(path.join(ROOT, 'data/releases', c.version, o.path));
    if (sha(b) !== o.sha256) throw new BuildError(`${o.path}: hash mismatch`);
    sidecars[m[1]] = JSON.parse(b.toString());
  }
  return { version: c.version, manifest_sha256: c.manifest_sha256, manifest, sidecars };
}

/** Author-year text for a source link ("Benz et al. 2021"); the id stays in the link title. */
export function citeLabel(r) {
  const y = r.issued?.['date-parts']?.[0]?.[0] ?? 'n.d.';
  const a = r.author || [];
  const who = a.length ? (a.length === 1 ? a[0].family : a.length === 2 ? `${a[0].family} and ${a[1].family}` : `${a[0].family} et al.`) : (r.institution || r.id);
  return `${who} ${y}`.trim();
}

export function loadContext() {
  const bib = readJson(path.join(ROOT, 'docs/research/bibliography.json'));
  const ids = new Set(bib.map((r) => r.id));
  for (const r of bib) if (!ID_RE.test(r.id.replace(/[._]/g, '-'))) throw new BuildError(`unsafe source id ${r.id}`);
  const adapt = [];
  for (const f of fs.readdirSync(path.join(APP, 'adaptation')).filter((x) => /^[a-z]/.test(x) && x.endsWith('.json')).sort()) {
    const j = readJson(path.join(APP, 'adaptation', f));
    for (const k of Object.keys(j)) if (!ADAPT_KEYS.has(k)) throw new BuildError(`${f}: unknown field ${k}`);
    if (!ID_RE.test(j.id)) throw new BuildError(`${f}: unsafe id`);
    for (const e of j.evidence) for (const k of Object.keys(e)) if (!EVID_KEYS.has(k)) throw new BuildError(`${f}: unknown evidence field ${k}`);
    for (const e of j.evidence) if (e.owner_decision) for (const k of Object.keys(e.owner_decision)) if (!DECISION_KEYS.has(k)) throw new BuildError(`${f}: unknown owner_decision field ${k}`);
    adapt.push(resolveDecisionMarkers(j));
  }
  const release = loadRelease();
  const costs = readJson(path.join(APP, 'adaptation/_costs.json'));
  const dash = readJson(path.join(APP, 'climate/dashboard.json'));
  const pdir = path.join(APP, 'pages');
  const labels = new Map(bib.map((r) => [r.id, citeLabel(r)]));
  const base = { ids, labels, release, sourceCount: bib.length };
  const contentFiles = fs.readdirSync(pdir).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const text = fs.readFileSync(path.join(pdir, f), 'utf8');
    const r = renderContentPage(text, f, base);
    return { file: f, ...r };
  });
  // Glossary comes from knowledge/_shared/glossary.md when no content page supplies it.
  if (!contentFiles.some((f) => f.meta.route === '/about/glossary')) {
    const g = fs.readFileSync(path.join(ROOT, 'knowledge/_shared/glossary.md'), 'utf8');
    const r = renderContentPage(g.replace(/^---[\s\S]*?\n---\n/, '---\ntitle: Glossary\nroute: /about/glossary\nstatus: draft, not published\n---\n'), 'glossary.md', base);
    contentFiles.push({ file: 'glossary.md', ...r });
  }
  const sorted = [...bib].sort((a, b) => a.title.localeCompare(b.title));
  const idxBody = JSON.stringify(sorted.map((r) => ({ id: r.id, t: r.title, y: r.issued?.['date-parts']?.[0]?.[0] ?? null, d: r['x-division'], g: r['x-geography'], f: r['x-findings'], v: r['x-verified'] })));
  const evidenceIndexPath = `/evidence/index.${sha(idxBody).slice(0, 8)}.json`;
  return { bib: sorted, ids, labels, release, adapt, costs, dash, contentFiles, evidenceIndexPath, idxBody };
}

const rel = (from, to) => { const r = path.relative(path.dirname(from), to).split(path.sep).join('/'); return r.startsWith('.') ? r : './' + r; };

/** theme-color follows --surface from tokens.css (light in :root, dark in the prefers-color-scheme block). */
export function themeColors() {
  const css = fs.readFileSync(path.join(SRC, 'styles/tokens.css'), 'utf8');
  const light = /:root\s*\{[^}]*?--surface:\s*(#[0-9a-fA-F]{6})/.exec(css)?.[1];
  const dark = /prefers-color-scheme:\s*dark\)\s*\{[^}]*?--surface:\s*(#[0-9a-fA-F]{6})/.exec(css)?.[1];
  if (!light || !dark) throw new BuildError('tokens.css: --surface (light or dark) not found for theme-color');
  return { light, dark };
}

export function generate() {
  const ctx = loadContext();
  fs.rmSync(SITE_DIR, { recursive: true, force: true });
  fs.mkdirSync(SITE_DIR, { recursive: true });
  const pages = buildPages(ctx);
  const theme = themeColors();
  const seen = new Set();
  const inputs = {};
  const routes = [];
  for (const p of pages) {
    if (seen.has(p.route)) throw new BuildError(`duplicate route ${p.route}`);
    seen.add(p.route);
    const out = path.join(SITE_DIR, p.file ?? (p.route === '/' ? 'index.html' : `${p.route}/index.html`));
    const script = path.join(SRC, 'client', `${p.script}.js`);
    if (!fs.existsSync(script)) throw new BuildError(`${p.route}: missing client script ${p.script}.js`);
    const doc = layout({ ...p, themeColors: theme, cssHrefs: ['tokens', 'base', 'components', 'map'].map((n) => rel(out, path.join(SRC, 'styles', n + '.css'))), scriptSrc: rel(out, script) });
    if (STAFF_TEXT.test(doc)) throw new BuildError(`${p.route}: staff text would be published (${STAFF_TEXT.exec(doc)[0]})`);
    if (UNRESOLVED_MARKER.test(doc)) throw new BuildError(`${p.route}: an unresolved PLACEHOLDER or WORDING marker would be published`);
    if (/\{\{|="undefined"|>undefined<|\[object Object\]|<value>/.test(doc)) throw new BuildError(`${p.route}: leftover placeholder, undefined or object text`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, doc);
    inputs[p.route === '/' ? 'index' : p.route.slice(1).replace(/\//g, '__')] = out;
    routes.push(p.route);
  }
  const stat = path.join(SITE_DIR, '_static');
  fs.mkdirSync(path.join(stat, 'evidence'), { recursive: true });
  fs.writeFileSync(path.join(stat, ctx.evidenceIndexPath), ctx.idxBody);
  fs.writeFileSync(path.join(SITE_DIR, '_manifest.json'), JSON.stringify({ inputs, routes, compare: ctx.compareData, release: ctx.release?.version ?? null }, null, 1));
  fs.writeFileSync(path.join(stat, 'adapt-compare.json'), JSON.stringify(ctx.compareData));
  return { pages: pages.length, release: ctx.release?.version ?? null };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { const r = generate(); console.log(`prerender: ${r.pages} pages; release ${r.release ?? 'none (no_release state)'}`); }
  catch (e) { console.error('prerender FAILED:', e instanceof BuildError ? e.message : e); process.exit(1); }
}
