// Build a MapLibre fill layer for a tract choropleth from the SAME breaks and palette as the legend, and check
// that map, legend and table cannot drift apart. Node 22, no dependencies, no network, no MapLibre install:
// the output is plain style JSON that MapLibre GL JS would accept (syntax checked against the MapLibre Style Spec
// expressions page, fetched 2026-12-10; the layer was NOT rendered in a browser here).
//
// Run from the repo root:  node knowledge/geospatial-viz-engineer/examples/choropleth_style.mjs
//
// Pattern: geometry comes from the release's tract file (GeoJSON now, PMTiles later; ADR-0003); metric values are
// joined client-side by GEOID with map.setFeatureState(...). The style spec says feature-state needs either an
// integer-castable feature id or source.promoteId; GEOIDs are 11-digit strings with leading zeros, so we use
// promoteId: 'GEOID'. Values are SYNTHETIC.

const SOURCE_ID = 'tracts';
const breaks = [38, 41, 44, 47]; // must equal legend_and_table.mjs
const palette = ['#fff3d6', '#fdc98a', '#f39a5a', '#d4613a', '#8f2d1f']; // PLACEHOLDER (Sable owns colours)

// ["step", input, output_0, stop_1, output_1, ...]  (MapLibre Style Spec, "step")
function stepExpression(input) {
  const expr = ['step', input, palette[0]];
  breaks.forEach((b, i) => expr.push(b, palette[i + 1]));
  return expr;
}

const value = ['feature-state', 'value'];
const source = {
  type: 'geojson',
  data: 'data/releases/<version>/tracts.geojson', // placeholder path from system-architecture.md layout
  promoteId: 'GEOID',
  attribution: 'Tract boundaries: US Census Bureau TIGER/Line (vintage per release manifest)',
};

const fillLayer = {
  id: 'lst-tract-fill',
  type: 'fill',
  source: SOURCE_ID,
  paint: {
    // No value or suppressed -> transparent fill; a separate hatch/outline layer marks "insufficient data",
    // so missing data is never shown as the lowest colour class.
    'fill-color': ['case', ['==', ['typeof', value], 'number'], stepExpression(value), 'rgba(0,0,0,0)'],
    'fill-opacity': ['case', ['boolean', ['feature-state', 'selected'], false], 1, 0.85],
  },
};
const outlineLayer = {
  id: 'lst-tract-outline',
  type: 'line',
  source: SOURCE_ID,
  paint: {
    'line-color': '#1f1f1f',
    // Selected tract gets a thick outline: selection is not shown by colour alone.
    'line-width': ['case', ['boolean', ['feature-state', 'selected'], false], 3, 0.4],
  },
};

// SYNTHETIC joined values (as setFeatureState would receive them). null = suppressed.
const synthetic = [
  ['SYN-01', 38.2], ['SYN-02', 44.9], ['SYN-03', null], ['SYN-04', 47.3],
  ['SYN-05', null], ['SYN-06', 42.4], ['SYN-07', 39.9], ['SYN-08', 45.8],
];

// Local evaluator for exactly the step semantics used, to cross-check against the legend's classify().
// The spec text: "Returns the output value of the stop just less than the input, or the first output if the input
// is less than the first stop." Behaviour at exact equality is tested in a browser before release (open question).
function evalStep(v) {
  let out = palette[0];
  breaks.forEach((b, i) => { if (v >= b) out = palette[i + 1]; });
  return out;
}
function legendClassify(v) { let i = 0; while (i < breaks.length && v >= breaks[i]) i += 1; return i; }

const checks = [];
const check = (n, ok) => checks.push([n, ok]);
const step = fillLayer.paint['fill-color'][2];
check('step expression has 1 + 2 x breaks outputs', step.length === 3 + 2 * breaks.length);
check('step stops strictly ascending numeric literals', breaks.every((b, i) => typeof b === 'number' && (i === 0 || b > breaks[i - 1])));
check('map colour equals legend colour for every synthetic value',
  synthetic.every(([, v]) => v === null || evalStep(v) === palette[legendClassify(v)]));
check('suppressed tracts are transparent, not class 1', fillLayer.paint['fill-color'][3] === 'rgba(0,0,0,0)');
check('promoteId set for string GEOIDs (feature-state requirement)', source.promoteId === 'GEOID');
check('selection encoded by outline width, not only colour', JSON.stringify(outlineLayer.paint['line-width']).includes('selected'));
check('source carries attribution text', typeof source.attribution === 'string' && source.attribution.length > 0);

for (const [n, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}`);
console.log('\n--- feature-state calls the app would make (SYNTHETIC) ---');
for (const [id, v] of synthetic) {
  console.log(`map.setFeatureState({source: '${SOURCE_ID}', id: '${id}'}, {value: ${v === null ? 'null' : v}})  -> ${v === null ? 'transparent + hatch layer' : evalStep(v)}`);
}
console.log('\n--- style JSON ---');
console.log(JSON.stringify({ sources: { [SOURCE_ID]: source }, layers: [fillLayer, outlineLayer] }, null, 2));
process.exitCode = checks.every(([, ok]) => ok) ? 0 : 1;
