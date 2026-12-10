// Unit tests for src/auth/client.mjs. ALL MOCKED: supabase-js is replaced by a recording fake; no network, no Supabase.
// Run: node --test tests/auth/client.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createAuthClient, ENV_NAMES } from '../../src/auth/client.mjs';

const ENV = { VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
const CONFIG = { siteUrl: 'https://obs.example.netlify.app' };

function make(env = ENV, over = {}) {
  const calls = []; let listener;
  const rec = (name, ret = { data: {}, error: null }) => async (...a) => { calls.push([name, ...a]); return typeof ret === 'function' ? ret() : ret; };
  const fake = { auth: {
    signUp: rec('signUp'), signInWithPassword: rec('signInWithPassword'), signOut: rec('signOut', { error: null }),
    resetPasswordForEmail: rec('resetPasswordForEmail'), updateUser: rec('updateUser'), signInWithOAuth: rec('signInWithOAuth'),
    exchangeCodeForSession: rec('exchangeCodeForSession'),
    getSession: async () => ({ data: { session: { access_token: 'h.p.s' } } }),
    onAuthStateChange: (cb) => { listener = cb; return { data: { subscription: { unsubscribe() { calls.push(['unsub']); } } } }; },
    ...over,
  } };
  const created = [];
  const client = createAuthClient({ env, config: CONFIG, createClient: (...a) => { created.push(a); return fake; } });
  return { client, calls, created, emit: (e, s) => listener(e, s) };
}

test('[MOCKED] createClient gets only the public URL and the publishable key', async () => {
  const { client, created } = make(); await client.signIn('a@b.c', 'pw');
  assert.equal(created[0][0], ENV.VITE_SUPABASE_URL); assert.equal(created[0][1], ENV.VITE_SUPABASE_PUBLISHABLE_KEY);
  assert.equal(created[0][2].auth.flowType, 'pkce');
});
test('[MOCKED] refuses a secret or legacy key and non-https URLs at start-up', () => {
  for (const key of ['sb_secret_abc', 'eyJhbGciOi.service.role', '', undefined])
    assert.throws(() => createAuthClient({ env: { ...ENV, VITE_SUPABASE_PUBLISHABLE_KEY: key }, config: CONFIG }));
  assert.throws(() => createAuthClient({ env: { ...ENV, VITE_SUPABASE_URL: 'http://x' }, config: CONFIG }));
});
test('[MOCKED] reads only the two public env names and never a secret-looking one', () => {
  const read = []; const env = new Proxy(ENV, { get: (t, k) => { read.push(String(k)); return t[k]; } });
  createAuthClient({ env, config: CONFIG, createClient: () => ({}) });
  assert.deepEqual([...new Set(read)].sort(), Object.values(ENV_NAMES).sort());
  const src = readFileSync(new URL('../../src/auth/client.mjs', import.meta.url), 'utf8');
  assert.equal(/process\.env|SECRET|SERVICE_ROLE|ANTHROPIC|GITHUB_TOKEN/.test(src.replace(/^\/\/.*$/gm, '')), false);
  assert.equal(/sb_secret_/.test(src.replace(/^\/\/.*$/gm, '').replace(/startsWith\('sb_publishable_'\)/, '')), false);
});
test('[MOCKED] signUp sends no user_metadata/data and a same-origin confirm redirect', async () => {
  const { client, calls } = make(); await client.signUp('a@b.c', 'pw12345678');
  const opts = calls[0][1];
  assert.equal(opts.options.emailRedirectTo, 'https://obs.example.netlify.app/auth/confirm');
  assert.equal('data' in opts.options, false); assert.equal('data' in opts, false);
  assert.equal(JSON.stringify(opts).includes('role'), false);
});
test('[MOCKED] no call ever carries a role or user_metadata', async () => {
  const { client, calls } = make();
  await client.signUp('a@b.c', 'pw'); await client.signIn('a@b.c', 'pw'); await client.requestPasswordReset('a@b.c');
  await client.updatePassword('newpw'); await client.signInWithGoogle(); await client.signOut();
  const s = JSON.stringify(calls); assert.equal(/role|user_metadata|app_metadata/.test(s), false);
});
test('[MOCKED] updatePassword sends only the password', async () => {
  const { client, calls } = make(); await client.updatePassword('newpw');
  assert.deepEqual(calls[0], ['updateUser', { password: 'newpw' }]);
});
test('[MOCKED] signInWithGoogle uses provider google and the configured redirect', async () => {
  const { client, calls } = make(); await client.signInWithGoogle();
  assert.deepEqual(calls[0], ['signInWithOAuth', { provider: 'google', options: { redirectTo: 'https://obs.example.netlify.app/auth/callback' } }]);
});
test('[MOCKED] password reset redirects to the configured reset page', async () => {
  const { client, calls } = make(); await client.requestPasswordReset('a@b.c');
  assert.equal(calls[0][2].redirectTo, 'https://obs.example.netlify.app/auth/reset');
});
test('[MOCKED] signIn and signOut call the matching methods', async () => {
  const { client, calls } = make(); await client.signIn('a@b.c', 'pw'); await client.signOut();
  assert.deepEqual(calls.map((c) => c[0]), ['signInWithPassword', 'signOut']);
});
test('[MOCKED] confirm redirect: code is exchanged, no code is a no-op', async () => {
  const { client, calls } = make();
  assert.deepEqual(await client.handleAuthRedirect('https://obs.example.netlify.app/auth/confirm?code=abc'), { handled: true });
  assert.deepEqual(calls[0], ['exchangeCodeForSession', 'abc']);
  assert.deepEqual(await client.handleAuthRedirect('https://obs.example.netlify.app/'), { handled: false });
});
test('[MOCKED] auth errors are thrown, not swallowed', async () => {
  const { client } = make(ENV, { signInWithPassword: async () => ({ data: null, error: { message: 'Invalid login credentials', status: 400 } }) });
  await assert.rejects(() => client.signIn('a@b.c', 'bad'), /Invalid login credentials/);
});
test('[MOCKED] redirect paths cannot leave the site origin', async () => {
  const c = createAuthClient({ env: ENV, config: { siteUrl: CONFIG.siteUrl, paths: { oauth: 'https://evil.example/x' } }, createClient: () => ({ auth: { signInWithOAuth: async () => ({ data: {}, error: null }) } }) });
  await assert.rejects(() => c.signInWithGoogle(), /origin/);
});
test('[MOCKED] session listener exposes id and email only, never a role or metadata', async () => {
  const { client, emit } = make(); const seen = [];
  const off = await client.onSessionChange((e) => seen.push(e));
  emit('SIGNED_IN', { user: { id: 'u1', email: 'a@b.c', user_metadata: { role: 'super_admin' }, app_metadata: { role: 'super_admin' } }, access_token: 't' });
  emit('SIGNED_OUT', null);
  assert.deepEqual(seen, [{ event: 'SIGNED_IN', user: { id: 'u1', email: 'a@b.c' } }, { event: 'SIGNED_OUT', user: null }]);
  off();
});
test('[MOCKED] getAccessToken returns the bearer for server calls', async () => assert.equal(await make().client.getAccessToken(), 'h.p.s'));
