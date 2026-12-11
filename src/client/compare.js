/* P16: two or three interventions side by side, selection in ?ids=. No totals, scores or winner. */
import './common.js';
import { $, $$, say, mount } from './lib.js';
import { dataTable, stateCard } from '../ui/components.js';
import { COMPARE_ROWS } from '../ui/compare-rows.js';
import { html } from '../ui/html.js';
import { parseState, buildQuery } from '../ui/url-state.js';
import { setHtml } from '../ui/render.js';

const data = await fetch('/adapt-compare.json', { credentials: 'omit' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const out = $('#compare-out');
const st = parseState(location.search);
const boxes = $$('input[name="ids"]');
boxes.forEach((b) => { b.checked = st.ids.includes(b.value); });
function draw(user) {
  const ids = boxes.filter((b) => b.checked).map((b) => b.value).slice(0, 3);
  history.replaceState(null, '', location.pathname + buildQuery({ ids }));
  if (!data) { mount(out, stateCard('error', 'We could not load the comparison', 'Reload the page, or open each intervention page from Adapt.')); return; }
  if (ids.length < 2) { mount(out, stateCard('status', 'Choose two or three interventions', 'Tick at least two boxes above.')); return; }
  mount(out, dataTable({ id: 'cmp', caption: 'Interventions side by side. No totals, scores or winner.', rowHeader: 'row', columns: [{ key: 'row', label: 'Row' }, ...ids.map((i) => ({ key: i, label: data[i].title }))], rows: COMPARE_ROWS.map(([n, f]) => ({ row: n, ...Object.fromEntries(ids.map((i) => [i, f(data[i])])) })) }));
  if (user) say.polite(`Comparing ${ids.length} interventions`);
}
boxes.forEach((b) => b.addEventListener('change', () => { if (boxes.filter((x) => x.checked).length > 3) { b.checked = false; say.polite('You can compare at most three interventions.'); return; } draw(true); }));
draw(false);
