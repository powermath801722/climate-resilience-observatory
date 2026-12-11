/* Page definitions for every Release 1 route (docs/plans/12a-route-map.md section 2). Each returns {route, name, section, body, script, noscript, ...}.
   All text follows docs/product/page-specs.md; scientific wording comes from docs/research/app-content or is marked pending. */
import { html, raw, join, safeUrl, doiUrl, extLink, esc } from '../ui/html.js';
import * as C from '../ui/components.js';
import { SHARED } from '../data/data-states.js';
import { TEXT, LINE, LINKS, GUIDANCE } from '../ui/alert-view.js';
import { COUNTIES } from '../ui/url-state.js';
import { renderContentPage, BuildError, NO_RELEASE_WORDING } from './content.mjs';
import { COMPARE_ROWS } from '../ui/compare-rows.js';

/** Public "not yet published" card: what, why, one next step. No owner names and no "Pending" rows (Wren F-07). */
const unpublished = (what, why, next, level = 2) => C.stateCard('unpublished', `Not yet published: ${what}`, html`<p>${why}</p>${next ? html`<p><strong>What you can do now:</strong> ${next}</p>` : ''}`, undefined, level);
const nextLink = (href, label) => html`<a href="${safeUrl(href)}">${label}</a>`;
const noscriptData = 'This page shows data from a release and needs JavaScript. Without it, read the release README at /data/releases/CURRENT and the Data sources page.';
const noReleaseNoscript = (ctx) => (ctx.release ? noscriptData : `${SHARED.noRelease} ${noscriptData}`);
const loading = (name) => html`<p role="status" class="t-secondary">${SHARED.loading(name)}</p>`;
const island = (name, label, inner) => html`<section data-island="${name}" aria-label="${label}" data-state="loading">${inner ?? loading(label)}</section>`;
const relSrc = (ctx) => ctx.release?.version ?? null;
const srcLink = (ctx, href = '/about/data-sources') => C.sourcesLink(href, relSrc(ctx));
const segmented = (cur) => html`<nav aria-label="Climate views"><ul class="cluster" role="list">${[['/climate', 'Now', 'Observation and forecast'], ['/climate/past', 'Past', 'Station and reanalysis'], ['/climate/future', 'Future', 'Projection']].map(([h, l, t]) => html`<li><a href="${h}"${h === cur ? raw(' aria-current="page"') : ''}>${l}</a><br><span class="t-footnote t-secondary">${t}</span></li>`)}</ul></nav>`;
const ext = (l) => html`<a href="${safeUrl(l.href)}" rel="noopener noreferrer">${l.label}<span class="visually-hidden"> (opens another site)</span></a>`;
const wgLink = html`<a href="${LINKS.weatherGov.href}" rel="noopener noreferrer">weather.gov<span class="visually-hidden"> (opens another site)</span></a>`;
/** Text with the word weather.gov turned into the real link (no-JavaScript and failed-feed path). */
const withWg = (t) => html`${String(t).split('weather.gov').flatMap((p, i, a) => (i < a.length - 1 ? [p, wgLink] : [p]))}`;
const ALERT_SHELL = html`<div class="alert-strip" id="alert-strip" data-alerts="all"><p id="alert-text">${withWg(TEXT.S0_LINE1)}</p><p class="t-footnote" id="alert-help">${TEXT.S0_LINE2}</p></div>`;
const LST_STRIP = 'Land surface temperature (LST) is the temperature of the ground and roof surfaces seen by a satellite. Surface, not air temperature.';

/** @param {any} ctx build context: {release, bib, ids, adapt, costs, dash, pagesDir files, contentFiles} */
export function buildPages(ctx) {
  const pages = [];
  const add = (p) => pages.push({ section: undefined, script: 'common', ...p });

  // ---- P01 Home
  add({ route: '/', name: 'Home', h1: 'Climate Resilience and Urban Heat Intelligence Observatory', script: 'home', noscript: html`Heat alerts need JavaScript. ${withWg(TEXT.S0_LINE1)}`,
    body: html`<p>A research platform on unequal heat exposure and health risk in Miami-Dade, Broward and Palm Beach counties. It is a research platform, not a warning system.</p>
${srcLink(ctx)}
<section aria-labelledby="alerts-h"><h2 id="alerts-h">Official heat alerts</h2>
${ALERT_SHELL}
<p class="cluster"><button type="button" id="alert-check">Check again</button><span class="t-footnote" id="alert-last">Last checked: not yet on this device</span></p></section>
<section aria-labelledby="start-h"><h2 id="start-h">Start from a question</h2><ul class="grid-2" role="list">
<li><a href="/atlas">Look up my area</a><br><span class="t-secondary t-body-s">Atlas: census-tract layers and tables.</span></li>
<li><a href="/about/glossary#surface-urban-heat-island">What is an urban heat island?</a><br><span class="t-secondary t-body-s">Glossary and plain-language guide.</span></li>
<li><a href="/evidence">What does the evidence say?</a><br><span class="t-secondary t-body-s">Evidence library.</span></li>
<li><a href="/adapt">What can cities do?</a><br><span class="t-secondary t-body-s">Adapt: seven interventions and what is known.</span></li></ul></section>
<section aria-labelledby="rel-h"><h2 id="rel-h">Latest data release</h2><p id="release-block" data-island="release-line">${ctx.release ? html`Release ${ctx.release.version}.` : SHARED.noRelease}</p></section>` });

  // ---- P02 Climate Now
  const P02 = ctx.dash.P02.blocks;
  add({ route: '/climate', name: 'Climate: Now', section: 'Climate', script: 'home', noscript: html`Heat alerts need JavaScript. ${withWg(TEXT.S0_LINE1)}`,
    body: html`${segmented('/climate')}${C.caveatStrip('Alerts and conditions here are official or observed statements for a forecast zone. They are not the air temperature on your street and not your personal risk.')}${C.sourcesLink('/about/data-sources', relSrc(ctx))}
<section aria-labelledby="a-h"><h2 id="a-h">Active NWS heat alerts</h2>
${ALERT_SHELL}
<p class="cluster"><button type="button" id="alert-check">Check again</button><span class="t-footnote" id="alert-last">Last checked: not yet on this device</span></p>
<p class="t-body-s">Where the Miami office's experimental criteria apply, they are dated and sourced <a href="/evidence/nws-mfl2024-heat-criteria/">NWS Miami 2024 heat criteria</a>; whether they became official after 2024 is not verified.</p></section>
<section aria-labelledby="c-h"><h2 id="c-h">Current conditions and short forecast</h2>${unpublished('current conditions and forecast', 'This page does not show current conditions or a forecast yet.', html`Use the forecast from the ${ext(LINKS.weatherGov)}, or read the alert section above.`, 3)}</section>
<section id="heat-emergency" aria-labelledby="e-h"><h2 id="e-h">Heat emergency</h2><div class="notice"><div><p><strong>${GUIDANCE.G2.heading}</strong></p><p>${GUIDANCE.G2.text}</p><p class="t-footnote">${ext(LINKS.heatIllness)}</p></div></div></section>
<section aria-labelledby="n-h"><h2 id="n-h">What this page cannot tell you</h2><ul>${P02.b5_what_this_page_cannot_tell_you.required_statements.map((s) => html`<li>${s.replace(/\s*\(companion line[^)]*\)\.?$/, '.')}</li>`)}</ul></section>` });

  // ---- P03 Climate Past
  const P03 = ctx.dash.P03.blocks;
  const hn = P03.b5_hot_nights.gate.unpublished_text;
  add({ route: '/climate/past', name: 'Climate: Past', section: 'Climate', script: 'past', noscript: noReleaseNoscript(ctx),
    body: html`${segmented('/climate/past')}${C.caveatStrip('Weather is not climate: one year is weather. A 30-year normal lags a warming climate.')}${srcLink(ctx)}
<section aria-labelledby="b-h"><h2 id="b-h">Baseline</h2><p>Baseline: ${P03.b2_baseline_picker.default_option}. ${refs(P03.b2_baseline_picker.one_line_reason, ctx)}</p></section>
${island('past', 'station trend chart')}
<section aria-labelledby="hn-h"><h2 id="hn-h">Hot nights</h2>${C.stateCard('unpublished', 'Not yet published: hot nights', html`<p>${hn.line_1}</p><p>${hn.why}</p><p><strong>What you can do now:</strong> read the baseline and the weather-is-not-climate note on this page, or see <a href="/about/limitations">Limitations</a>.</p>`, undefined, 3)}</section>
<section aria-labelledby="w-h"><h2 id="w-h">Weather is not climate</h2><p>One year is weather; climate statements need a 30-year baseline or a stated trend method. ${refs(P03.b6_weather_is_not_climate.required_caveats[0], ctx)}</p>
<ul>${P03.b3_station_trend_and_recent_years.required_caveats.map((c) => html`<li>${refs(c, ctx)}</li>`)}</ul></section>` });

  // ---- P04 Climate Future
  const fu = ctx.dash.P04.blocks.b2_projection_range.gate.unpublished_text;
  add({ route: '/climate/future', name: 'Climate: Future', section: 'Climate',
    body: html`${segmented('/climate/future')}<p>${C.statusBadge('not yet published')} ${C.chip('projection')}</p>${C.caveatStrip('A projection is not a forecast.')}${C.sourcesLink('/about/methodology', null)}
${C.stateCard('unpublished', 'Not yet published: projection ranges', html`<p>${fu.line_1}</p><p>${refs(fu.why, ctx)}</p><p><strong>A range needs:</strong></p><ul>${fu.what_a_range_needs.map((x) => html`<li>${x}</li>`)}</ul><p><strong>What you can do now:</strong> see the observed record on <a href="/climate/past">Climate: Past</a>.</p>`)}
<p>${refs(ctx.dash.P04.blocks.b3_not_a_forecast.text, ctx)}</p>` });

  // ---- P05 Atlas
  add({ route: '/atlas', name: 'Atlas', script: 'atlas', noscript: noReleaseNoscript(ctx), skipExtra: C.sourcesLink && html`<a class="skip-link" href="#table-link">Skip to the table link</a>`,
    body: html`${C.caveatStrip(LST_STRIP)}${C.sourcesLink('/atlas/layers/', relSrc(ctx), 'Sources and caveats for all layers')}<p class="t-footnote">Comparing two layers is available on the map only.</p>
<div id="atlas-root" data-island="atlas" data-state="loading">
<section aria-labelledby="sum-h"><h2 id="sum-h" class="visually-hidden">Summary of the active layer</h2><p id="atlas-summary" role="status">${SHARED.loading('layers')}</p></section>
<p class="cluster" id="table-link"><a href="/atlas/table" id="table-link-a">View as table</a><button type="button" id="atlas-download" hidden>Download with provenance</button></p>
<form id="tract-lookup" class="stack-s" novalidate><label for="geoid">Open a census tract by its 11-digit ID</label><p class="t-footnote" id="geoid-help">This site has no address or place search; do not type an address here. It looks up a tract only by its 11-digit ID, which starts with 12086 (Miami-Dade), 12011 (Broward) or 12099 (Palm Beach).</p><input id="geoid" name="geoid" inputmode="numeric" autocomplete="off" aria-describedby="geoid-help geoid-err" maxlength="11"><button type="submit">Open this tract</button><p id="geoid-err" role="alert"></p>
<p class="t-footnote">No ID? <a href="https://geocoding.geo.census.gov/geocoder/geographies/address?form" rel="noopener noreferrer">Find your tract ID from an address on the U.S. Census Bureau geocoder<span class="visually-hidden"> (opens another site)</span></a>. The Observatory does not see the address you type there. Or use the map, or the table filtered by county.</p></form>
<div id="offline-slot"></div>
<div id="layer-picker" class="stack-s"></div>
<div id="legend-slot"></div>
<div id="count-slot"></div>
<div id="map-slot"><div id="map-region" class="map-region" hidden></div><p class="t-footnote" id="map-note"></p></div>
<div id="map-compare-slot"></div>
</div>` });

  // ---- P06 Atlas table
  add({ route: '/atlas/table', name: 'Atlas table', section: 'Atlas', script: 'atlas-table', noscript: noReleaseNoscript(ctx),
    body: html`${C.caveatStrip(LST_STRIP)}${C.sourcesLink('/atlas/layers/', relSrc(ctx), 'Sources and caveats for all layers')}<p><a href="/atlas">Back to the map view</a></p>
<div id="table-root" data-island="atlas-table" data-state="loading">${loading('table')}</div>` });

  // ---- P07 tract shell
  add({ route: '/atlas/tract', file: '/atlas/tract/index.html', name: 'Tract details', section: 'Atlas', script: 'tract', noscript: noReleaseNoscript(ctx), tabFor: '/atlas',
    body: html`<p class="t-body-s">This is about the area, not about you or your household.</p>${C.caveatStrip(LST_STRIP)}${C.sourcesLink('/atlas/layers/', relSrc(ctx), 'Sources and caveats for all layers')}
<nav aria-label="Breadcrumb"><a href="/atlas">Atlas</a> &gt; <span id="crumb-tract">Tract</span></nav>
<div id="tract-root" data-island="tract" data-state="loading">${loading('tract details')}</div>` });

  // ---- P08 layers
  const layerRows = ctx.release ? Object.entries(ctx.release.sidecars) : [];
  add({ route: '/atlas/layers', name: 'About this layer', section: 'Atlas', tabFor: '/atlas',
    body: html`${srcLink(ctx)}${ctx.release ? html`<ul>${layerRows.map(([id, sc]) => html`<li><a href="/atlas/layers/${id}/">${sc.title}</a> ${C.chip(vkToChip(sc.variable_kind))}</li>`)}</ul>` : C.stateCard('unpublished', SHARED.noRelease, SHARED.noReleasePending)}` });
  for (const [id, sc] of layerRows) add({ route: `/atlas/layers/${id}`, name: sc.title, section: 'About this layer', tabFor: '/atlas', body: layerPage(ctx, id, sc) });

  // ---- P11-P13 Explore
  add({ route: '/explore', name: 'Explore', script: 'explore', noscript: noReleaseNoscript(ctx),
    body: html`<p>${C.methodWarning()}</p>${C.caveatStrip('Associations between area-level indicators. Not effects, not about any individual, and land surface temperature is not air temperature.')}${srcLink(ctx)}
<div id="explore-root" data-island="explore" data-state="loading">${loading('explore')}</div>` });
  add({ route: '/explore/groups', name: 'Exposure by group', section: 'Explore', tabFor: '/explore',
    body: html`${unpublished('exposure by group', 'A population-weighted comparison of surface-heat exposure by group has not passed review, so no result is shown.', html`${nextLink('/explore', 'Explore')} indicator by indicator, or read ${nextLink('/about/limitations', 'Limitations')}.`)}${C.sourcesLink('/about/methodology', null)}` });
  add({ route: '/explore/method', name: 'Method warnings', section: 'Explore', tabFor: '/explore', body: methodPage(ctx) });

  // ---- Adapt
  const items = ctx.adapt;
  add({ route: '/adapt', name: 'Adapt', body: html`<p>What this lab can and cannot show: it gathers published evidence on seven interventions and states how certain the evidence is. It does not rank them by benefit and gives no savings or temperature figures unless a cited study reports them.</p>${C.sourcesLink('/about/methodology', null)}
<ul class="grid-2" role="list">${items.map((it) => html`<li class="card"><h2 class="t-label"><a href="/adapt/${it.id}/">${it.title}</a></h2><p class="t-body-s">${refs(it.display_sentence, ctx)}</p><ul class="stack-s" role="list">${it.evidence.map((e) => html`<li><strong>${pub(e.outcome)}</strong><br>${certFor(e)} ${mmTag(e)}</li>`)}</ul></li>`)}</ul>
<p><a href="/adapt/compare">Compare interventions</a></p>` });
  for (const it of items) add({ route: `/adapt/${it.id}`, name: it.title, section: 'Adapt', body: adaptPage(ctx, it) });
  add({ route: '/adapt/compare', name: 'Compare', section: 'Adapt', script: 'compare',
    body: html`${C.sourcesLink('/about/methodology', null)}<p>Choose two or three interventions. No totals, scores or winner are shown.</p>
<form id="compare-form" class="stack-s"><fieldset><legend>Interventions to compare (two or three)</legend>${items.map((it) => html`<label><input type="checkbox" name="ids" value="${it.id}"> ${it.title}</label><br>`)}</fieldset></form>
<div id="compare-out" role="region" aria-live="polite" aria-label="Comparison table"></div>
<noscript>${compareTable(ctx, items)}</noscript>` });
  ctx.compareData = Object.fromEntries(items.map((it) => [it.id, compareEntry(ctx, it)]));

  // ---- Content pages (md)
  const fileFor = (route) => ctx.contentFiles.find((f) => f.meta.route === route);
  const contentRoutes = ['/about', '/about/data-sources', '/about/methodology', '/about/glossary', '/about/how-it-works', '/about/limitations', '/about/governance', '/about/changelog', '/about/resources', '/about/accessibility', '/about/privacy'];
  for (const route of contentRoutes) {
    const f = fileFor(route);
    if (!f) { add({ route, name: route.split('/').pop(), section: 'About', tabFor: '/about', body: unpublished('this page', 'The content for this page is not available yet.', nextLink('/about', 'About')) }); continue; }
    const draft = /draft|stub/i.test(f.meta.status || '');
    const dsBody = route === '/about/data-sources' ? html`${island('data-sources', 'layers in this release', loading('layers in this release'))}` : '';
    add({ route, name: f.meta.title || route, h1: f.title ?? f.meta.title, section: 'About', tabFor: '/about', script: route === '/about/data-sources' ? 'data-sources' : 'common',
      body: html`${C.sourcesLink('/about/data-sources', relSrc(ctx))}${draft ? html`<p class="notice" role="status">Draft: a person publishes this page after review.</p>` : ''}${f.html}${dsBody}`, noscript: route === '/about/data-sources' ? noReleaseNoscript(ctx) : undefined });
  }
  // ---- P26 Help
  add({ route: '/help', name: 'Help and install', section: undefined, script: 'help',
    body: html`${C.sourcesLink('/about/methodology', null)}<h2>Using this site in three questions</h2><ol><li>What is the question? Start on <a href="/">Home</a> or the <a href="/atlas">Atlas</a>.</li><li>What is the number? Every number lists its metric, data type, place, time and uncertainty.</li><li>Where did it come from? Follow "Sources and caveats".</li></ol>
<h2>Install on your device</h2><ul><li><strong>iPhone or iPad (Safari):</strong> Share, then "Add to Home Screen".</li><li><strong>Android (Chrome):</strong> menu, then "Install app" or "Add to Home screen".</li><li><strong>Desktop (Chrome or Edge):</strong> the install icon in the address bar.</li></ul>
<p><button type="button" id="install-btn" hidden>Install this app</button></p>
<h2>What works offline</h2><p>Pages you opened before and the last saved data release work offline, with their date. Heat alerts, current conditions and signed-in areas do not.</p>
<h2>Keyboard and screen reader</h2><p>Every map has an equivalent table. Use the "View as table" link before the map. Tab moves between controls; arrow keys pan a focused map and plus and minus zoom.</p>
<h2>Report a problem</h2><p id="from-line" hidden></p><p>Report a problem opens the project's public issue tracker and needs a free GitHub account: <a id="report-link" href="https://github.com/powermath801722/climate-resilience-observatory/issues" rel="noopener noreferrer">GitHub issues<span class="visually-hidden"> (opens another site)</span></a>. Tell us what happened; do not include personal details.</p>` });

  // ---- P27, P28 Evidence
  add({ route: '/evidence', name: 'Evidence library', script: 'evidence', body: evidenceIndex(ctx) });
  for (const r of ctx.bib) add({ route: `/evidence/${r.id}`, name: r.title, section: 'Evidence', tabFor: '/evidence', body: evidenceRecord(ctx, r) });

  // ---- P29 Account
  const acct = (route, name, form) => add({ route, name, section: 'Account', script: 'account', tabFor: '/none', body: html`<p>Signing in is optional. Reading never requires it.</p>${C.caveatStrip('Authenticated pages are not saved for offline use. Sign in again when online.')}<div data-island="account" data-view="${route.slice(1).replace(/\//g, '-')}"><p id="acct-config" role="status"></p>${form}<p id="acct-msg" role="status"></p></div>` });
  const emailF = html`<div class="stack-s"><label for="email">Email address</label><input id="email" type="email" autocomplete="email" required></div>`;
  const passF = (ac) => html`<div class="stack-s"><label for="password">Password</label><input id="password" type="password" autocomplete="${ac}" required minlength="8"><p class="t-footnote">Paste and password managers are allowed.</p></div>`;
  acct('/sign-in', 'Sign in', html`<form id="f-signin" class="stack" method="post" action="#">${emailF}${passF('current-password')}<button type="submit" disabled>Sign in</button><ul class="cluster" role="list"><li><a href="/reset-password">Reset password</a></li><li><a href="/sign-up">Create an account</a></li></ul></form>`);
  acct('/sign-up', 'Create an account', html`<form id="f-signup" class="stack" method="post" action="#"><p class="t-body-s">Why sign in: to use the research tools when they open. Public sign-up may be switched off by the project owner.</p>${emailF}${passF('new-password')}<button type="submit" disabled>Create account</button><p><a href="/sign-in">Sign in instead</a></p></form>`);
  acct('/reset-password', 'Reset password', html`<form id="f-reset" class="stack" method="post" action="#">${emailF}<button type="submit" disabled>Email me a reset link</button></form>`);
  acct('/account', 'Your account', html`<div id="acct-box"><p>Not signed in. <a href="/sign-in">Sign in</a>.</p></div><p><button type="button" id="signout" hidden>Sign out</button></p>`);
  for (const [r, n, t] of [['/auth/confirm', 'Confirming your email', 'confirm'], ['/auth/reset', 'Set a new password', 'reset'], ['/auth/callback', 'Signing you in', 'callback']]) {
    add({ route: r, name: n, section: 'Account', script: 'account', tabFor: '/about', body: html`<div data-island="account" data-view="auth-${t}"><p id="acct-config" role="status"></p>${t === 'reset' ? html`<form id="f-newpass" class="stack" method="post" action="#"><div class="stack-s"><label for="password">New password</label><input id="password" type="password" autocomplete="new-password" minlength="8" required></div><button type="submit" disabled>Save new password</button></form>` : ''}<p id="acct-msg" role="status">Working.</p><p><a href="/">Back to the home page</a></p></div>` });
  }

  // ---- P30, P31 errors and offline
  const errPage = (route, file, name, msg) => add({ route, file, name, section: 'Error', body: html`<p>${msg}</p><p><a href="/">Go to the home page</a> or <a href="/atlas">the Atlas</a>.</p><p>${C.helpReport()}</p>` });
  errPage('/404', '/404.html', 'Page not found', 'We could not find that page. The address may be mistyped or the page may have moved.');
  errPage('/403', '/403/index.html', 'No access', 'You do not have access to this page.');
  errPage('/500', '/500/index.html', 'Something went wrong', 'Something went wrong on our side. Try again in a moment; pages you opened before still work from the saved copy.');
  add({ route: '/offline', name: 'You are offline', script: 'offline-page', body: html`<p>Pages and data you opened before are saved on this device, with their dates. This page does not change when you reconnect: use the links below.</p>
<h2>Saved on this device</h2><ul id="saved"><li>Checking saved pages.</li></ul>
<h2>What does not work offline</h2><ul><li>Heat alerts and current conditions. ${LINE.C2('(never checked)').replace('Last checked (never checked); may be out of date.', '')}</li><li>${'Signed-in areas. Sign in again when online.'}</li></ul>
<ul class="cluster" role="list"><li><a href="/atlas">Atlas</a></li><li><a href="/about">About</a></li><li>${C.helpReport()}</li></ul>` });
  return pages;
}

function vkToChip(vk) { return ({ observation: 'station-observation', satellite_retrieval: 'satellite-retrieval', reanalysis_model_estimate: 'reanalysis', projection: 'projection', survey_estimate: 'survey-estimate', model_based_estimate: 'model-estimate' })[vk] ?? 'model-estimate'; }

function layerPage(ctx, id, sc) {
  const sec = (h, b) => html`<section><h2>${h}</h2>${b}</section>`;
  const lst = sc.quantity_kind === 'land_surface_temperature';
  return html`${lst ? C.caveatStrip(LST_STRIP) : ''}<p>${C.chip(vkToChip(sc.variable_kind))} ${(sc.status_flags || []).filter((f) => C.STATUSES.includes(f)).map((f) => html`${C.statusBadge(f)} `)}</p>
${sec('In one paragraph', html`<p>${sc.description}</p>`)}
${sec('The five labels', C.fiveLabel({ metric: sc.variable, dataType: vkToChip(sc.variable_kind), place: `${sc.spatial_unit}; ${sc.spatial_support}; vintage ${sc.geography_vintage}`, time: `${sc.temporal_coverage} (${sc.time_zone})`, uncertainty: sc.uncertainty_text }))}
${sec('What it can and cannot tell you', html`<ul>${(sc.known_limits || []).map((l) => html`<li>${l}</li>`)}</ul>`)}
${sec('How it was made', html`<ol>${(sc.processing_steps || []).map((s) => html`<li>${typeof s === 'string' ? s : JSON.stringify(s)}</li>`)}</ol><p>Missing data: ${typeof sc.missing_data === 'string' ? sc.missing_data : JSON.stringify(sc.missing_data)}</p>`)}
${sec('Sources', html`<p>Source version: ${sc.source_version}. Licence: ${sc.licence}. Attribution: ${sc.attribution}. Retrieved: ${sc.retrieved_at}.</p>`)}
${sec('Reproduce it', html`<p>Release ${ctx.release.version}; pipeline commit ${sc.pipeline_commit}; manifest checksum ${ctx.release.manifest_sha256}; layer checksum ${sc.checksum_sha256}.</p>`)}`;
}

function methodPage(ctx) {
  const items = [
    ['Association, not effect', 'A pattern across areas is an association. This site does not describe cross-sectional results as effects or impacts. Page response: the words "association" and the method warning chip appear with every chart.'],
    ['Area, not individual', 'A value for a tract describes the area, not any person who lives there (the ecological fallacy, <greenland1989-ecological>). Page response: every tract view says it is about the area.'],
    ['Land surface temperature is not air temperature', 'LST is the temperature of surfaces seen from space under clear skies in the late morning. Summer LST is not significantly related to air temperature in Miami-Dade (see Limitations). Page response: LST is always named and carries the caveat strip.'],
    ['Modifiable areal unit problem (MAUP)', 'Results can change with the size and shape of the areas used. Page response: a note appears where tract and block-group results differ.'],
    ['Margins of error and reliability', 'Survey estimates carry margins of error. Reliability thresholds on this site are labelled "Observatory convention" and are not Census Bureau rules. Page response: margins sit beside values; unreliable estimates are shown with dots, not hidden.'],
    ['Composite indices', 'Composite indices are not probabilities of harm, and rankings depend on the weights chosen <conlon2020-hvi-pca-critique> <rufat2019-social-vulnerability-validity>. Page response: no single risk score; hazard, exposure and vulnerability stay separate.'],
    ['Multiple comparisons', 'Looking at many pairs of indicators will turn up chance patterns. Page response: no pair is presented as a finding without its interval and method.'],
    ['Clear-sky selection', 'Satellite surface temperatures exist only for cloud-free scenes, which are not a random sample of days. Page response: the number of clear-sky dates is shown.'],
  ];
  const link = (t) => html`${t.split(/(<[a-z0-9._-]+>)/).map((p) => { const m = /^<([a-z0-9._-]+)>$/.exec(p); if (!m) return p; if (!ctx.ids.has(m[1])) throw new BuildError('unknown source id ' + m[1]); return raw(`<a href="/evidence/${esc(m[1])}/">${esc(m[1])}</a>`); })}`;
  return html`${C.sourcesLink('/about/methodology', null)}<p>The full list behind every method chip.</p>${items.map(([h, t]) => html`<section><h2>${h}</h2><p>${link(t)}</p></section>`)}`;
}

/** Strip internal audit-row references from public text ("row 8a", "audit row 5d"). */
const pub = (t) => String(t ?? '').replace(/\s*\((?:audit )?rows? [0-9]+[a-z]?[^)]*\)/gi, '').replace(/,?\s*(?:audit )?rows? [0-9]+[a-z]?\b/gi, '');
const gradeOf = (s) => { const t = String(s).toLowerCase(); return t.startsWith('very low') ? 'Very low' : t.startsWith('moderate') ? 'Moderate' : t.startsWith('high') ? 'High' : t.startsWith('low') ? 'Low' : 'Not graded'; };
/** Text with [source-id] tokens turned into evidence links; an unknown id fails the build. */
function refs(text, ctx) {
  if (text == null) return '';
  let t = String(text)
    .replace(/\[([a-z0-9][a-z0-9._-]*(?:\s*[;,]\s*[a-z0-9][a-z0-9._-]*)+)\]/g, (m, l) => (l.split(/\s*[;,]\s*/).every((x) => ctx.ids.has(x)) ? l.split(/\s*[;,]\s*/).map((x) => `[${x}]`).join(' ') : m))
    .replace(/(?<![\[\w-])([a-z]+\d{4}[a-z0-9]*(?:-[a-z0-9]+)+)(?![\w\]-])/g, (m, id) => (ctx.ids.has(id) ? `[${id}]` : m)) // a bare source id becomes a citation
    .replace(/\.\.(?!\.)/g, '.');
  const link = (id) => raw(`<a href="/evidence/${esc(id)}/"${ctx.labels?.get(id) && ctx.labels.get(id) !== id ? ` title="${esc(id)}"` : ''}>${esc(ctx.labels?.get(id) ?? id)}</a>`);
  return html`${t.split(/(\[[a-z0-9][a-z0-9._-]*\])/).map((p) => { const m = /^\[([a-z0-9][a-z0-9._-]*)\]$/.exec(p); if (!m) return p; if (!ctx.ids.has(m[1])) throw new BuildError(`unknown [source-id] ${m[1]}`); return link(m[1]); })}`;
}
/** The three states that are not grades (claim-provenance 1d): shown as the state itself, with its own glyph, no bar and no framework label. */
const stateOf = (e) => (gradeOf(e.certainty) === 'Not graded' ? String(e.certainty).trim() : null);
const GLYPH = (t) => (/^process/i.test(t) ? '\u25C7' : '\u25CB'); // diamond for process evidence, circle for no outcome evaluation
/** Grade (or state) line for one evidence row, always with its contested flag. */
function certFor(e) {
  if (!e) return C.certainty('Not graded');
  const flag = e.contested ? html` ${C.flagBadge(e.contested_state || 'Contested')}` : '';
  const st = stateOf(e);
  if (st) return html`<span class="status-badge"><span aria-hidden="true">${GLYPH(st)} </span>${pub(st)}</span>${flag}`;
  const g = gradeOf(e.certainty);
  const same = String(e.certainty).trim().toLowerCase() === g.toLowerCase();
  return html`${C.certainty(g, undefined, e.grade_framework)}${e.certainty_state ? html` <span class="t-footnote">${e.certainty_state}</span>` : ''}${flag}${same ? '' : html`<br><span class="t-footnote">Detail: ${pub(e.certainty)}</span>`}`;
}
/** "Sources used for this grade: n" only when the card marks the count as verified (auditor ruling Q1); otherwise no count is shown. */
function countLine(e, ctx) {
  if (e.n_studies_verified !== true || e.n_studies == null) return '';
  const label = `${e.n_studies_label || (stateOf(e) ? 'Sources (process evidence)' : 'Sources used for this grade')}: ${e.n_studies}`;
  return html`<p><strong>${label}</strong>${e.n_studies_note ? html`. ${refs(e.n_studies_note, ctx)}` : ''}</p>`;
}
const mmTag = (e) => {
  const s = e.measured_or_modelled; const place = e.place_climate;
  if (e.measured_or_modelled_token === 'Mixed') return html`<span class="t-footnote">Measured and modelled (mixed): ${s}</span>`;
  const k = /^modelled/i.test(s) ? 'Modelled' : /^measured/i.test(s) ? 'Measured' : null;
  return k ? C.measuredTag(k, place) : html`<span class="t-footnote">${s}</span>`;
};
const dot = (t) => String(t ?? '').replace(/[.\s]+$/, ''); // no doubled full stops where a field's own full stop meets ours
const costsFor = (ctx, id) => ctx.costs.interventions?.[id]?.costs ?? [];

function srcList(ids, ctx) {
  return html`${(ids || []).map((s) => { if (!ctx.ids.has(s)) throw new BuildError(`unknown source id ${s}`); return html`<a href="/evidence/${s}/" title="${s}">${ctx.labels?.get(s) ?? s}</a> `; })}`;
}
function guidanceLinks(ctx, it) {
  if (!it.official_guidance_link) return '';
  const urls = [it.official_guidance_link, it.official_guidance_link_during].filter(Boolean);
  const ids = it.official_guidance_source_ids || [];
  for (const u of urls) if (!/^https:\/\/www\.weather\.gov\//.test(u)) throw new BuildError(`${it.id}: official guidance link is not a weather.gov https URL`);
  return html`<section><h2>Official heat guidance</h2><ul>${urls.map((u, i) => { const id = ids[i]; if (id && !ctx.ids.has(id)) throw new BuildError(`unknown source id ${id}`); const r = id ? ctx.bib.find((b) => b.id === id) : null; return html`<li><a href="${safeUrl(u)}" rel="noopener noreferrer">Official guidance: ${r ? r.title : u} (opens another site)</a> ${id ? html`<span class="t-footnote">[<a href="/evidence/${id}/">${id}</a>]</span>` : ''}</li>`; })}</ul>${it.official_guidance_link_note ? html`<p class="t-footnote">${refs(it.official_guidance_link_note, ctx)}</p>` : ''}</section>`;
}
function adaptPage(ctx, it) {
  const costs = costsFor(ctx, it.id);
  const own = ctx.costs.interventions?.[it.id];
  const R = (t) => refs(pub(t), ctx); // audit row references never reach the public page
  return html`${C.caveatStrip('This page summarises published studies. It is not advice. An association is not an intervention effect.')}${C.sourcesLink('/about/methodology', null)}
<p>${R(it.summary_plain)}</p><p class="t-body-s"><strong>${R(it.display_sentence)}</strong></p>
<section><h2>Mechanism</h2><p>${R(it.mechanism)}</p></section>
<section><h2>Evidence</h2>${it.evidence.map((e) => html`<article class="card-state"><h3>${pub(e.outcome)}</h3><p>${certFor(e)} ${/^none/i.test(e.measured_or_modelled) ? '' : mmTag(e)}</p>${e.card_text ? html`<p>${R(e.card_text)}</p>` : ''}<p>${R(e.display_sentence)}</p>${countLine(e, ctx)}${e.grade_note && !/erratum/i.test(e.grade_note) && !/\baudit row\b|\brow [0-9]+[a-z]?\b/i.test(e.grade_note) ? html`<p><strong>Grade note:</strong> ${R(e.grade_note)}</p>` : ''}<p><strong>Metric:</strong> ${e.metric}</p>${/^not applicable/i.test(e.place_climate) ? '' : html`<p><strong>Place and climate:</strong> ${e.place_climate}</p>`}${e.effect ? html`<p><strong>Reported effect range:</strong> ${R(e.effect)}</p>` : html`<p>No effect range reported in studies in this library.</p>`}${e.contested ? html`<p>${C.flagBadge('Contested')} ${R(e.contested_reason)}</p>` : ''}${e.sources_context_not_used_for_grade?.length ? html`<p><strong>Context, not used for this grade:</strong> ${srcList(e.sources_context_not_used_for_grade, ctx)}</p>` : ''}${e.sources_modelled_not_used_for_grade?.length ? html`<p><strong>Modelled sources not used for the grade:</strong> ${srcList(e.sources_modelled_not_used_for_grade, ctx)}</p>` : ''}${e.sources?.length ? html`<p>Sources: ${srcList(e.sources, ctx)}</p>` : ''}</article>`)}</section>
<section><h2>Costs</h2>${costs.length ? costs.map((c) => html`<p>${c.value} ${R(c.unit)} (${R(c.price_year)}). Included: ${R(dot(c.what_is_included))}. Place: ${R(dot(c.place))}. Source: ${srcList([].concat(c.source), ctx)}. Limits: ${R(c.limits)}</p>`) : html`<p>No sourced cost. ${R(own?.reason ?? '')}</p>`}<p class="t-footnote">${ctx.costs._meta.required_label}</p></section>
<section><h2>Trade-offs</h2><ul>${it.tradeoffs.map((t) => typeof t === 'string' ? html`<li>${R(t)}</li>` : html`<li><strong>${t.topic}:</strong> ${R(t.text)} ${srcList(t.sources, ctx)}</li>`)}</ul></section>
<section><h2>Uncertainty</h2><p>${R(it.uncertainty)}</p></section>
<section><h2>What this does not say</h2><ul>${it.does_not_say.map((x) => html`<li>${R(x)}</li>`)}</ul></section>
${it.what_was_evaluated_not_advice ? html`<section><h2>What was evaluated (not advice)</h2><p>${R(it.what_was_evaluated_not_advice)}</p></section>` : ''}
${guidanceLinks(ctx, it)}
<p class="t-footnote">Last reviewed ${it.last_reviewed}.</p>`;
}
/** Plain data the compare view needs (shared with src/client/compare.js through adapt-compare.json). */
function compareEntry(ctx, it) {
  const labels = {};
  for (const m of `${it.mechanism} ${it.uncertainty}`.matchAll(/\[([a-z0-9][a-z0-9._-]*)\]/g)) { if (!ctx.ids.has(m[1])) throw new BuildError(`unknown [source-id] ${m[1]}`); labels[m[1]] = ctx.labels?.get(m[1]) ?? m[1]; }
  return { title: it.title, mechanism: it.mechanism, uncertainty: it.uncertainty, labels, costs: costsFor(ctx, it.id).length,
    framework: it.evidence[0]?.grade_framework ?? 'GRADE-style, project rule',
    evidence: it.evidence.map((e) => ({ outcome: pub(e.outcome), token: pub(String(e.certainty).trim()), graded: gradeOf(e.certainty) !== 'Not graded', contested: !!e.contested, mm: pub(e.measured_or_modelled), place: e.place_climate, sentence: pub(e.display_sentence), cardText: e.card_text ? pub(e.card_text) : null })) };
}
function compareTable(ctx, items) {
  const data = Object.fromEntries(items.map((i) => [i.id, compareEntry(ctx, i)]));
  return html`<p>All interventions (select two or three with JavaScript).</p>${C.dataTable({ id: 'cmp-nojs', caption: 'Interventions side by side', rowHeader: 'row', columns: [{ key: 'row', label: 'Row' }, ...items.map((i) => ({ key: i.id, label: i.title }))],
    rows: COMPARE_ROWS.map(([name, f]) => ({ row: name, ...Object.fromEntries(items.map((i) => [i.id, f(data[i.id])])) })) })}`;
}
function evidenceIndex(ctx) {
  const n = ctx.bib.length;
  const classes = [...new Set(ctx.bib.map((r) => r['x-evidence-class']))].sort();
  const classLabel = (c) => String(c).replace(/-/g, ' ').replace(/^./, (x) => x.toUpperCase());
  return html`${C.sourcesLink('/about/methodology', null)}${C.caveatStrip('Citation metadata verified (finding not checked). A record can have a verified citation and an unchecked finding.')}
<form id="evidence-filter" class="stack-s" role="search"><label for="q">Search ${n} sources. ${SHARED.libraryMeta}.</label><input id="q" type="search" autocomplete="off"><fieldset><legend>Type of source</legend>${classes.map((d) => html`<label><input type="checkbox" name="class" value="${d}"> ${classLabel(d)}</label> `)}</fieldset>
<label for="sortby">Sort by</label><select id="sortby"><option value="relevance">Relevance (title order)</option><option value="year-desc">Year, newest first</option><option value="year-asc">Year, oldest first</option></select></form>
<p class="t-footnote">Records are not yet graded for certainty of evidence; no grade is shown on this list.</p><p id="result-count" role="status">Showing ${n} of ${n} sources.</p><p id="applied-filters"></p>
<ul id="evidence-list" data-count="${n}" data-index="${ctx.evidenceIndexPath}">${ctx.bib.map((r) => html`<li data-class="${r['x-evidence-class']}" data-year="${yearOf(r) ?? ''}" data-text="${(r.title + ' ' + r.id + ' ' + authors(r)).toLowerCase()}"><a href="/evidence/${r.id}/">${r.title}</a><br><span class="t-body-s">${authors(r) || 'Author not listed'} (${yearOf(r) ?? 'n.d.'}). ${r['x-study-design']}. ${r['x-geography']}. ${doiUrl(r.DOI) ? html`<a href="${doiUrl(r.DOI)}" rel="noopener noreferrer" aria-label="DOI for ${r.title} (opens another site)">DOI</a>` : ''}</span></li>`)}</ul>
<p id="empty" hidden>No studies match these filters. <button type="button" id="clear-filters">Clear filters</button></p>`;
}
const yearOf = (r) => r.issued?.['date-parts']?.[0]?.[0];
const authors = (r) => (r.author || []).map((a) => [a.family, a.given].filter(Boolean).join(', ')).join('; ') || (r.institution ?? '');
function evidenceRecord(ctx, r) {
  const unver = r['x-verified'] === 'unverified';
  const url = /^https?:\/\//i.test(r.URL || '') ? r.URL : null;
  const global = /global|multi-country|world|international/i.test(r['x-geography']);
  return html`${C.sourcesLink('/about/methodology', null)}${C.caveatStrip(unver ? 'Citation metadata not yet verified. This record is not the sole basis of any on-screen claim.' : SHARED.libraryMeta)}
<dl class="five-label"><dt>Authors</dt><dd>${authors(r) || 'not listed'}</dd><dt>Year</dt><dd>${yearOf(r) ?? 'n.d.'}</dd><dt>Published in</dt><dd>${r['container-title'] ?? r.institution ?? 'not listed'}</dd><dt>Type</dt><dd>${r.type}; evidence class: ${r['x-evidence-class']}</dd><dt>Source id</dt><dd><code>${r.id}</code></dd></dl>
<p>${unver ? C.flagBadge('citation metadata not yet verified') : html`<span class="status-badge">${SHARED.libraryMeta}</span>`} ${global ? C.flagBadge('Not a Miami-Dade figure') : ''} ${C.certainty('Not graded')}</p>
<section><h2>What it found</h2><p>${r['x-findings']}</p><p><strong>Design:</strong> ${r['x-study-design']}</p><p><strong>Place:</strong> ${r['x-geography']}</p></section>
<section><h2>Limitations</h2><p>${r['x-limitations']}</p></section>
<section><h2>Links</h2><p>${doiUrl(r.DOI) ? html`<a href="${doiUrl(r.DOI)}" rel="noopener noreferrer">DOI ${r.DOI}<span class="visually-hidden"> (opens another site)</span></a>` : ''} ${url && !doiUrl(r.DOI) ? extLink(url, 'Publisher page') : ''}</p>${C.citeDownload({ citation: `${authors(r) || 'Unknown'} (${yearOf(r) ?? 'n.d.'}). ${r.title}. ${r['container-title'] ?? ''}. ${r.DOI ? 'https://doi.org/' + r.DOI : ''} [${r.id}; retrieved ${r['x-retrieved']}]`, downloadable: false })}</section>
<p><a href="/evidence">Back to the evidence library</a></p>`;
}
