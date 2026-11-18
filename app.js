// ================= APP SHELL: navigation, home page, dummy buttons =================
(function () {
  const pages = {
    home: document.getElementById('page-home'),
    badges: document.getElementById('page-badges'),
    social: document.getElementById('page-social'),
    profile: document.getElementById('page-profile'),
  };
  const navItems = document.querySelectorAll('.nav-item[data-nav]');

  // ---------- switching pages ----------
  function showPage(name, opts) {
    if (!pages[name]) name = 'home';
    Object.keys(pages).forEach(k => pages[k].classList.toggle('active', k === name));
    navItems.forEach(b => b.classList.toggle('active', b.dataset.nav === name));
    if (!opts || !opts.keepScroll) window.scrollTo(0, 0);
    if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  }

  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', e => { e.preventDefault(); showPage(el.dataset.nav); });
  });

  // Explore is a placeholder: clicking does nothing
  document.getElementById('nav-explore').addEventListener('click', e => e.preventDefault());

  // ---------- little pop-up message for placeholder buttons ----------
  const toast = document.getElementById('toast');
  let toastTimer = 0;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  document.querySelectorAll('[data-demo]').forEach(el => {
    el.addEventListener('click', () => showToast(el.dataset.demo));
  });

  // ---------- "Go to Badge" on the recommended cards ----------
  document.querySelectorAll('[data-goto-badge]').forEach(el => {
    el.addEventListener('click', () => {
      showPage('badges');
      showUnowned(true);
      const card = document.getElementById('card-' + el.dataset.gotoBadge);
      if (!card) { showToast('No badge for this one yet.'); return; }
      const details = card.closest('details');
      if (details) details.open = true;
      setTimeout(() => {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.remove('flash');
        void card.offsetWidth;
        card.classList.add('flash');
      }, 60);
    });
  });

  // ---------- Owned / Unowned switch ----------
  const tabUnowned = document.getElementById('tab-unowned');
  const tabOwned = document.getElementById('tab-owned');
  const panelUnowned = document.getElementById('badges-unowned');
  const panelOwned = document.getElementById('badges-owned');

  function showUnowned(yes) {
    tabUnowned.classList.toggle('selected', yes);
    tabOwned.classList.toggle('selected', !yes);
    tabUnowned.setAttribute('aria-selected', String(yes));
    tabOwned.setAttribute('aria-selected', String(!yes));
    panelUnowned.hidden = !yes;
    panelOwned.hidden = yes;
  }
  tabUnowned.addEventListener('click', () => showUnowned(true));
  tabOwned.addEventListener('click', () => showUnowned(false));

  // ---------- social: likes + leaderboard jump ----------
  document.querySelectorAll('.like').forEach(btn => {
    const num = btn.querySelector('b');
    const base = Number(btn.dataset.count);
    btn.addEventListener('click', () => {
      const on = btn.classList.toggle('liked');
      num.textContent = base + (on ? 1 : 0);
    });
  });
  document.getElementById('goto-leaderboard').addEventListener('click', () => {
    const lb = document.getElementById('leaderboard');
    lb.scrollIntoView({ behavior: 'smooth', block: 'center' });
    lb.classList.remove('flash');
    void lb.offsetWidth;
    lb.classList.add('flash');
  });

  // ---------- home: "Your Passport" card ----------
  const homeCount = document.getElementById('home-count');
  const homeBar = document.getElementById('home-bar');
  const homeCircles = document.getElementById('home-circles');
  const CIRCLE_SLOTS = 5;

  // script.js calls this every time a badge is earned
  window.onBadgesChanged = function () {
    const got = getEarnedBadges();
    const total = BADGES.length;
    homeCount.textContent = got.length + ' / ' + total + ' Badges Earned';
    homeBar.style.width = (total ? (got.length / total) * 100 : 0) + '%';

    homeCircles.textContent = '';
    for (let i = 0; i < CIRCLE_SLOTS; i++) {
      const item = document.createElement('div');
      item.className = 'circle-item';
      if (got[i]) {
        const img = document.createElement('img');
        img.src = got[i].image;
        img.alt = '';
        const label = document.createElement('div');
        label.textContent = got[i].name;
        item.append(img, label);
      } else {
        const q = document.createElement('div');
        q.className = 'q';
        q.textContent = '?';
        item.appendChild(q);
      }
      homeCircles.appendChild(item);
    }
  };

  window.addEventListener('hashchange', () => showPage(location.hash.slice(1), { keepScroll: true }));
  window.onBadgesChanged();
  showPage(location.hash.slice(1) || 'home', { keepScroll: true });
})();
