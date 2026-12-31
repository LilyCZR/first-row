/* Email and password accounts, using Firebase Authentication and Firestore over their REST APIs.
   Defines the SITE_API hook that index.html looks for. With an empty config nothing is defined and
   the site keeps saved lists in the browser only.
   Both values below are public by design: they name the project and grant nothing.
   What keeps each list private is firestore.rules, which must be published in the Firebase console. */
(() => {
  const FB = { apiKey: 'AIzaSyATtQ_-n_GQY9q1tPNhrN0uVpaEsyXBdN0', projectId: 'first-row-b6906' };
  const AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:', TOKEN = 'https://securetoken.googleapis.com/v1/token', STORE = 'https://firestore.googleapis.com/v1/';
  if (!FB.apiKey || !FB.projectId) return;

  const KEY = 'fr-session', DOCS = `projects/${FB.projectId}/databases/(default)/documents`;
  const NET = 'Could not reach the account service. Check your connection and try again.';
  const SPAM = `It usually lands in the spam folder, so look there for noreply@${FB.projectId}.firebaseapp.com.`;
  const GUEST = 'Not logged in. Your list is saved in this browser only.';
  const SAY = {
    EMAIL_EXISTS: 'That email already has an account. Log in instead.',
    INVALID_LOGIN_CREDENTIALS: 'Wrong email or password.', EMAIL_NOT_FOUND: 'Wrong email or password.', INVALID_PASSWORD: 'Wrong email or password.', USER_DISABLED: 'Wrong email or password.',
    INVALID_EMAIL: 'Enter a valid email address.', MISSING_EMAIL: 'Enter a valid email address.',
    WEAK_PASSWORD: 'Use at least 10 characters for the password.', PASSWORD_DOES_NOT_MEET_REQUIREMENTS: 'Use at least 10 characters for the password.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many attempts. Wait 15 minutes and try again.', QUOTA_EXCEEDED: 'Too many attempts. Wait 15 minutes and try again.', RESET_PASSWORD_EXCEED_LIMIT: 'Too many attempts. Wait 15 minutes and try again.'
  };
  /* the server no longer accepts this login: password reset, account deleted or disabled */
  const DEAD = ['TOKEN_EXPIRED', 'USER_DISABLED', 'USER_NOT_FOUND', 'INVALID_REFRESH_TOKEN', 'MISSING_REFRESH_TOKEN'];
  const $ = id => document.getElementById(id);
  const tongue = () => ({ zh: 'zh-CN' })[$('lang').value] || $('lang').value;

  async function http(url, opt) {
    let r;
    try { r = await fetch(url, { ...opt, signal: AbortSignal.timeout(15000) }); } catch { throw Object.assign(new Error(NET), { code: 'NETWORK' }); }
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    const code = String(j.error?.message || '').split(/[ :]/)[0];
    throw Object.assign(new Error(SAY[code] || 'Something went wrong. Try again.'), { code, status: r.status });
  }
  const auth = (what, body, lang) => http(AUTH + what + '?key=' + FB.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(lang && { 'X-Firebase-Locale': lang }) }, body: JSON.stringify(body) });

  /* the login: u user id, e email, r refresh token are kept in this browser; the hourly token stays in memory */
  let me = null, tok = '', until = 0, asking = null;
  const stored = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.u && s.r ? s : null; } catch { return null; } };
  const take = j => { me = { u: j.localId, e: j.email, r: j.refreshToken }; tok = j.idToken; until = Date.now() + (j.expiresIn - 120) * 1000; try { localStorage.setItem(KEY, JSON.stringify(me)); } catch {} };
  const forget = () => { me = null; tok = ''; until = 0; try { localStorage.removeItem(KEY); } catch {} };
  const token = async () => {
    if (tok && Date.now() < until) return tok;
    const who = me;
    asking ||= http(TOKEN + '?key=' + FB.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: who.r }) })
      .then(j => { if (me === who) { tok = j.id_token; until = Date.now() + (j.expires_in - 120) * 1000; } return j.id_token; }).finally(() => asking = null);
    return asking;
  };
  const store = async (path, body) => http(STORE + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + await token(), ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) });

  /* one document per account, lists/{user id}, with a map: item id -> JSON text */
  const str = (v, n) => String(v ?? '').slice(0, n);
  const clean = b => ({ s: Math.min(5, Math.max(0, b.s | 0)), n: str(b.n, 2000), ...(b.name && { name: str(b.name, 120), date: /^\d{4}-\d\d-\d\d$/.test(b.date) ? b.date : '', url: /^https?:\/\//.test(b.url) ? str(b.url, 2000) : '' }) });
  /* the visitor's profile sits in the same map under this key, which no saved item uses */
  const PROFILE = '-profile';
  async function read() {
    let d;
    try { d = await store(`${DOCS}/lists/${me.u}`); } catch (e) { if (e.status === 404) return { N: {}, R: null }; throw e; }
    const N = {}; let R = null;
    for (const [id, v] of Object.entries(d.fields?.items?.mapValue?.fields || {})) try { const x = JSON.parse(v.stringValue); if (id === PROFILE) R = x; else N[id] = clean(x); } catch {}
    return { N, R };
  }
  /* changes made close together go out as one write, and writes go out one at a time */
  function writer(u) {
    let next = null, last = Promise.resolve();
    const add = (id, v) => {
      if (!next) {
        const q = next = { m: new Map() };
        q.p = last = last.catch(() => {}).then(() => new Promise(r => setTimeout(r, 40))).then(() => {
          next = null;
          if (me?.u !== u) throw new Error(NET);
          const F = {}, paths = [];
          for (const [i, x] of q.m) { paths.push('items.`' + i.replace(/[\\`]/g, '\\$&') + '`'); if (x) F[i] = { stringValue: JSON.stringify(i === PROFILE ? x : clean(x)) }; }
          return store(`${DOCS}:commit`, { writes: [{ update: { name: `${DOCS}/lists/${u}`, fields: { items: { mapValue: { fields: F } } } }, updateMask: { fieldPaths: paths } }] });
        });
      }
      next.m.set(id, v);
      return next.p;
    };
    return { put: add, del: id => add(id, null) };
  }

  window.SITE_API = {
    async start(ctx) {
      let w = null, busy = false, seen = 0, warned = false;
      /* the notice for an unverified email, shown on the account and profile pages. sent: an email went out from this page */
      let sent = false;
      function notice(err = '') {
        document.querySelectorAll('.vfy').forEach(d => {
          d.hidden = !me || me.v !== 0;
          if (d.hidden) { d.textContent = ''; return; }
          d.innerHTML = `<h3>Verify your email</h3><p><strong class="vem"></strong></p>
            <p>Open the link we email you. It shows that password reset emails can reach you. You can keep using the site without it.</p>
            ${sent ? '<p class="vsp"></p>' : ''}<p>If this address is wrong, delete the account in account settings and create a new one.</p>
            <button type="button">${sent ? 'Send it again' : 'Send the email'}</button><p role="alert" class="ver"></p>`;
          d.querySelector('.vem').textContent = me.e; d.querySelector('.ver').textContent = err;
          if (sent) d.querySelector('.vsp').textContent = 'The email has been sent. ' + SPAM;
          d.querySelector('button').onclick = e => { e.target.disabled = true; verify(); };
        });
      }
      async function verify() {
        const who = me;
        try { await auth('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: await token() }, tongue()); if (me === who) { sent = true; notice(); } }
        catch (x) { if (me === who) notice(x.message); }
      }
      /* v: 1 verified, 0 not. Asked again on each visit until it is 1; when the question fails, nothing is shown */
      async function checked() {
        const who = me; if (!who || who.v === 1) return;
        try {
          const u = (await auth('lookup', { idToken: await token() })).users?.[0];
          if (me !== who || !u) return;
          const v = u.emailVerified ? 1 : 0; if (who.v === v) return;
          who.v = v; if (v) try { localStorage.setItem(KEY, JSON.stringify(who)); } catch {}
          notice();
        } catch {}
      }
      const name = (nav, tab) => { ctx.link.textContent = nav; if ($('sg0')) $('sg0').textContent = tab; if ($('mout')) $('mout').hidden = nav === 'Log in'; };
      const nudge = on => { if ($('mineacct')) $('mineacct').hidden = !on; };

      async function sync() {
        if (!me || busy || ctx.pending()) return;
        busy = true; const who = me;
        try {
          const g = ctx.gen(), { N, R } = await read();
          if (me !== who || !ctx.fresh(g)) return;
          seen = Date.now();
          if (await ctx.attach(w, N, who.u) && await ctx.profile?.(R, who.u) !== false) { warned = false; ctx.msg('Saved to your account.'); }
        } catch (e) {
          if (me !== who) return;
          if (DEAD.includes(e.code)) { forget(); ctx.lost(); form('login', 'Your login has expired. Log in again.'); }
          else ctx.msg('Could not reach your account, so changes are being kept in this browser.');
        } finally { busy = false; }
      }

      const out = () => { forget(); ctx.detach(); form('login'); };

      function signedIn() {
        w = writer(me.u); nudge(false); notice(); checked();
        name('Account', 'Account settings');
        ctx.box.innerHTML = `<p class="lead">Logged in as <strong id="who"></strong>. Your applications are saved to this account.</p>
          <p id="acst" role="status" style="margin-top:12px;font-weight:700"></p>
          <p style="margin-top:20px;display:flex;flex-wrap:wrap;gap:12px"><button id="out-btn">Log out</button><button id="chg">Change password</button></p><p id="chgmsg" role="status" style="margin-top:10px"></p>
          <div style="margin-top:40px;max-width:420px"><button id="del0" aria-expanded="false" aria-controls="del">Delete account</button>
          <form id="del" hidden style="margin-top:18px;display:grid;gap:14px" autocomplete="off"><h3>Delete account</h3>
          <p>This erases your account, saved applications and profile for good. To confirm, type the email and password of this account.</p>
          <label for="delem">Email<input id="delem" type="email" autocomplete="off" maxlength="254" required></label>
          <label for="delpw">Password<input id="delpw" type="password" autocomplete="new-password" maxlength="200" required></label>
          <p style="display:flex;flex-wrap:wrap;gap:12px"><button>Delete my account</button><button type="button" id="delno">Cancel</button></p><p id="delmsg" role="alert"></p></form></div>`;
        const ask = on => { $('del').hidden = !on; $('del').style.display = on ? 'grid' : 'none'; $('del0').hidden = on; $('del0').setAttribute('aria-expanded', on); $('del').reset(); $('delmsg').textContent = ''; $(on ? 'delem' : 'del0').focus(); };
        $('del').style.display = 'none'; $('del0').onclick = () => ask(true); $('delno').onclick = () => ask(false);
        $('who').textContent = me.e;
        $('out-btn').onclick = async () => {
          if (!await ctx.settled() && !warned) { warned = true; ctx.msg('Some changes have not reached your account yet. Log out again to discard them.'); return; }
          out();
        };
        $('chg').onclick = async e => {
          const b = e.target; b.disabled = true;
          try { await reset(me.e); $('chgmsg').textContent = 'We sent you an email with a link to choose a new password. ' + SPAM; }
          catch (x) { $('chgmsg').textContent = x.message; b.disabled = false; }
        };
        $('del').onsubmit = async e => {
          e.preventDefault(); const b = $('del').querySelector('button');
          if ($('delem').value.trim().toLowerCase() !== me.e.toLowerCase()) { $('delmsg').textContent = 'That is not the email of this account.'; return; }
          b.disabled = true;
          try {
            const j = await auth('signInWithPassword', { email: me.e, password: $('delpw').value, returnSecureToken: true });
            take(j);
            await store(`${DOCS}:commit`, { writes: [{ delete: `${DOCS}/lists/${me.u}` }] });
            await auth('delete', { idToken: j.idToken });
            out();
          } catch (x) { if ($('delmsg')) $('delmsg').textContent = x.message === SAY.INVALID_PASSWORD ? 'Wrong password.' : x.message; b.disabled = false; }
        };
      }

      const reset = email => auth('sendOobCode', { requestType: 'PASSWORD_RESET', email }, tongue())
        .catch(e => { if (e.code !== 'EMAIL_NOT_FOUND') throw e; });

      function form(mode, note = '') {
        const reg = mode === 'register', fgt = mode === 'reset', keep = $('em')?.value || '';
        const go = reg ? 'Create account' : fgt ? 'Send reset link' : 'Log in';
        name('Log in', 'Log in'); nudge(true); sent = false; notice();
        ctx.box.innerHTML = `<p class="lead">An account keeps your saved list on all your devices. The rest of the site works without one.</p>
          <form id="auth" style="max-width:420px;margin-top:24px;display:grid;gap:14px">
          <h3 style="font-size:22px">${reg ? 'Create an account' : fgt ? 'Reset password' : 'Log in'}</h3>
          <label for="em">Email<input id="em" type="email" autocomplete="${reg ? 'email' : 'username'}" maxlength="254" required></label>
          ${fgt ? '' : `<label for="pw">Password<input id="pw" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" ${reg ? 'minlength="10" aria-describedby="pwh"' : ''} maxlength="200" required></label>
          <label for="see" style="display:flex;align-items:center;gap:8px;min-height:32px"><input id="see" type="checkbox" style="width:20px;height:20px;min-height:0;margin:0"><span>Show password</span></label>`}
          ${reg ? '<p class="meta" id="pwh">At least 10 characters. Do not reuse your NetID password.</p><p class="meta">Your email, saved list and profile are stored with Google Firebase. You can delete them here at any time.</p>' : ''}
          <button>${go}</button><p id="err" role="alert"></p>
          <p>${reg || fgt ? 'Already have an account?' : 'New here?'} <a href="#account" data-go="${reg || fgt ? 'login' : 'register'}">${reg || fgt ? 'Log in' : 'Create an account'}</a></p>
          ${reg || fgt ? '' : '<p><a href="#account" data-go="reset">Forgot password?</a></p>'}</form>`;
        $('em').value = keep; $('err').textContent = note;
        ctx.box.querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); form(a.dataset.go); $('em').focus(); });
        if ($('see')) $('see').onchange = e => $('pw').type = e.target.checked ? 'text' : 'password';
        $('auth').onsubmit = async e => {
          e.preventDefault();
          const f = e.target, b = f.querySelector('button'), email = $('em').value.trim(); b.disabled = true; $('err').textContent = '';
          try {
            if (fgt) { await reset(email); $('err').textContent = 'If that email has an account, a reset link is on its way. ' + SPAM; return; }
            take(await auth(reg ? 'signUp' : 'signInWithPassword', { email, password: $('pw').value, returnSecureToken: true }));
            if (reg) me.v = 0;
            signedIn(); if (reg) verify(); location.hash = reg && !ctx.hasProfile?.() ? 'profile' : 'mine'; await sync();
          } catch (x) { if (f.isConnected) { $('err').textContent = x.message; b.disabled = false; } }
        };
      }

      me = stored();
      if (me) { signedIn(); ctx.msg('Connecting to your saved list…'); sync(); } else { form('login'); ctx.msg(GUEST); }

      /* pick up changes from other devices, and retry after a lost connection */
      const again = () => { if (document.visibilityState === 'visible') checked(); if (document.visibilityState === 'visible' && (!ctx.on() || Date.now() - seen > 60000)) sync(); };
      document.addEventListener('visibilitychange', again); addEventListener('online', again);
      /* logged in or out in another tab */
      addEventListener('storage', e => {
        if (e.key !== KEY && e.key !== null) return;
        const s = stored();
        if (s?.u === me?.u) { if (s) me.r = s.r; return; }
        if (me) { me = null; tok = ''; until = 0; ctx.detach(); }
        if (s) { me = s; signedIn(); sync(); } else { form('login'); ctx.msg(GUEST); }
      });
    }
  };
})();
