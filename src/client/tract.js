/* P07: one shell for every tract (rewrite /atlas/tract/* in public/_redirects). The GEOID is read from the path and validated. */
import './common.js';
import { $, getRelease, releaseProblem, offlineNote, mount } from './lib.js';
import { loadMetas, loadRows } from './layer-ctx.js';
import { isGeoid, COUNTIES } from '../ui/url-state.js';
import { numberCard, stateCard, certainty } from '../ui/components.js';
import { html } from '../ui/html.js';
import { countyOf } from '../data/layers.js';

const root = $('#tract-root');
const geoid = location.pathname.split('/').filter(Boolean)[2] ?? '';
if (!isGeoid(geoid)) { mount(root, stateCard('error', 'That tract ID is not valid', 'A tract ID has 11 digits and starts with 12086 (Miami-Dade), 12011 (Broward) or 12099 (Palm Beach).', html`<p><a href="/atlas">Back to the Atlas</a></p>`)); }
else {
  $('#crumb-tract').textContent = `Tract ${geoid}`;
  document.title = `Tract ${geoid} - Atlas - Climate Resilience Observatory`;
  $('#page-title').textContent = `Tract ${geoid}`;
  const rel = await getRelease(); const p = releaseProblem(rel);
  if (p) mount(root, p);
  else {
    const { metas } = await loadMetas(rel);
    const off = offlineNote(rel);
    const cards = [];
    for (const m of metas) {
      const r = await loadRows(rel, m, null);
      if (r.error) { cards.push(releaseProblem({ state: 'error', reason: r.error })); continue; }
      const row = r.rows.find((x) => x.geoid === geoid);
      cards.push(row ? numberCard({ metric: m.title, value: row.value, unit: m.unit, dataType: m.dataType, place: `Census tract ${geoid}, ${row.county}; area mean, not population-weighted`, time: m.sc.temporal_coverage, kind: m.isLst ? 'lst' : 'other', nDates: m.sc.n_unique_dates, interval: 'not quantified', state: row.state, source: m.sc.source_version, release: rel.version, methodHref: `/atlas/layers/${m.id}/`, status: m.status[0] }) : html`<p>${m.title}: no row for this tract in this layer.</p>`);
    }
    mount(root, html`${off ? html`<p class="offline-notice"><span class="offline-label">${off}</span></p>` : ''}<p>${countyOf(geoid)}. Geography vintage ${metas[0]?.sc.geography_vintage ?? 'not stated'}.</p>
<section><h2>Values for this area</h2><div class="stack">${cards}</div></section>
<section><h2>Why does this area look hot?</h2><p>Land surface temperature (LST) is the temperature of surfaces seen by a satellite. Across cities, hotter surfaces are associated with less tree cover and more paved area <a href="/evidence/benz2021-surface-heat-race-class/">benz2021-surface-heat-race-class</a>. This is an association, not a cause for this tract.</p></section>
<section class="card-state"><h2>Is it dangerous?</h2><p>This map does not measure the air temperature you feel or your personal risk. A Miami-Dade study found that satellite surface temperature and air temperature are not the same thing: <a href="/evidence/muse2024-miami-lst-sat/">Muse et al. 2024</a>. For official heat alerts and heat-stroke guidance see <a href="/climate">Climate: Now</a>.</p></section>
<section><h2>Uncertainty</h2><p>Not ranked: no rank bands are available in this release. Rank numbers are never shown.</p></section>
<ul class="cluster" role="list"><li><a href="/atlas/table">View the table</a></li><li><a href="/atlas">Back to the Atlas</a></li></ul>`);
  }
}
