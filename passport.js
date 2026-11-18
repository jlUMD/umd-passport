(function () {
  const openBtns = document.querySelectorAll('[data-open-passport]');
  let lastTrigger = null;
  const overlay = document.getElementById('passport-overlay');
  const closeBtn = document.getElementById('passport-close');
  const scaler = document.getElementById('booklet-scaler');
  const booklet = document.getElementById('booklet');
  const stampCount = document.getElementById('stamp-count');

  let isOpen = false;
  let busy = false;    // ignore clicks while an animation is running

  // shrink the whole booklet on small screens so both pages fit
  function fitToScreen() {
    const scale = Math.min(1, window.innerWidth / 580, (window.innerHeight - 60) / 400);
    scaler.style.setProperty('--scale', scale.toFixed(3));
    // start the drop just above the top edge of THIS screen, so you see the whole fall
    const startY = Math.round(window.innerHeight / 2 / scale + 240);
    booklet.style.setProperty('--start-y', '-' + startY + 'px');
  }

  // "3 of 6 stamps collected" on the holder page
  function updateCount() {
    const list = document.getElementById('passport-list');
    const total = list.querySelectorAll('li').length;
    const got = list.querySelectorAll('li.stamp').length;
    stampCount.textContent = got + ' of ' + total + ' stamps collected';
  }

  function openPassport(e) {
    if (busy || isOpen) return;
    lastTrigger = e && e.currentTarget ? e.currentTarget : null;
    busy = true;
    isOpen = true;
    fitToScreen();
    updateCount();

    overlay.classList.add('show');
    overlay.setAttribute('aria-hidden', 'false');
    booklet.classList.remove('exit');
    booklet.classList.add('enter');                          // 1. drops in from the top

    setTimeout(() => booklet.classList.add('open'), 1850);   // 2. cover swings open
    setTimeout(() => { busy = false; closeBtn.focus(); }, 3550);
  }

  function closePassport() {
    if (busy || !isOpen) return;
    busy = true;

    booklet.classList.remove('open');                        // 1. cover closes
    setTimeout(() => {
      booklet.classList.remove('enter');
      booklet.classList.add('exit');                         // 2. lifts away
      overlay.classList.remove('show');
    }, 1700);
    setTimeout(() => {
      booklet.classList.remove('exit');
      overlay.setAttribute('aria-hidden', 'true');
      isOpen = false;
      busy = false;
      if (lastTrigger) lastTrigger.focus();
    }, 2700);
  }

  openBtns.forEach(b => b.addEventListener('click', openPassport));
  closeBtn.addEventListener('click', closePassport);
  overlay.addEventListener('click', e => { if (e.target === overlay) closePassport(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePassport(); });
  window.addEventListener('resize', () => { if (isOpen) fitToScreen(); });
})();
