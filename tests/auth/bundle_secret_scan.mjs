// K8: scan built or source files for secret-looking strings. Usage: node tests/auth/bundle_secret_scan.mjs <dir> [<dir>...]
// Exit 1 on any match. CI must run it on the build output (dist/) from the first build, because Vite inlines every
// VITE_* variable. Patterns are assembled from parts so this file does not match itself.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const PATTERNS = [['sb_' + 'secret_', 'Supabase secret key'], ['sk-' + 'ant-', 'Anthropic API key'],
  ['github_' + 'pat_', 'GitHub fine-grained token'], ['ghp_' + '', 'GitHub classic token']];

export function scanText(text) { return PATTERNS.filter(([p]) => text.includes(p)).map(([, label]) => label); }

export function scanDir(dir, hits = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = join(dir, name); const st = statSync(p);
    if (st.isDirectory()) scanDir(p, hits);
    else if (st.size < 5_000_000) for (const label of scanText(readFileSync(p, 'utf8'))) hits.push(`${p}: ${label}`);
  }
  return hits;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const dirs = process.argv.slice(2);
  if (dirs.length === 0) { console.error('usage: bundle_secret_scan.mjs <dir>...'); process.exit(2); }
  const hits = dirs.flatMap((d) => scanDir(d));
  hits.forEach((h) => console.error(`SECRET-LIKE: ${h}`));
  console.log(hits.length ? `${hits.length} match(es)` : 'no secret-looking strings found');
  process.exit(hits.length ? 1 : 0);
}
