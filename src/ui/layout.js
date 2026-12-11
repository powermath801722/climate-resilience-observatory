/* Page chrome used by every page: head, skip links, live regions (present at load), top bar with Help in a fixed place,
   section tabs, main with one h1, footer with the 13 links, noscript line. Pure; returns a full HTML string. */
import { html, raw, esc, safeUrl } from './html.js';

export const SITE = 'Climate Resilience Observatory';
export const REPO_URL = 'https://github.com/powermath801722/climate-resilience-observatory';
export const TABS = [['/', 'Home'], ['/climate', 'Climate'], ['/atlas', 'Atlas'], ['/explore', 'Explore'], ['/adapt', 'Adapt'], ['/evidence', 'Evidence'], ['/about', 'About']];
export const FOOTER_LINKS = [
  ['/about', 'About'], ['/about/data-sources', 'Data sources'], ['/about/methodology', 'Methodology'], ['/about/glossary', 'Glossary'],
  ['/about/how-it-works', 'How it works'], ['/about/limitations', 'Limitations'], ['/about/governance', 'Research governance'],
  ['/about/changelog', 'Changelog'], ['/about/resources', 'Resources'], ['/about/accessibility', 'Accessibility'],
  ['/about/privacy', 'Privacy'], ['/help', 'Help and install'], [REPO_URL, 'GitHub repository'],
];

export const pageTitle = (name, section) => (section && section !== name ? `${name} - ${section} - ${SITE}` : `${name} - ${SITE}`);

/**
 * @param {{route:string, name:string, section?:string, h1?:string, body:import('./html.js').SafeHtml, cssHrefs:string[], scriptSrc:string,
 *   noscript?:string, desc?:string, tabFor?:string, skipExtra?:import('./html.js').SafeHtml, themeColors?:{light:string,dark:string}}} p
 */
export function layout(p) {
  const tab = p.tabFor ?? '/' + (p.route.split('/')[1] || '');
  const tabs = TABS.map(([href, label]) => {
    const cur = (href === '/' ? p.route === '/' : tab === href);
    return html`<li><a href="${href}"${cur ? raw(' aria-current="page"') : ''}>${label}</a></li>`;
  });
  const foot = FOOTER_LINKS.map(([href, label]) => html`<li><a href="${safeUrl(href)}"${/^https/.test(href) ? raw(' rel="noopener noreferrer"') : ''}>${label}${/^https/.test(href) ? html`<span class="visually-hidden"> (opens another site)</span>` : ''}</a></li>`);
  const t = pageTitle(p.name, p.section);
  return '<!doctype html>\n' + html`<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}</title><meta name="description" content="${p.desc ?? 'Research platform on unequal heat exposure in Miami-Dade, Broward and Palm Beach counties. Not a warning system.'}">
${p.themeColors ? html`<meta name="theme-color" content="${p.themeColors.light}" media="(prefers-color-scheme: light)"><meta name="theme-color" content="${p.themeColors.dark}" media="(prefers-color-scheme: dark)">` : ''}<link rel="manifest" href="/manifest.webmanifest">
${p.cssHrefs.map((h) => html`<link rel="stylesheet" href="${h}">`)}
<script type="module" src="${p.scriptSrc}"></script></head>
<body data-route="${p.route}">
<a class="skip-link" href="#main">Skip to main content</a>
${p.skipExtra ?? ''}
<div id="live-polite" class="visually-hidden" role="status" aria-live="polite"></div>
<div id="live-assertive" class="visually-hidden" role="alert" aria-live="assertive"></div>
<header class="page"><div class="cluster"><a href="/" class="t-label">${SITE}</a><a href="/help" id="help-link">Help and report a problem</a></div>
<nav aria-label="Main"><ul class="cluster" role="list">${tabs}</ul></nav></header>
<main id="main" class="page stack" tabindex="-1">
<h1 id="page-title" tabindex="-1">${p.h1 ?? p.name}</h1>
${p.body}
${p.noscript ? html`<noscript><p class="notice">${p.noscript}</p></noscript>` : ''}
</main>
<footer class="page"><nav aria-label="Footer"><ul class="cluster" role="list">${foot}</ul></nav>
<p class="t-footnote" id="release-line">Data release: <span data-release-version>no data release yet</span>. Research platform, not a warning system and not advice.</p></footer>
</body></html>`.value;
}

/** Every route announces: in-page view changes (sheet, layer switch) follow page-specs 1.4. */
export function skipLinks(items) { return html`${items.map(([href, label]) => html`<a class="skip-link" href="${href}">${label}</a>`)}`; }
export { esc };
