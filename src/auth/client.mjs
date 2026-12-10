// Browser auth client (step 11). Framework-free. Holds ONLY the public Supabase URL and the sb_publishable_ key.
// Authorisation is a server-side fact: this module never reads, stores, caches or sends a role. The role is read from
// public.user_roles by the server on every request (netlify/functions/_auth/authorize.mjs); anything the UI shows
// about roles is cosmetic.
//
// Build-time environment variable NAMES read (bundler must expose exactly these two to the browser):
//   VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY
// No other name is read. A key that is not an sb_publishable_ key is refused, so a secret key pasted into the
// wrong variable fails at start-up instead of shipping in the bundle.

export const ENV_NAMES = Object.freeze({ url: 'VITE_SUPABASE_URL', key: 'VITE_SUPABASE_PUBLISHABLE_KEY' });

function readPublicConfig(env) {
  const url = env?.[ENV_NAMES.url];
  const key = env?.[ENV_NAMES.key];
  if (typeof url !== 'string' || !/^https:\/\/[a-z0-9.-]+$/i.test(url)) throw new Error(`${ENV_NAMES.url} must be an https Supabase project URL`);
  if (typeof key !== 'string' || !key.startsWith('sb_publishable_')) throw new Error(`${ENV_NAMES.key} must be an sb_publishable_ key`);
  return { url, key };
}

// Redirect targets come from config and must stay on the site's own origin (the Supabase allow-list is the second check).
function redirectFor(config, path) {
  const base = new URL(config.siteUrl);
  const target = new URL(path, base);
  if (target.origin !== base.origin) throw new Error('redirect must stay on the site origin');
  return target.toString();
}

/**
 * @param {{ env: Record<string,string>, config: { siteUrl: string, paths?: { confirm?: string, reset?: string, oauth?: string } },
 *           createClient?: Function }} opts
 *   createClient is injectable for tests; by default @supabase/supabase-js is imported lazily on first use.
 */
export function createAuthClient({ env, config, createClient }) {
  const { url, key } = readPublicConfig(env);
  const paths = { confirm: '/auth/confirm', reset: '/auth/reset', oauth: '/auth/callback', ...(config.paths ?? {}) };
  let clientPromise;
  const sb = () => (clientPromise ??= (async () => {
    const make = createClient ?? (await import('@supabase/supabase-js')).createClient;
    return make(url, key, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  })());
  const unwrap = ({ data, error }) => { if (error) throw Object.assign(new Error(error.message ?? 'auth error'), { status: error.status }); return data; };
  const publicUser = (u) => (u ? { id: u.id, email: u.email ?? null } : null);   // deliberately no role, no metadata

  return {
    /** Email + password sign up. No user_metadata is sent, so there is nothing client-supplied to forge a role with. */
    async signUp(email, password) {
      return unwrap(await (await sb()).auth.signUp({ email, password, options: { emailRedirectTo: redirectFor(config, paths.confirm) } }));
    },
    /** Call on the confirm / reset / OAuth landing pages: exchanges the ?code= (PKCE) for a session. */
    async handleAuthRedirect(href) {
      const u = new URL(href);
      const code = u.searchParams.get('code');
      if (!code) return { handled: false };
      unwrap(await (await sb()).auth.exchangeCodeForSession(code));
      return { handled: true };
    },
    async signIn(email, password) { return unwrap(await (await sb()).auth.signInWithPassword({ email, password })); },
    async signOut() { unwrap({ data: null, error: (await (await sb()).auth.signOut()).error }); },
    async requestPasswordReset(email) {
      return unwrap(await (await sb()).auth.resetPasswordForEmail(email, { redirectTo: redirectFor(config, paths.reset) }));
    },
    /** After the reset link has produced a session. Only the password is sent; never user_metadata. */
    async updatePassword(newPassword) { return unwrap(await (await sb()).auth.updateUser({ password: newPassword })); },
    async signInWithGoogle() {
      return unwrap(await (await sb()).auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectFor(config, paths.oauth) } }));
    },
    /** Subscribe to session changes. Listeners get { event, user: {id, email} | null }. Returns an unsubscribe function. */
    async onSessionChange(listener) {
      const { data } = (await sb()).auth.onAuthStateChange((event, session) => listener({ event, user: publicUser(session?.user) }));
      return () => data.subscription.unsubscribe();
    },
    /** The access token to send as "Authorization: Bearer" to Netlify functions. The server verifies it. */
    async getAccessToken() { const { data } = await (await sb()).auth.getSession(); return data?.session?.access_token ?? null; },
  };
}
