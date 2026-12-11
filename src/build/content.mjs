/* Build-time content: front matter, a small Markdown renderer with raw HTML DISABLED (T12), [source-id] links, placeholders.
   Fails (throws BuildError) on an unknown [source-id], an unknown or unresolvable placeholder, or leftover "{{". */
import { html, raw, esc, safeUrl, join } from '../ui/html.js';

export class BuildError extends Error {}
export const SITE_CONTACT = 'https://github.com/powermath801722/climate-resilience-observatory/issues';
export const NO_RELEASE_WORDING = 'no data release yet';

export function splitFrontMatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const k = /^([a-z_]+):\s*(.*)$/.exec(line);
    if (k) meta[k[1]] = k[2].replace(/^"(.*)"$/, '$1');
  }
  return { meta, body: text.slice(m[0].length) };
}

const DEFAULTS = {
  'a11y.known_gaps': 'Not yet assessed.',
  'privacy.lookup.status': 'not yet decided (owner decision 13)',
  'privacy.offline.status': 'design commitment; not yet tested',
  'privacy.accounts': 'Not yet written: pending the supabase-auth-engineer, security-engineer and netlify-engineer.',
  'privacy.browser_storage': 'Not yet written: pending the security-engineer and netlify-engineer.',
};
const A11Y_AREAS = ['automated', 'keyboard', 'screen_reader', 'reflow', 'colour', 'devices'];

/** @param {{release: null | {version:string, manifest_sha256:string, manifest:any, sidecars:Record<string,any>}, sourceCount:number}} ctx */
export function resolvePlaceholder(key, ctx) {
  if (/^release\.layers\.[a-z0-9_]+\.uncertainty$/.test(key)) { const v = ctx.release?.sidecars?.[key.split('.')[2]]?.uncertainty; return v == null || v === '' ? 'not quantified' : String(v); }
  if (key === 'site.contact') return SITE_CONTACT;
  if (key === 'release.source_count') return String(ctx.sourceCount);
  if (Object.hasOwn(DEFAULTS, key)) return DEFAULTS[key];
  const a = /^a11y\.([a-z_]+)\.(status|method|date)$/.exec(key);
  if (a && A11Y_AREAS.includes(a[1])) return a[2] === 'status' ? 'Not yet tested' : 'none yet';
  if (key.startsWith('release.')) {
    const r = ctx.release;
    if (!r) return NO_RELEASE_WORDING;
    const m = r.manifest;
    const direct = {
      'release.version': r.version, 'release.date': m.finished_at, 'release.pipeline_commit_sha': m.pipeline_commit,
      'release.manifest_sha256': r.manifest_sha256, 'release.actions_run_url': m.run_url,
      'release.geography_vintage': Object.values(r.sidecars)[0]?.geography_vintage,
      'release.layers_list': Object.keys(r.sidecars).join(', '),
    };
    if (direct[key] != null && direct[key] !== '') return String(direct[key]);
    let p = /^release\.parameters\.([a-z0-9_]+)$/.exec(key);
    if (p && m.parameters && p[1] in m.parameters) return String(m.parameters[p[1]]);
    p = /^release\.layers\.([a-z0-9_]+)\.([a-z0-9_]+)$/.exec(key);
    if (p) {
      const sc = r.sidecars[p[1]];
      const v = sc?.[p[2]];
      if (v == null) throw new BuildError(`placeholder {{${key}}}: layer or field not in release ${r.version}`);
      return Array.isArray(v) ? v.join(', ') : String(v);
    }
    throw new BuildError(`unresolved placeholder {{${key}}} (release ${r.version} present)`);
  }
  throw new BuildError(`unknown placeholder {{${key}}}`);
}

/** Before a release exists, sentences that would carry a release value mid-clause are replaced by clean wording (page build_rule). */
export function noReleaseSentences(t) {
  return t
    .replace(/using the\s+`\{\{release\.geography_vintage\}\}`\s+tract boundaries/g, 'using the tract boundaries named in the release')
    .replace(/clear-sky scenes, `\{\{release\.layers\.lst\.temporal_coverage\}\}`; late-morning overpass, observed between\s+`\{\{release\.layers\.lst\.overpass_local_min\}\}` and `\{\{release\.layers\.lst\.overpass_local_max\}\}` local time\./g, 'clear-sky scenes, late-morning overpass; the period and the observed times are stated on each layer once a release exists.')
    .replace(/from\s+`\{\{release\.layers\.lst\.n_clear_sky_dates\}\}` clear-sky dates\./g, 'from the clear-sky dates behind each tract value (the count is shown with the value once a release exists).');
}

export function fillPlaceholders(text, ctx) {
  if (!ctx.release) text = noReleaseSentences(text);
  if (!ctx.release) text = text.replace(/Release `\{\{release\.version\}\}` covers/g, 'No data release has been published yet; the first release will cover');
  const plain = (k) => !/manifest_sha256|pipeline_commit_sha|actions_run_url/.test(k);
  text = text.replace(/`\{\{\s*([A-Za-z0-9_.*<>-]+)\s*\}\}`/g, (m, k) => (plain(k) ? `{{${k}}}` : m));
  return text.replace(/\{\{\s*([A-Za-z0-9_.*<>-]+)\s*\}\}/g, (_, k) => resolvePlaceholder(k, ctx).replace(/\s*\(default:[^)]*\)/g, ''));
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const REPO_BLOB = 'https://github.com/powermath801722/climate-resilience-observatory/blob/main/';
const repoLink = (path) => `<a href="${esc(REPO_BLOB + path)}" rel="noopener noreferrer">${esc(path)}<span class="visually-hidden"> (opens another site)</span></a>`;

function inline(text, ctx) {
  const re = /(`[^`]+`)|\[([^\]]+)\]\(([^)\s]+)\)|\[([a-z0-9][a-z0-9._-]*)\]|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|((?:docs|knowledge|design)\/[A-Za-z0-9_.\/-]+\.(?:md|json|csv|py))/g;
  let out = ''; let last = 0; let m;
  while ((m = re.exec(text))) {
    out += esc(text.slice(last, m.index)); last = re.lastIndex;
    if (m[1]) { const inner = m[1].slice(1, -1); out += /^(?:docs|knowledge|design)\/[A-Za-z0-9_.\/-]+\.(?:md|json|csv|py)$/.test(inner) ? repoLink(inner) : `<code>${esc(inner)}</code>`; }
    else if (m[2]) {
      const href = safeUrl(m[3]); const ext = /^https?:/.test(href);
      out += `<a href="${esc(href)}"${ext ? ' rel="noopener noreferrer"' : ''}>${esc(m[2])}${ext && !/opens another site/i.test(m[2]) ? '<span class="visually-hidden"> (opens another site)</span>' : ''}</a>`;
    } else if (m[4]) {
      if (!ctx.ids.has(m[4])) { ctx.errors.push(`unknown [source-id] ${m[4]}`); out += esc(m[0]); }
      else { const lab = ctx.labels?.get(m[4]) ?? m[4]; out += `<a href="/evidence/${esc(m[4])}/"${lab !== m[4] ? ` title="${esc(m[4])}"` : ''}>${esc(lab)}</a>`; }
    } else if (m[5]) out += `<strong>${esc(m[5])}</strong>`;
    else if (m[6]) out += `<em>${esc(m[6])}</em>`;
    else if (m[7]) out += repoLink(m[7]);
  }
  return out + esc(text.slice(last));
}

/** Markdown to SafeHtml. Headings are shifted so the page owns the single h1 (a source "# " becomes the page title and is dropped). */
export function renderMarkdown(md, ctx) {
  const lines = md.replace(/<!--[\s\S]*?-->/g, '').split('\n');
  const out = []; let i = 0; let title = null; let lastHeading = 'Table';
  const isBlank = (l) => /^\s*$/.test(l);
  const listRe = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
  function list(base) {
    const first = listRe.exec(lines[i]); const ordered = /\d/.test(first[2]);
    let s = ordered ? '<ol>' : '<ul>';
    while (i < lines.length) {
      const m = listRe.exec(lines[i]);
      if (!m || m[1].length < base) break;
      if (m[1].length > base) { s = s.replace(/<\/li>$/, '') + list(m[1].length) + '</li>'; continue; }
      let t = m[3]; i++;
      while (i < lines.length && !isBlank(lines[i]) && !listRe.test(lines[i]) && /^\s+\S/.test(lines[i])) t += ' ' + lines[i++].trim();
      s += `<li>${inline(t, ctx)}</li>`;
    }
    return s + (ordered ? '</ol>' : '</ul>');
  }
  while (i < lines.length) {
    const l = lines[i];
    if (isBlank(l)) { i++; continue; }
    let m;
    if ((m = /^(#{1,4})\s+(.*)$/.exec(l))) {
      i++;
      if (m[1].length === 1 && title === null) { title = m[2]; continue; }
      const lvl = Math.min(4, Math.max(2, m[1].length)); // h1 is the page title
      lastHeading = m[2];
      out.push(`<h${lvl} id="${slug(m[2])}">${inline(m[2], ctx)}</h${lvl}>`);
    } else if (/^---+\s*$/.test(l)) { out.push('<hr>'); i++; }
    else if (l.startsWith('```')) {
      const buf = []; i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++; out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
    } else if (l.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote><p>${inline(buf.join(' '), ctx)}</p></blockquote>`);
    } else if (l.trim().startsWith('|') && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] || '')) {
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(l); i += 2; const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      out.push(`<div class="table-scroll" role="region" aria-label="${esc('Table: ' + lastHeading)}" tabindex="0"><table class="data-table"><thead><tr>${head.map((c) => `<th scope="col">${inline(c, ctx)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, k) => (k === 0 && c.length <= 60 ? `<th scope="row">${inline(c, ctx)}</th>` : `<td>${inline(c, ctx)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (listRe.test(l)) out.push(list(listRe.exec(l)[1].length));
    else {
      const buf = [];
      while (i < lines.length && !isBlank(lines[i]) && !/^(#{1,4}\s|```|>|---+\s*$)/.test(lines[i]) && !listRe.test(lines[i]) && !lines[i].trim().startsWith('|')) buf.push(lines[i++].trim());
      const para = buf.join(' '); const term = /^\*\*([^*]{1,60}?)\.?\*\*/.exec(para);
      out.push(term ? `<p id="${slug(term[1])}">${inline(para, ctx)}</p>` : `<p>${inline(para, ctx)}</p>`);
    }
  }
  return { html: raw(out.join('\n')), title };
}

/** Full page render with checks. Returns SafeHtml; throws BuildError listing every problem. */
export function renderContentPage(text, file, ctxIn) {
  const { meta, body } = splitFrontMatter(text);
  const stripped = body.replace(/<!--[\s\S]*?-->/g, '');
  let filled;
  try { filled = fillPlaceholders(stripped, ctxIn); } catch (e) { throw new BuildError(`${file}: ${e.message}`); }
  if (/\{\{|\}\}/.test(filled)) throw new BuildError(`${file}: unreplaced placeholder remains`);
  const ctx = { ids: ctxIn.ids, labels: ctxIn.labels, errors: [] };
  const r = renderMarkdown(filled, ctx);
  if (ctx.errors.length) throw new BuildError(`${file}: ${[...new Set(ctx.errors)].join('; ')}`);
  if (/\[[A-Za-z0-9 ]*PLACEHOLDER|\[WORDING/.test(filled)) throw new BuildError(`${file}: a PLACEHOLDER or WORDING marker would reach the page`);
  return { meta, ...r };
}
export { html, join };
