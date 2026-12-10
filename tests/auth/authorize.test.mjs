// Unit tests for netlify/functions/_auth/authorize.mjs. ALL MOCKED: the Supabase client below is an in-memory fake
// with SYNTHETIC users. This proves the decision logic only, not Supabase Auth behaviour or the network path.
// Run: node --test tests/auth/authorize.test.mjs
// AUTHORIZE_MODULE (absolute path) lets tests/auth/node_mutants.mjs point the same tests at a mutated copy.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const modPath = process.env.AUTHORIZE_MODULE ?? new URL('../../netlify/functions/_auth/authorize.mjs', import.meta.url).pathname;
const { authorize, readBearer, KNOWN_ROLES } = await import(pathToFileURL(modPath).href);

const URL_OK = 'https://proj-a.supabase.co';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (claims = {}) => `${b64({ alg: 'none' })}.${b64({ aud: 'authenticated', iss: `${URL_OK}/auth/v1`, aal: 'aal1', ...claims })}.sig`;

// synthetic users: name -> { token, roles in user_roles }
const USERS = {
  admin:    { token: jwt({ n: 'admin', aal: 'aal2' }), roles: ['super_admin'] },
  admin1:   { token: jwt({ n: 'admin1', aal: 'aal1' }), roles: ['super_admin'] },
  user:     { token: jwt({ n: 'user' }), roles: ['user'] },
  researcher: { token: jwt({ n: 'researcher' }), roles: ['researcher'] },
  reviewer: { token: jwt({ n: 'reviewer' }), roles: ['reviewer'] },
  editor:   { token: jwt({ n: 'editor' }), roles: ['editor'] },          // unknown role string
  norow:    { token: jwt({ n: 'norow' }), roles: [] },
  meta:     { token: jwt({ n: 'meta', aal: 'aal2' }), roles: ['user'] },              // its metadata claims super_admin
};
const OUTAGE = jwt({ n: 'outage' });
const byToken = Object.fromEntries(Object.entries(USERS).map(([k, v]) => [v.token, k]));

function mockClient({ lookups = { n: 0 }, dbError = false, rolesOverride, acceptAnyToken = null } = {}) {
  return {
    auth: { async getUser(t) {
      if (acceptAnyToken && t === acceptAnyToken) return { data: { user: { id: 'u-foreign' } }, error: null };
      const name = byToken[t];
      if (t === OUTAGE) return { data: { user: null }, error: { status: 503 } };
      // user_metadata claims super_admin on purpose: it must never be read
      return name ? { data: { user: { id: `u-${name}`, user_metadata: { role: 'super_admin' }, app_metadata: { role: 'super_admin' } } }, error: null }
                  : { data: { user: null }, error: { status: 401 } };
    } },
    from(table) {
      assert.equal(table, 'user_roles');
      return { select: () => ({ eq: async (_c, id) => {
        lookups.n += 1;
        if (dbError) return { data: null, error: { message: 'x' } };
        const roles = rolesOverride ?? Object.fromEntries(Object.entries(USERS).map(([k, v]) => [`u-${k}`, v.roles]));
        return { data: (roles[id] ?? []).map((role) => ({ role })), error: null };
      } }) };
    },
  };
}
const hdr = (t) => (t ? { authorization: `Bearer ${t}` } : {});
const call = (token, opts = {}, clientOpts = {}) => authorize({ headers: hdr(token), allowedRoles: ['super_admin'], client: mockClient(clientOpts), ...opts });

test('[MOCKED] no header -> 401', async () => assert.equal((await call(null)).status, 401));
test('[MOCKED] malformed header -> 401', async () => {
  for (const h of ['Token abc', 'Bearer', 'Bearer a b', 'Bearer not-a-jwt', `Bearer ${'a'.repeat(5000)}.b.c`])
    assert.equal((await authorize({ headers: { authorization: h }, allowedRoles: ['super_admin'], client: mockClient() })).status, 401, h);
});
test('[MOCKED] token in a query string is never read', () => assert.equal(readBearer({ get: () => null, url: '?access_token=x.y.z' }), null));
test('[MOCKED] token rejected by Auth (forged or expired) -> 401', async () => assert.equal((await call(jwt({ forged: true }))).status, 401));
test('[MOCKED] user role -> 403', async () => assert.equal((await call(USERS.user.token)).status, 403));
test('[MOCKED] researcher -> 403 on a super_admin route (ADR-0017 item 2)', async () => assert.equal((await call(USERS.researcher.token)).status, 403));
test('[MOCKED] reviewer -> 403 on a super_admin route (ADR-0017 item 2)', async () => assert.equal((await call(USERS.reviewer.token)).status, 403));
test('[MOCKED] metadata claiming super_admin is ignored -> 403', async () => assert.equal((await call(USERS.meta.token)).status, 403));
test('[MOCKED] valid token, no role row -> 403', async () => assert.equal((await call(USERS.norow.token)).status, 403));
test('[MOCKED] unknown role string (editor) -> 403', async () => assert.equal((await call(USERS.editor.token)).status, 403));
test('[MOCKED] super_admin -> ok with role from the database', async () => {
  const r = await call(USERS.admin.token);
  assert.equal(r.ok, true); assert.equal(r.role, 'super_admin'); assert.equal(r.userId, 'u-admin');
});
test('[MOCKED] route that allows researcher lists it explicitly', async () => {
  assert.equal((await call(USERS.researcher.token, { allowedRoles: ['researcher', 'super_admin'] })).ok, true);
  assert.equal((await call(USERS.reviewer.token, { allowedRoles: ['researcher', 'super_admin'] })).status, 403);
});
test('[MOCKED] requireAal2: aal1 super_admin -> 403, aal2 -> ok', async () => {
  assert.equal((await call(USERS.admin1.token, { requireAal2: true })).status, 403);
  assert.equal((await call(USERS.admin.token, { requireAal2: true })).ok, true);
});
test('[MOCKED] K3: super_admin routes require aal2 by default; explicit opt-out allowed; other routes do not', async () => {
  assert.equal((await call(USERS.admin1.token)).status, 403, 'default on a super_admin route');
  assert.equal((await call(USERS.admin1.token, { requireAal2: false })).ok, true, 'explicit opt-out');
  assert.equal((await call(USERS.researcher.token, { allowedRoles: ['researcher'] })).ok, true, 'non-super_admin route unaffected');
});
test('[MOCKED] role is read on every request (no cache), revocation seen immediately', async () => {
  const lookups = { n: 0 }; const roles = { 'u-admin': ['super_admin'] };
  const client = mockClient({ lookups, rolesOverride: roles });
  const run = () => authorize({ headers: hdr(USERS.admin.token), allowedRoles: ['super_admin'], client });
  assert.equal((await run()).ok, true); assert.equal((await run()).ok, true);
  assert.equal(lookups.n, 2);
  delete roles['u-admin'];
  assert.equal((await run()).status, 403);
});
test('[MOCKED] database error -> 503, never access', async () => assert.equal((await call(USERS.admin.token, {}, { dbError: true })).status, 503));
test('[MOCKED] Auth outage -> 503, never access', async () => assert.equal((await call(OUTAGE)).status, 503));
test('[MOCKED] getUser throwing -> 503', async () => {
  const client = { auth: { getUser: async () => { throw new Error('network'); } }, from() { throw new Error('unreachable'); } };
  assert.equal((await authorize({ headers: hdr(USERS.admin.token), allowedRoles: ['super_admin'], client })).status, 503);
});
test('[MOCKED] allowedRoles must be explicit and known (deny by default)', async () => {
  for (const bad of [undefined, [], ['viewer'], ['*'], 'super_admin'])
    await assert.rejects(() => authorize({ headers: {}, allowedRoles: bad, client: mockClient() }));
});
test('[MOCKED] denial bodies are generic', async () => {
  assert.deepEqual((await call(USERS.user.token)).body, { error: 'forbidden' });
  assert.deepEqual((await call(null)).body, { error: 'unauthorized' });
});

// wrong-project token: even if a (mis)configured verifier accepts it, iss/aud are checked
test('[MOCKED] wrong-project token (other iss) is refused -> 401', async () => {
  const foreign = jwt({ n: 'foreign', iss: 'https://proj-b.supabase.co/auth/v1' });
  const r = await authorize({ headers: hdr(foreign), allowedRoles: ['super_admin'], supabaseUrl: URL_OK,
    client: mockClient({ acceptAnyToken: foreign, rolesOverride: { 'u-foreign': ['super_admin'] } }) });
  assert.equal(r.status, 401);
});
test('[MOCKED] token with another audience (service_role / anon) is refused -> 401', async () => {
  for (const aud of ['service_role', 'anon', undefined]) {
    const t = jwt({ n: 'foreign', aud });
    const r = await authorize({ headers: hdr(t), allowedRoles: ['super_admin'], supabaseUrl: URL_OK,
      client: mockClient({ acceptAnyToken: t, rolesOverride: { 'u-foreign': ['super_admin'] } }) });
    assert.equal(r.status, 401, String(aud));
  }
});
test('[MOCKED] own-project token passes the issuer check (trailing slash tolerated)', async () => {
  assert.equal((await call(USERS.admin.token, { supabaseUrl: `${URL_OK}/` })).ok, true);
});

// generated route x role matrix. Expectations come from each route's explicit allow-set, not from the implementation.
const ROUTES = [
  { route: 'POST /api/agents/chat',            allowed: ['super_admin'] },
  { route: 'POST /api/jobs',                   allowed: ['super_admin'] },
  { route: 'POST /api/proposals/:id/approve',  allowed: ['super_admin'] },
  { route: 'GET /api/proposals/:id/pr-status', allowed: ['super_admin'] },
  { route: 'POST /api/admin/kill-switch',      allowed: ['super_admin'] },
  { route: 'POST /api/submissions (researcher)', allowed: ['researcher', 'super_admin'] },
  { route: 'POST /api/submissions/:id/review', allowed: ['reviewer', 'super_admin'] },
];
const CALLERS = [
  { who: 'anonymous', token: null }, { who: 'garbage token', token: 'not.a.jwt!' }, { who: 'forged token', token: jwt({ n: 'nobody' }) },
  ...['user', 'researcher', 'reviewer', 'editor', 'norow', 'meta'].map((who) => ({ who, token: USERS[who].token, roles: USERS[who].roles })),
  { who: 'super_admin (aal2)', token: USERS.admin.token, roles: ['super_admin'] },
];
for (const { route, allowed } of ROUTES) for (const c of CALLERS) {
  const expected = c.roles === undefined ? 401 : c.roles.some((r) => KNOWN_ROLES.includes(r) && allowed.includes(r)) ? 200 : 403;
  test(`[MOCKED] matrix: ${route} x ${c.who} -> ${expected}`, async () => {
    const r = await authorize({ headers: hdr(c.token), allowedRoles: allowed, client: mockClient() });
    assert.equal(r.ok ? 200 : r.status, expected);
  });
}
