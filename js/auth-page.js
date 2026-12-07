/**
 * MIRELLE – Login / Register page controller (DEMO UI)
 * Real authentication is NOT implemented. See js/auth.js for how to connect a backend.
 */
window.Mirelle = window.Mirelle || {};
Mirelle.Pages = Mirelle.Pages || {};

Mirelle.Pages.auth = (function () {
  const U = Mirelle.Utils;
  const V = Mirelle.Validators;
  const R = V.rules;

  function showTab(name, focus = false) {
    ['login', 'register'].forEach((t) => {
      const tab = U.qs(`#tab-${t}`), panel = U.qs(`#panel-${t}`);
      const on = t === name;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      panel.hidden = !on;
    });
    if (focus) { const f = U.qs(`#panel-${name} input`); if (f) f.focus(); }
    try { window.history.replaceState(null, '', name === 'register' ? '#register' : window.location.pathname); } catch (e) { /* noop */ }
  }

  function bindTabs() {
    U.qsa('[role="tab"]').forEach((tab) => {
      tab.addEventListener('click', () => showTab(tab.dataset.tab, false));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const next = tab.dataset.tab === 'login' ? 'register' : 'login';
          showTab(next); U.qs(`#tab-${next}`).focus();
        }
      });
    });
    U.qsa('[data-switch-tab]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); showTab(a.dataset.switchTab, true); }));
  }

  function bindPasswordToggles() {
    U.qsa('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = U.qs(`#${btn.dataset.togglePassword}`);
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.setAttribute('aria-pressed', show);
        btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        btn.innerHTML = U.icon(show ? 'eye-off' : 'eye');
      });
    });
  }

  function renderAccount() {
    const s = Mirelle.Auth.getSession();
    U.qs('#auth-forms').hidden = !!s;
    const acct = U.qs('#account-panel');
    acct.hidden = !s;
    if (s) {
      U.qs('#account-name').textContent = s.name;
      U.qs('#account-email').textContent = s.email;
      U.qs('#account-initial').textContent = (s.name[0] || 'M').toUpperCase();
    }
  }

  function setStatus(form, msg, type) {
    const el = form.querySelector('.form-status');
    el.textContent = msg;
    el.className = `form-status${type ? ' is-' + type : ''}`;
  }

  function init() {
    bindTabs();
    bindPasswordToggles();
    renderAccount();
    showTab(window.location.hash === '#register' ? 'register' : 'login');

    const remembered = Mirelle.Auth.rememberedEmail();
    if (remembered) { U.qs('#login-email').value = remembered; U.qs('#login-remember').checked = true; }

    const loginForm = U.qs('#login-form');
    V.attach(loginForm, {
      email: V.chain(R.required('Please enter your email.'), R.email()),
      password: R.required('Please enter your password.')
    }, async (vals) => {
      const btn = loginForm.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Signing in…';
      const res = await Mirelle.Auth.login({ email: vals.email, password: vals.password, remember: vals.remember });
      btn.disabled = false; btn.textContent = 'Login';
      U.toast(`Welcome back, ${res.session.name.split(' ')[0]}. (Demo sign-in)`);
      renderAccount();
    });

    const regForm = U.qs('#register-form');
    V.attach(regForm, {
      name: V.chain(R.required('Please enter your full name.'), R.minLength(2, 'Your name looks too short.')),
      email: V.chain(R.required('Please enter your email.'), R.email()),
      password: R.password(),
      confirm: V.chain(R.required('Please confirm your password.'), R.matches('password', 'Passwords do not match.')),
      terms: (v) => (v ? '' : 'Please acknowledge the demo notice to continue.')
    }, async (vals) => {
      const btn = regForm.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Creating…';
      const res = await Mirelle.Auth.register({ name: vals.name, email: vals.email, password: vals.password });
      btn.disabled = false; btn.textContent = 'Create Account';
      U.toast(`Welcome to MIRELLE, ${res.session.name.split(' ')[0]}. (Demo account)`);
      regForm.reset();
      renderAccount();
    });

    U.qs('#logout-btn').addEventListener('click', async () => {
      await Mirelle.Auth.logout();
      U.toast('You have been signed out of the demo.', 'info');
      renderAccount();
      showTab('login');
    });
  }

  return { init };
})();
