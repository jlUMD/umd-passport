// ================= ACCOUNTS + SAVING (Supabase) =================
// Sign up / log in with email, username and password. Earned badges are saved to your account.

const SUPABASE_URL = 'https://aupmzajdkgzqgkmazucq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_AeN5pYaSZEmGhr7_pI7Xtw_7wIHnfln';   // public key: fine to keep in the page.
// NEVER paste a "secret" or "service_role" key into this file.

(function () {
  const $ = id => document.getElementById(id);
  const msg = $('acct-msg');
  const toastEl = $('toast');
  let toastTimer = 0;

  function say(text, ok) {
    msg.textContent = text || '';
    msg.className = 'acct-msg ' + (ok ? 'ok' : 'err');
  }
  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }
  function setNudge(show) {
    document.querySelectorAll('.login-nudge').forEach(n => { n.hidden = !show; });
  }

  // if the Supabase library could not load, the site still works; badges just are not saved
  if (!window.supabase || !window.supabase.createClient) {
    say('Accounts are unavailable right now. You can still earn badges, but they will not be saved.', false);
    $('login-form').querySelector('button[type=submit]').disabled = true;
    $('signup-form').querySelector('button[type=submit]').disabled = true;
    return;
  }

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  let user = null;
  let username = '';

  // ---------- friendly error messages ----------
  function friendly(error, fallback) {
    const m = ((error && error.message) || '').toLowerCase();
    if (m.includes('invalid login')) return 'Wrong email or password.';
    if (m.includes('not confirmed')) return 'Please confirm your email first, then log in.';
    if (m.includes('already registered') || m.includes('already been registered')) return 'That email already has an account. Try logging in.';
    if (m.includes('database error')) return 'That username is taken or not allowed. Try another one.';
    if (m.includes('rate limit') || m.includes('too many')) return 'Too many tries. Wait a minute and try again.';
    if (m.includes('password')) return 'That password is not accepted. Try a longer one.';
    return fallback || 'Something went wrong. Please try again.';
  }

  // ---------- log in / sign up tabs ----------
  const loginForm = $('login-form'), signupForm = $('signup-form');
  const tabLogin = $('tab-login'), tabSignup = $('tab-signup');
  function showForm(which) {
    const login = which === 'login';
    loginForm.hidden = !login;
    signupForm.hidden = login;
    tabLogin.classList.toggle('selected', login);
    tabSignup.classList.toggle('selected', !login);
    say('');
  }
  tabLogin.addEventListener('click', () => showForm('login'));
  tabSignup.addEventListener('click', () => showForm('signup'));

  const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
  const USER_RE = /^[A-Za-z0-9_]{3,20}$/;

  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('li-email').value.trim();
    const password = $('li-password').value;
    if (!EMAIL_RE.test(email) || !password) { say('Enter your email and password.', false); return; }
    const btn = loginForm.querySelector('button[type=submit]');
    btn.disabled = true;
    say('Logging in...', true);
    const { error } = await sb.auth.signInWithPassword({ email, password });
    btn.disabled = false;
    if (error) say(friendly(error), false);
    else { say('', true); $('li-password').value = ''; }
  });

  signupForm.addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('su-email').value.trim();
    const uname = $('su-username').value.trim();
    const password = $('su-password').value;
    if (!EMAIL_RE.test(email)) { say('Enter a valid email address.', false); return; }
    if (!USER_RE.test(uname)) { say('Username: 3 to 20 letters, numbers or underscores.', false); return; }
    if (password.length < 8 || password.length > 72) { say('Password must be 8 to 72 characters.', false); return; }
    const btn = signupForm.querySelector('button[type=submit]');
    btn.disabled = true;
    say('Creating your account...', true);
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { username: uname } } });
    btn.disabled = false;
    if (error) { say(friendly(error), false); return; }
    $('su-password').value = '';
    if (!data.session) say('Almost done! Check your email to confirm your account, then log in.', true);
    else say('', true);
  });

  $('logout-btn').addEventListener('click', async () => {
    await sb.auth.signOut();
    location.reload();      // clears everything on the page, so no one else sees your badges
  });

  // ---------- logged in / logged out screens ----------
  async function showLoggedIn(u) {
    user = u;
    username = (u.user_metadata && u.user_metadata.username) || '';
    const { data } = await sb.from('profiles').select('username').eq('id', u.id).maybeSingle();
    if (data && data.username) username = data.username;

    $('acct-out').hidden = true;
    $('acct-in').hidden = false;
    $('acct-title').textContent = 'Welcome, ' + (username || 'Terp') + '!';
    $('acct-email').textContent = u.email || '';
    const initial = $('profile-initial');
    initial.textContent = (username || u.email || '?').charAt(0).toUpperCase();
    document.querySelector('.profile-btn').classList.add('has-user');
    setNudge(false);
    await syncBadges();
  }

  function showLoggedOut() {
    user = null;
    $('acct-out').hidden = false;
    $('acct-in').hidden = true;
    $('acct-title').textContent = 'Your Profile';
    document.querySelector('.profile-btn').classList.remove('has-user');
    setNudge(true);
  }

  // ---------- saving and loading badges ----------
  async function syncBadges() {
    const { data, error } = await sb.from('earned_badges')
      .select('badge_id, detail, earned_at').order('earned_at', { ascending: true });
    if (error) { say('Could not load your saved badges.', false); return; }

    const saved = new Set(data.map(r => r.badge_id));
    // 1. badges saved on your account -> show them on the page
    data.forEach(r => applyEarnedBadge(r.badge_id, r.detail || '', new Date(r.earned_at)));
    // 2. badges you earned before logging in -> save them to your account
    const details = getEarnedDetails();
    for (const b of getEarnedBadges()) {
      if (!saved.has(b.id)) await saveRow(b.id, details[b.id] || '');
    }
    $('acct-count').textContent = getEarnedBadges().length + ' of ' + BADGES.length + ' badges earned';
  }

  async function saveRow(badgeId, detail) {
    const { error } = await sb.from('earned_badges').insert({
      user_id: user.id,
      badge_id: String(badgeId).slice(0, 40),
      detail: detail ? String(detail).slice(0, 200) : null,
    });
    if (error && error.code !== '23505') {          // 23505 = already saved, which is fine
      toast('Could not save that badge. Check your connection.');
      return false;
    }
    return true;
  }

  // script.js calls this every time a badge is earned
  window.saveEarnedBadge = async function (badgeId, detail) {
    if (!user) { toast('Log in to save your badges.'); return; }
    if (await saveRow(badgeId, detail)) {
      toast('Badge saved to your account.');
      $('acct-count').textContent = getEarnedBadges().length + ' of ' + BADGES.length + ' badges earned';
    }
  };

  // ---------- keep the screen in step with the login state ----------
  sb.auth.onAuthStateChange((event, session) => {
    // (setTimeout: Supabase asks that we do not call it again from inside this callback)
    setTimeout(() => {
      if (session && session.user) {
        if (!user || user.id !== session.user.id) showLoggedIn(session.user);
      } else if (user) {
        location.reload();
      } else {
        showLoggedOut();
      }
    }, 0);
  });
})();
