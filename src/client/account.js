/* P29/P30-adjacent: sign-in, sign-up, reset, account and the auth landing pages. Publishable key only (src/auth/client.mjs). Supabase JS loads lazily
   inside the auth client. No role is read or shown here: authorisation is a server fact. */
import './common.js';
import { $ } from './lib.js';
import { createAuthClient } from '../auth/client.mjs';

const view = $('[data-island="account"]')?.dataset.view;
let auth = null;
try { auth = createAuthClient({ env: { VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY }, config: { siteUrl: location.origin } }); }
catch { $('#acct-config').textContent = 'Sign-in is not set up on this copy of the site. Reading the site never needs it.'; document.querySelectorAll('form button, form input').forEach((e) => { /** @type {HTMLInputElement} */ (e).disabled = true; }); }
const msg = (t, fail) => { const el = $('#acct-msg'); el.setAttribute('role', fail ? 'alert' : 'status'); el.textContent = t; }; // one announcement: the message element itself
const val = (id) => /** @type {HTMLInputElement|null} */ (document.getElementById(id))?.value ?? '';
const run = (fn) => async (e) => { e.preventDefault(); if (!auth) return; try { await fn(); } catch (err) { msg(err.status === 422 || /registered/i.test(err.message) ? 'That email is already registered. Sign in instead.' : 'That did not work. Check the email and password and try again, or try again in a minute.', true); } };

if (auth) {
  $('#f-signin')?.addEventListener('submit', run(async () => { await auth.signIn(val('email'), val('password')); location.href = '/account'; }));
  $('#f-signup')?.addEventListener('submit', run(async () => { await auth.signUp(val('email'), val('password')); msg('Check your email to confirm your address.'); }));
  $('#f-reset')?.addEventListener('submit', run(async () => { await auth.requestPasswordReset(val('email')); msg('If that address has an account, a reset link is on its way.'); }));
  $('#f-newpass')?.addEventListener('submit', run(async () => { await auth.updatePassword(val('password')); msg('Your password was saved.'); }));
  document.querySelectorAll('form button[type="submit"]').forEach((b) => { /** @type {HTMLButtonElement} */ (b).disabled = false; }); // handlers are attached above: now the form can be submitted
  $('#signout')?.addEventListener('click', async () => { try { await auth.signOut(); const { purgePrivate } = await import('../pwa/register.js'); await purgePrivate(window).catch(() => {}); location.href = '/'; } catch (err) { msg('Sign-out did not work. Try again in a minute.', true); } });
  if (view === 'account') auth.onSessionChange(({ user }) => { if (user) { $('#acct-box').textContent = `Signed in as ${user.email}.`; $('#signout').hidden = false; } });
  if (view?.startsWith('auth-')) auth.handleAuthRedirect(location.href).then((r) => { if (!r.handled) msg('This link has no sign-in code. Request a new one.', true); else if (view === 'auth-reset') msg('Choose a new password below.'); else location.replace('/account'); }).catch((err) => msg('That link did not work or has expired. Request a new one on the reset-password page.', true));
}
