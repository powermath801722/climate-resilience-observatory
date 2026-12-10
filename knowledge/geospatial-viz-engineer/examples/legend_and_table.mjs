// Accessible legend + data-table HTML for a SYNTHETIC tract layer, with label-completeness checks.
//
// Worked example for knowledge/geospatial-viz-engineer (step 8). Node 22, no dependencies, no network.
// Run from the repo root:  node knowledge/geospatial-viz-engineer/examples/legend_and_table.mjs
//
// ALL VALUES AND TRACT IDS ARE SYNTHETIC. The tract ids are "SYN-xx", not real GEOIDs, so nothing here can be
// mistaken for a finding about a real place. The palette is a PLACEHOLDER: the UI designer (Sable) owns the final
// colours, and colour-vision simulation has not been run on it (see ../limitations.md).
//
// Rules implemented (repo sources):
//   five labels on every number ............ docs/research/scientific-uncertainty.md section 1
//   LST never called air temperature ....... scientific-uncertainty.md section 2
//   table + text summary for every map ..... ADR-0003, accessible-visualization skill
//   suppression with a stated reason ....... docs/research/data-quality-and-provenance.md section 5
//   no information by colour alone ......... WCAG 2.2 SC 1.4.1 (Understanding page fetched 2026-12-10)

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));

// ---- 1. Layer metadata: what the provenance sidecar would supply ------------------------------------------
const layer = {
  layerId: 'SYNTHETIC_lst_summer_median_tract',
  metric: 'Land surface temperature (LST), median of clear-sky scenes',
  units: '°C',
  dataType: 'Satellite retrieval (SYNTHETIC values for this example; real layer: Landsat 8/9 Collection 2 Level-2 ST)',
  placeScale: 'Census tract mean of 30 m pixels, not population-weighted (SYNTHETIC tracts)',
  time: 'Clear-sky scenes, June-August (SYNTHETIC), late-morning overpass, local time',
  uncertainty: 'Retrieval error not quantified in this example; per-tract count of clear observations shown',
  source: 'SYNTHETIC example data; no real source',
  release: 'example-0.0 (not a data release)',
  statusFlags: ['synthetic'],
  caveat: 'LST is the temperature of surfaces (roofs, roads, canopy), not the air temperature people breathe. '
        + 'Area values do not describe any individual home or person.',
};

// ---- 2. SYNTHETIC tracts ----------------------------------------------------------------------------------
// value: synthetic LST in °C; nClear: clear observations; validFrac: share of valid land pixels.
const tracts = [
  { id: 'SYN-01', name: 'Synthetic tract 1', value: 38.2, nClear: 6, validFrac: 0.92 },
  { id: 'SYN-02', name: 'Synthetic tract 2', value: 44.9, nClear: 5, validFrac: 0.88 },
  { id: 'SYN-03', name: 'Synthetic tract 3', value: 41.7, nClear: 2, validFrac: 0.81 }, // too few clear obs
  { id: 'SYN-04', name: 'Synthetic tract 4', value: 47.3, nClear: 7, validFrac: 0.95 },
  { id: 'SYN-05', name: 'Synthetic tract 5', value: 35.6, nClear: 6, validFrac: 0.40 }, // < 50 % valid pixels
  { id: 'SYN-06', name: 'Synthetic tract 6', value: 42.4, nClear: 4, validFrac: 0.77 },
  { id: 'SYN-07', name: 'Synthetic tract 7', value: 39.9, nClear: 5, validFrac: 0.90 },
  { id: 'SYN-08', name: 'Synthetic tract 8', value: 45.8, nClear: 3, validFrac: 0.66 },
];

// Proposed thresholds from data-quality-and-provenance.md section 5 (scientists own them).
const MIN_CLEAR = 3;
const MIN_VALID_FRAC = 0.5;

// ---- 3. Classes (fixed breaks, sequential, light = lower, dark = higher) ---------------------------------
const breaks = [38, 41, 44, 47]; // 5 classes; SYNTHETIC breaks chosen for the example only
const palette = ['#fff3d6', '#fdc98a', '#f39a5a', '#d4613a', '#8f2d1f']; // PLACEHOLDER, owned by Sable
const NO_DATA = { label: 'Insufficient data (hatched, not coloured)', pattern: 'diagonal hatch' };

function classify(v) {
  let i = 0;
  while (i < breaks.length && v >= breaks[i]) i += 1;
  return i;
}
function suppressionReason(t) {
  if (t.validFrac < MIN_VALID_FRAC) return `fewer than ${MIN_VALID_FRAC * 100}% valid land pixels (${Math.round(t.validFrac * 100)}%)`;
  if (t.nClear < MIN_CLEAR) return `fewer than ${MIN_CLEAR} clear observations (${t.nClear})`;
  return null;
}
const fmt = (v) => v.toFixed(1);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function classLabel(i) {
  if (i === 0) return `below ${breaks[0]} ${layer.units}`;
  if (i === breaks.length) return `${breaks[i - 1]} ${layer.units} or above`;
  return `${breaks[i - 1]} to below ${breaks[i]} ${layer.units}`;
}

// ---- 4. Build rows -----------------------------------------------------------------------------------------
const rows = tracts.map((t) => {
  const reason = suppressionReason(t);
  return reason
    ? { ...t, shown: null, cls: null, classText: NO_DATA.label, reason }
    : { ...t, shown: t.value, cls: classify(t.value), classText: classLabel(classify(t.value)), reason: '' };
});
// Default sort: highest shown value first, suppressed rows last (table must also be user-sortable in the app).
rows.sort((a, b) => (b.shown ?? -Infinity) - (a.shown ?? -Infinity));

// ---- 5. HTML -----------------------------------------------------------------------------------------------
const labelBlock = `
  <dl class="layer-labels">
    <dt>Metric</dt><dd>${esc(layer.metric)} (${esc(layer.units)})</dd>
    <dt>Data type</dt><dd>${esc(layer.dataType)}</dd>
    <dt>Place and scale</dt><dd>${esc(layer.placeScale)}</dd>
    <dt>Time</dt><dd>${esc(layer.time)}</dd>
    <dt>Uncertainty</dt><dd>${esc(layer.uncertainty)}</dd>
    <dt>Source</dt><dd>${esc(layer.source)}</dd>
    <dt>Data release</dt><dd>${esc(layer.release)}</dd>
  </dl>
  <p class="caveat">${esc(layer.caveat)}</p>`;

const legendItems = palette.map((c, i) => {
  const n = rows.filter((r) => r.cls === i).length;
  return `    <li><span class="swatch" style="background:${c}" aria-hidden="true"></span>`
       + `<span class="class-text">Class ${i + 1} of ${palette.length}: ${esc(classLabel(i))}</span> `
       + `<span class="count">(${n} tract${n === 1 ? '' : 's'})</span></li>`;
});
const nSupp = rows.filter((r) => r.cls === null).length;
legendItems.push(`    <li><span class="swatch hatch" aria-hidden="true"></span><span class="class-text">${esc(NO_DATA.label)}</span> `
  + `<span class="count">(${nSupp} tract${nSupp === 1 ? '' : 's'})</span></li>`);

const legend = `
<figure class="map-legend" aria-labelledby="legend-title">
  <figcaption id="legend-title">Legend: ${esc(layer.metric)}, ${esc(layer.units)}. Lighter = lower LST, darker = higher LST.</figcaption>
  <ol class="legend-classes">
${legendItems.join('\n')}
  </ol>
</figure>`;

const shown = rows.filter((r) => r.shown !== null);
const hi = shown[0];
const lo = shown[shown.length - 1];
const summary = `<p class="text-summary" id="summary">SYNTHETIC example. Of ${rows.length} tracts, ${shown.length} have enough clear-sky `
  + `observations to show. Median clear-sky land surface temperature ranges from ${fmt(lo.shown)} ${layer.units} (${esc(lo.name)}) `
  + `to ${fmt(hi.shown)} ${layer.units} (${esc(hi.name)}). ${nSupp} tracts are marked insufficient data. `
  + `These are surface temperatures, not air temperatures, and describe areas, not people.</p>`;

const tableRows = rows.map((r) => `      <tr>
        <th scope="row">${esc(r.name)} <span class="id">(${esc(r.id)})</span></th>
        <td>${r.shown === null ? '<span class="na">not shown</span>' : fmt(r.shown)}</td>
        <td>${esc(r.classText)}</td>
        <td>${r.nClear}</td>
        <td>${Math.round(r.validFrac * 100)}%</td>
        <td>${esc(r.reason || 'none')}</td>
      </tr>`).join('\n');

const table = `
<table class="data-table" aria-describedby="summary">
  <caption>${esc(layer.metric)} by tract, ${esc(layer.units)}. ${esc(layer.time)}. Source: ${esc(layer.source)}. Release: ${esc(layer.release)}.</caption>
  <thead>
    <tr>
      <th scope="col" aria-sort="descending">LST median (${esc(layer.units)})</th>
      <th scope="col">Class</th>
      <th scope="col">Clear observations (n)</th>
      <th scope="col">Valid land pixels</th>
      <th scope="col">Suppression reason</th>
    </tr>
  </thead>
  <tbody>
${tableRows}
  </tbody>
</table>`.replace('<thead>\n    <tr>\n', '<thead>\n    <tr>\n      <th scope="col">Tract</th>\n');

const html = `<!-- SYNTHETIC example output of legend_and_table.mjs; not real data -->
<section class="layer-panel" aria-labelledby="layer-title">
  <h2 id="layer-title">${esc(layer.metric)} <span class="badge">SYNTHETIC</span></h2>
${labelBlock}
${legend}
${summary}
${table}
</section>
`;

// ---- 6. Label-completeness and safety checks --------------------------------------------------------------
const checks = [];
const check = (name, ok) => checks.push({ name, ok });

for (const k of ['metric', 'units', 'dataType', 'placeScale', 'time', 'uncertainty', 'source', 'release']) {
  check(`layer label present: ${k}`, typeof layer[k] === 'string' && layer[k].trim().length > 0);
}
check('metric names LST explicitly', /land surface temperature|\bLST\b/i.test(layer.metric));
check('no air-temperature wording on an LST layer', !/\bair temperature\b(?! people)/i.test(layer.metric + layer.dataType));
check('caveat says LST is not air temperature', /not the air temperature/i.test(layer.caveat));
check('every legend class has a text range with units', palette.every((_, i) => classLabel(i).includes(layer.units)));
check('legend has a no-data entry that is not a colour', legendItems.some((l) => l.includes('hatch')));
check('legend text does not rely on colour names', !/\b(red|orange|yellow|green|blue|purple)\b/i.test(legend));
check('palette and class count agree', palette.length === breaks.length + 1);
check('breaks strictly ascending', breaks.every((b, i) => i === 0 || b > breaks[i - 1]));
check('every tract appears in the table', tracts.every((t) => table.includes(`(${t.id})`)));
check('every suppressed row states a reason', rows.every((r) => r.shown !== null || r.reason.length > 0));
check('no suppressed value leaks into the table', rows.every((r) => r.shown !== null || !table.includes(fmt(r.value))));
check('table has caption and scoped headers', table.includes('<caption>') && table.includes('scope="col"') && table.includes('scope="row"'));
check('text summary present and non-causal', /ranges from/.test(summary) && !/\b(cause|effect|impact)\b/i.test(summary));
check('legend counts sum to tract count',
  palette.reduce((s, _, i) => s + rows.filter((r) => r.cls === i).length, 0) + nSupp === tracts.length);
check('output marked SYNTHETIC', html.includes('SYNTHETIC'));

// Negative test: a legend built from a layer missing its uncertainty label must fail the same check.
const broken = { ...layer, uncertainty: '' };
const negOk = !(typeof broken.uncertainty === 'string' && broken.uncertainty.trim().length > 0);

const outHtml = join(HERE, 'legend_and_table.example.html');
writeFileSync(outHtml, html);
let failed = 0;
for (const c of checks) {
  if (!c.ok) failed += 1;
  console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}`);
}
console.log(`NEGATIVE TEST (missing uncertainty label is caught): ${negOk ? 'PASS' : 'FAIL'}`);
console.log(`\n${checks.length - failed}/${checks.length} checks passed; wrote ${outHtml.split('/knowledge/')[1] ? 'knowledge/' + outHtml.split('/knowledge/')[1] : outHtml}`);
console.log(`tracts: ${tracts.length}, shown: ${shown.length}, suppressed: ${nSupp}`);
console.log('\n--- text summary ---');
console.log(summary.replace(/<[^>]+>/g, ''));
process.exitCode = failed || !negOk ? 1 : 0;
