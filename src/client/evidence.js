/* P27: client-side filter over the pre-rendered list. Works offline from the cached page. The JSON index is fetched only to search finding text. */
import './common.js';
import { $, $$, say } from './lib.js';
const list = $('#evidence-list'); const items = $$('li', list); const total = items.length;
let index = null;
const norm = (s) => s.toLowerCase();
async function ensureIndex() { if (index || !list.dataset.index) return; try { const r = await fetch(list.dataset.index, { credentials: 'omit' }); if (r.ok) index = new Map((await r.json()).map((x) => [x.id, norm(`${x.t} ${x.f ?? ''}`)])); } catch { /* title search still works */ } }
async function apply(user) {
  const q = norm($('#q').value.trim());
  if (q) await ensureIndex();
  const divs = $$('input[name="class"]:checked').map((c) => c.value);
  let shown = 0;
  for (const li of items) {
    const id = li.querySelector('a').getAttribute('href').split('/')[2];
    const ok = (!q || li.dataset.text.includes(q) || (index?.get(id) ?? '').includes(q)) && (!divs.length || divs.includes(li.dataset.class));
    li.hidden = !ok; if (ok) shown++;
  }
  const s = $('#sortby').value;
  if (s !== 'relevance') { const k = (li) => Number(li.dataset.year) || 0; [...items].sort((a, b) => (s === 'year-desc' ? k(b) - k(a) : k(a) - k(b))).forEach((li) => list.append(li)); }
  else items.slice().sort((a, b) => a.dataset.text.localeCompare(b.dataset.text)).forEach((li) => list.append(li));
  $('#result-count').textContent = `Showing ${shown} of ${total} sources.`;
  $('#applied-filters').textContent = [q && `Search: ${q}`, divs.length && `Type of source: ${divs.join(', ')}`].filter(Boolean).join('. ');
  $('#empty').hidden = shown !== 0;
}
$('#evidence-filter').addEventListener('submit', (e) => e.preventDefault());
let timer;
$('#evidence-filter').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => apply(true), 400); }); // the status line announces once, after typing pauses $('#evidence-filter').addEventListener('change', () => apply(true));
$('#clear-filters').addEventListener('click', () => { $('#q').value = ''; $$('input[name="class"]').forEach((c) => { c.checked = false; }); apply(true); $('#q').focus(); });
