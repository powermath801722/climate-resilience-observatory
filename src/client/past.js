/* P03 chart island. The release layout has no station series yet, so this shows the honest state. The line chart helper (charts/plot.js) is ready. */
import './common.js';
import { $, getRelease, releaseProblem, mount } from './lib.js';
import { stateCard } from '../ui/components.js';
import { html } from '../ui/html.js';
const rel = await getRelease(); const p = releaseProblem(rel);
mount($('[data-island="past"]'), p ?? stateCard('status', 'No station series in this release', html`<p>The station trend chart is not available yet. Weather-station data have not been added to the release, so no chart or number is shown.</p><p>See <a href="/about/data-sources">Data sources</a> for what is included.</p>`));
