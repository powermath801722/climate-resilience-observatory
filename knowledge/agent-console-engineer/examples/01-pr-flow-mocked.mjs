// Runnable with Node 22: `node 01-pr-flow-mocked.mjs`
// MOCKED: every GitHub call goes to an in-memory fake `fetch`. No network. SHAs and ids are SYNTHETIC.
// Shows the ADR-0001 sequence (docs/03-github-git-data-api.md) plus the server-side path allow-list (security-architecture.md §5),
// and asserts the calls made. Passing here proves the orchestration logic only, not GitHub's behaviour.
import assert from 'node:assert/strict';

// ---------- allow-list (initial proposal in security-architecture.md §5; human to confirm at step 12B) ----------
const ALLOW = [/^docs\/research\/.+\.md$/, /^docs\/research\/_sources\/[^/]+\.json$/, /^docs\/research\/_claims\/[^/]+\.csv$/,
               /^src\/content\/.+$/, /^src\/agents\/prompts\/.+$/, /^data\/regions\/[^/]+\.yaml$/, /^tests\/e2e\/.+$/];
const DENY = [/^\.github\//, /^netlify\.toml$/, /^netlify\//, /^supabase\//, /^pipeline\//, /^package\.json$/,
              /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/, /^public\/sw\.js$/, /(^|\/)[^/]*\.env[^/]*$/, /(^|\/)\.npmrc$/];
const MAX_FILES = 20, MAX_BYTES = 200 * 1024;

export function checkAllowList(files) {
  const errors = [];
  if (files.length === 0) errors.push('no files');
  if (files.length > MAX_FILES) errors.push(`too many files: ${files.length} > ${MAX_FILES}`);
  for (const f of files) {
    const p = f.path;
    if (typeof p !== 'string' || p.length === 0) { errors.push('empty path'); continue; }
    if (p.startsWith('/') || /^[A-Za-z]:/.test(p) || p.includes('\\')) errors.push(`${p}: absolute or backslash path`);
    if (p.split('/').some(seg => seg === '..' || seg === '.' || seg === '')) errors.push(`${p}: dot or empty segment`);
    if (DENY.some(rx => rx.test(p))) errors.push(`${p}: on deny-list`);                 // deny wins
    else if (!ALLOW.some(rx => rx.test(p))) errors.push(`${p}: not on allow-list`);
    if (!['add', 'modify', 'delete'].includes(f.operation)) errors.push(`${p}: bad operation`);
    if (f.operation !== 'delete') {
      const bytes = Buffer.byteLength(f.content ?? '', 'utf8');
      if (bytes > MAX_BYTES) errors.push(`${p}: ${bytes} bytes > ${MAX_BYTES}`);
      if ((f.content ?? '').includes('\u0000')) errors.push(`${p}: binary content`);
    }
  }
  return { ok: errors.length === 0, errors };
}

// ---------- PR creator (the logic _lib/github.ts would hold) ----------
export async function createAgentPr(proposal, { fetch, token, owner, repo }) {
  const check = checkAllowList(proposal.files);                     // re-validated at approval time (T5)
  if (!check.ok) return { status: 'failed', reason: 'allowlist', errors: check.errors };
  const base = `https://api.github.com/repos/${owner}/${repo}`;
  const headers = { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`,
                    'X-GitHub-Api-Version': '2026-03-10', 'Content-Type': 'application/json' };
  const call = async (method, path, body, okStatus) => {
    const res = await fetch(base + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const json = await res.json();
    if (res.status !== okStatus) { const e = new Error(`${method} ${path} -> ${res.status} ${json.message ?? ''}`); e.status = res.status; throw e; }
    return json;
  };
  try {
    const baseCommit = await call('GET', `/git/commits/${proposal.base_commit_sha}`, null, 200);   // T11: stored base
    const entries = [];
    for (const f of proposal.files) {
      if (f.operation === 'delete') { entries.push({ path: f.path, mode: '100644', type: 'blob', sha: null }); continue; }
      const blob = await call('POST', '/git/blobs', { content: f.content, encoding: 'utf-8' }, 201);
      entries.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    const tree = await call('POST', '/git/trees', { base_tree: baseCommit.tree.sha, tree: entries }, 201);
    const commit = await call('POST', '/git/commits', {
      message: `agent(${proposal.agent}): ${proposal.title} [proposal ${proposal.id}]`,
      tree: tree.sha, parents: [proposal.base_commit_sha] }, 201);
    const branch = `agent/${proposal.id}`;
    await call('POST', '/git/refs', { ref: `refs/heads/${branch}`, sha: commit.sha }, 201);        // never PATCH force
    const pr = await call('POST', '/pulls', { title: proposal.title, head: branch, base: 'main',
      body: `Proposal: ${proposal.id}\nAgent: ${proposal.agent}\nModel: ${proposal.model_id}\nJob: ${proposal.job_id}` }, 201);
    return { status: 'pr_open', branch, pr_number: pr.number, pr_url: pr.html_url };
  } catch (e) {
    return { status: 'failed', reason: 'github', last_error: e.message };                           // stop; no retry here
  }
}

// ---------- mocked fetch ----------
function makeMockFetch({ refExists = false } = {}) {
  const calls = [];
  let n = 0;
  const sha = () => (++n).toString(16).padStart(40, 'a');   // SYNTHETIC 40-hex SHAs
  const fetch = async (url, init) => {
    const path = url.replace('https://api.github.com/repos/obs-owner/obs-repo', '');
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ method: init.method, path, body, auth: init.headers.Authorization });
    const reply = (status, json) => ({ status, json: async () => json });
    if (init.method === 'GET' && path.startsWith('/git/commits/')) return reply(200, { sha: path.split('/').pop(), tree: { sha: 'b'.repeat(40) } });
    if (init.method === 'POST' && path === '/git/blobs') return reply(201, { sha: sha() });
    if (init.method === 'POST' && path === '/git/trees') return reply(201, { sha: sha() });
    if (init.method === 'POST' && path === '/git/commits') return reply(201, { sha: sha() });
    if (init.method === 'POST' && path === '/git/refs') return refExists ? reply(422, { message: 'Reference already exists (mock text)' }) : reply(201, { ref: body.ref });
    if (init.method === 'POST' && path === '/pulls') return reply(201, { number: 101, html_url: 'https://github.com/obs-owner/obs-repo/pull/101' });
    return reply(404, { message: 'mock: unexpected call' });
  };
  return { fetch, calls };
}

const BASE = 'c'.repeat(40);
const goodProposal = {
  id: 'p-0001', agent: 'climatologist', model_id: 'claude-sonnet-5-5', job_id: 'j-0042', title: 'Update heat-day dossier caveats',
  base_commit_sha: BASE,
  files: [
    { path: 'docs/research/climate/heat-days.md', operation: 'modify', content: '# Heat days\nSYNTHETIC text.\n' },
    { path: 'docs/research/_claims/climate.csv', operation: 'modify', content: 'claim_id,claim_text\nclimate-001,SYNTHETIC\n' },
    { path: 'docs/research/old-note.md', operation: 'delete' },
  ],
};
const opts = (f) => ({ fetch: f, token: 'MOCK-TOKEN-not-real', owner: 'obs-owner', repo: 'obs-repo' });
let passed = 0;
const t = async (name, fn) => { await fn(); passed += 1; console.log(`PASS [mock] ${name}`); };

await t('happy path walks commit->blobs->tree->commit->ref->PR in order', async () => {
  const m = makeMockFetch();
  const r = await createAgentPr(goodProposal, opts(m.fetch));
  assert.equal(r.status, 'pr_open');
  assert.deepEqual(m.calls.map(c => `${c.method} ${c.path}`), [
    `GET /git/commits/${BASE}`, 'POST /git/blobs', 'POST /git/blobs', 'POST /git/trees', 'POST /git/commits', 'POST /git/refs', 'POST /pulls']);
  for (const c of m.calls) console.log(`      ${c.method.padEnd(4)} ${c.path}`);
  console.log(`      -> ${r.status} ${r.branch} PR #${r.pr_number}`);
});
await t('tree always carries base_tree; delete entry has sha null; only mode 100644', async () => {
  const m = makeMockFetch();
  await createAgentPr(goodProposal, opts(m.fetch));
  const tree = m.calls.find(c => c.path === '/git/trees').body;
  assert.equal(tree.base_tree, 'b'.repeat(40));
  assert.ok(tree.tree.every(e => e.mode === '100644' && e.type === 'blob'));
  assert.equal(tree.tree.find(e => e.path === 'docs/research/old-note.md').sha, null);
});
await t('commit parent is the stored base_commit_sha; ref is refs/heads/agent/<id>; PR base is main', async () => {
  const m = makeMockFetch();
  await createAgentPr(goodProposal, opts(m.fetch));
  assert.deepEqual(m.calls.find(c => c.path === '/git/commits' && c.method === 'POST').body.parents, [BASE]);
  assert.equal(m.calls.find(c => c.path === '/git/refs').body.ref, 'refs/heads/agent/p-0001');
  const pr = m.calls.find(c => c.path === '/pulls').body;
  assert.equal(pr.base, 'main'); assert.equal(pr.head, 'agent/p-0001');
  assert.ok(m.calls.every(c => c.method !== 'PATCH'), 'no ref update, so no force push is possible');
});
for (const [label, path] of [['workflow file', '.github/workflows/ci.yml'], ['netlify.toml', 'netlify.toml'],
    ['migration', 'supabase/migrations/001.sql'], ['path traversal', 'docs/research/../../netlify.toml'],
    ['absolute path', '/etc/passwd'], ['env file', 'docs/research/.env.local'], ['not allow-listed', 'src/app/main.ts']]) {
  await t(`allow-list rejects ${label} (${path}) before ANY GitHub call`, async () => {
    const m = makeMockFetch();
    const r = await createAgentPr({ ...goodProposal, files: [{ path, operation: 'add', content: 'x' }] }, opts(m.fetch));
    assert.equal(r.status, 'failed'); assert.equal(r.reason, 'allowlist'); assert.equal(m.calls.length, 0);
    console.log(`      errors: ${r.errors.join('; ')}`);
  });
}
await t('allow-list rejects >20 files and >200 KB file', async () => {
  const many = Array.from({ length: 21 }, (_, i) => ({ path: `docs/research/n${i}.md`, operation: 'add', content: 'x' }));
  assert.equal(checkAllowList(many).ok, false);
  const big = [{ path: 'docs/research/big.md', operation: 'add', content: 'x'.repeat(200 * 1024 + 1) }];
  assert.equal(checkAllowList(big).ok, false);
});
await t('422 on create-ref stops: no PR call, no retry, no force update', async () => {
  const m = makeMockFetch({ refExists: true });
  const r = await createAgentPr(goodProposal, opts(m.fetch));
  assert.equal(r.status, 'failed'); assert.match(r.last_error, /422/);
  assert.equal(m.calls.filter(c => c.path === '/pulls').length, 0);
  assert.equal(m.calls.filter(c => c.path === '/git/refs').length, 1);
  console.log(`      last_error: ${r.last_error}`);
});
console.log(`summary: ${passed} passed, 0 failed. ALL MOCKED: no request reached GitHub; token string is a placeholder.`);
