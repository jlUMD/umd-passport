// ================= GAME + EXTRA BADGE TYPES =================
// Loaded BEFORE script.js. script.js looks things up in EXTRA_BUILDERS by badge type.

// ---------- settings you can change ----------
const GAME = {
  flappyTarget: 15,        // points needed for the Flappy Turtle badge
  spinWinChance: 0.10,     // 10% chance of landing on the badge
  logoEmail: '',           // put the real email address here later, e.g. 'you@umd.edu'
};

// the 9 non-badge slices on the wheel (placeholders for future rewards)
const SPIN_PLACEHOLDERS = [
  'Free sticker', 'Try again', 'Coffee coupon', 'Bonus spin', 'Trivia question',
  'Mystery reward', 'Swag (soon)', 'Shoutout', 'Next time!'
];

const EXTRA_BUILDERS = {
  'game-flappy': buildFlappyAction,
  'spinner': buildSpinAction,
  'logo-upload': buildLogoAction,
  'form': buildFormAction,            // photos + optional text / dropdown (hot spot badges)
  'attendance': buildAttendanceAction // pick a game, enter the final score, then add photos
};

// ---------- small helper ----------
function makeOverlayButton(label) {
  const b = document.createElement('button');
  b.className = 'badge-btn';
  b.textContent = label;
  return b;
}

// ---------- shared overlay (one window reused by both games) ----------
const gameOverlay = document.createElement('div');
gameOverlay.className = 'game-overlay';
gameOverlay.setAttribute('aria-hidden', 'true');
const gameBox = document.createElement('div');
gameBox.className = 'game-box';
gameBox.setAttribute('role', 'dialog');
gameBox.setAttribute('aria-modal', 'true');
const gameTitle = document.createElement('h3');
const gameClose = document.createElement('button');
gameClose.className = 'game-close';
gameClose.textContent = '×';
gameClose.setAttribute('aria-label', 'Close');
const gameBody = document.createElement('div');
gameBody.className = 'game-body';
gameBox.append(gameClose, gameTitle, gameBody);
gameOverlay.appendChild(gameBox);
document.body.appendChild(gameOverlay);

let activeGame = null;   // { onClose() } for whatever is open

function openOverlay(title, onClose) {
  gameTitle.textContent = title;
  gameBody.textContent = '';
  activeGame = { onClose };
  gameOverlay.classList.add('show');
  gameOverlay.setAttribute('aria-hidden', 'false');
  gameBox.setAttribute('aria-label', title);
}

function closeOverlay() {
  if (activeGame && activeGame.onClose) activeGame.onClose();
  activeGame = null;
  gameOverlay.classList.remove('show');
  gameOverlay.setAttribute('aria-hidden', 'true');
  gameBody.textContent = '';
}

gameClose.addEventListener('click', closeOverlay);
gameOverlay.addEventListener('click', e => { if (e.target === gameOverlay) closeOverlay(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && activeGame) closeOverlay();
});

// =====================================================================
//  1. FLAPPY TURTLE
// =====================================================================
function buildFlappyAction(badge, actions, status) {
  const play = makeOverlayButton('Play Flappy Turtle');
  play.addEventListener('click', () => startFlappy(badge, status));
  actions.appendChild(play);
}

function startFlappy(badge, status) {
  const W = 320, H = 480, GROUND = 440;
  const PIPE_W = 52, GAP = 140, PIPE_SPACING = 190, SPEED = 130;
  const GRAVITY = 1500, FLAP = -430, R = 14, BX = 80;

  openOverlay('Flappy Turtle', () => { running = false; cancelAnimationFrame(raf); });

  const info = document.createElement('p');
  info.className = 'game-info';
  info.textContent = `Score ${GAME.flappyTarget} to earn the badge. Tap, click or press Space to flap.`;

  const canvas = document.createElement('canvas');
  canvas.className = 'game-canvas';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  gameBody.append(info, canvas);

  let running = true, raf = 0, last = 0;
  const s = GAME.flappy = { state: 'ready', y: 220, vy: 0, pipes: [], score: 0, nextX: 0 };

  function reset() {
    s.state = 'ready'; s.y = 220; s.vy = 0; s.score = 0; s.pipes = [];
    s.nextX = W + 60;
    while (s.nextX < W + 60 + PIPE_SPACING * 3) addPipe();
  }
  function addPipe() {
    const top = 60 + Math.random() * (GROUND - GAP - 120);
    s.pipes.push({ x: s.nextX, top, scored: false });
    s.nextX += PIPE_SPACING;
  }

  function flap() {
    if (!running) return;
    if (s.state === 'over') { reset(); return; }
    if (s.state === 'ready') s.state = 'playing';
    s.vy = FLAP;
  }
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); flap(); });
  function onKey(e) {
    if (!activeGame) return;
    if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); flap(); }
  }
  document.addEventListener('keydown', onKey);
  const oldClose = activeGame.onClose;
  activeGame.onClose = () => { oldClose(); document.removeEventListener('keydown', onKey); };

  function step(dt) {
    if (s.state === 'ready') {                       // gentle bobbing
      s.y = 220 + Math.sin(performance.now() / 250) * 6;
      return;
    }
    if (s.state === 'over') return;

    s.vy += GRAVITY * dt;
    s.y += s.vy * dt;
    s.pipes.forEach(p => p.x -= SPEED * dt);
    s.nextX -= SPEED * dt;
    while (s.pipes.length && s.pipes[0].x < -PIPE_W) s.pipes.shift();
    while (s.nextX < W + PIPE_SPACING) addPipe();

    // scoring
    s.pipes.forEach(p => {
      if (!p.scored && p.x + PIPE_W < BX - R) {
        p.scored = true;
        s.score++;
        if (s.score >= GAME.flappyTarget) win();
      }
    });

    // collisions
    if (s.y + R > GROUND || s.y - R < 0) s.state = 'over';
    s.pipes.forEach(p => {
      const hitX = BX + R > p.x && BX - R < p.x + PIPE_W;
      const hitY = s.y - R < p.top || s.y + R > p.top + GAP;
      if (hitX && hitY) s.state = 'over';
    });
  }

  function win() {
    if (!running) return;
    s.state = 'won';
    running = false;
    cancelAnimationFrame(raf);
    draw();
    setTimeout(() => {
      closeOverlay();
      award(badge);
    }, 500);
  }

  function draw() {
    // sky
    ctx.fillStyle = '#9fd8f5';
    ctx.fillRect(0, 0, W, H);
    // pipes (UMD red with gold caps)
    s.pipes.forEach(p => {
      ctx.fillStyle = '#b8122a';
      ctx.fillRect(p.x, 0, PIPE_W, p.top);
      ctx.fillRect(p.x, p.top + GAP, PIPE_W, GROUND - p.top - GAP);
      ctx.fillStyle = '#ffd200';
      ctx.fillRect(p.x - 4, p.top - 16, PIPE_W + 8, 16);
      ctx.fillRect(p.x - 4, p.top + GAP, PIPE_W + 8, 16);
    });
    // ground
    ctx.fillStyle = '#7a5c2e';
    ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = '#4c9a3a';
    ctx.fillRect(0, GROUND, W, 10);
    drawTurtle();
    // score
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#1c1c1e';
    ctx.lineWidth = 4;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const label = `${s.score} / ${GAME.flappyTarget}`;
    ctx.strokeText(label, W / 2, 56);
    ctx.fillText(label, W / 2, 56);

    if (s.state === 'ready' || s.state === 'over') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(40, 170, W - 80, 110);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(s.state === 'ready' ? 'Tap to start' : 'Game over', W / 2, 212);
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillText(s.state === 'ready' ? 'Fly through the gaps' : `Score ${s.score}. Tap to retry`, W / 2, 245);
    }
  }

  function drawTurtle() {
    ctx.save();
    ctx.translate(BX, s.y);
    ctx.rotate(Math.max(-0.5, Math.min(1.1, s.vy / 700)));
    // flipper
    ctx.fillStyle = '#6aa84f';
    ctx.beginPath(); ctx.ellipse(-4, 8, 9, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    // head
    ctx.beginPath(); ctx.arc(14, -3, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1c1e';
    ctx.beginPath(); ctx.arc(17, -5, 2, 0, Math.PI * 2); ctx.fill();
    // shell
    ctx.fillStyle = '#ffd200';
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8122a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(0, -9); ctx.lineTo(0, 9); ctx.stroke();
    // tiny wings
    const flapUp = s.vy < 0;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(-6, flapUp ? -14 : -9, 9, 4, flapUp ? -0.6 : -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function loop(t) {
    if (!running) return;
    const dt = Math.min(0.033, (t - (last || t)) / 1000);
    last = t;
    step(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }

  reset();
  raf = requestAnimationFrame(loop);
}

// =====================================================================
//  2. SPIN FOR BADGE
// =====================================================================
function buildSpinAction(badge, actions, status) {
  const open = makeOverlayButton('Open the wheel');
  open.addEventListener('click', () => startSpinner(badge));
  actions.appendChild(open);
}

function startSpinner(badge) {
  openOverlay('Spin for Badge', null);

  // 10 slices: slice 0 is the badge, the other 9 are placeholders
  const SLICES = [{ label: badge.name, win: true }]
    .concat(SPIN_PLACEHOLDERS.map(l => ({ label: l, win: false })));
  const N = SLICES.length, SLICE_DEG = 360 / N, SIZE = 300;

  const info = document.createElement('p');
  info.className = 'game-info';
  info.textContent = `${Math.round(GAME.spinWinChance * 100)}% chance to win the badge. Other prizes are placeholders for now.`;

  const stage = document.createElement('div');
  stage.className = 'wheel-stage';
  const pointer = document.createElement('div');
  pointer.className = 'wheel-pointer';

  const canvas = document.createElement('canvas');
  canvas.className = 'wheel';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = SIZE * dpr; canvas.height = SIZE * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  // draw the wheel once; slice i covers angles [i*SLICE_DEG, (i+1)*SLICE_DEG) clockwise from the top
  const c = SIZE / 2;
  SLICES.forEach((sl, i) => {
    const a0 = (i * SLICE_DEG - 90) * Math.PI / 180;
    const a1 = ((i + 1) * SLICE_DEG - 90) * Math.PI / 180;
    ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, c - 4, a0, a1); ctx.closePath();
    ctx.fillStyle = sl.win ? '#ffd200' : (i % 2 ? '#b8122a' : '#7a0f20');
    ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();

    ctx.save();
    ctx.translate(c, c);
    ctx.rotate((a0 + a1) / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = sl.win ? '#7a0f20' : '#fff';
    ctx.font = (sl.win ? 'bold 13px' : '12px') + ' system-ui, sans-serif';
    ctx.fillText(sl.win ? '★ BADGE' : sl.label, c - 14, 4);
    ctx.restore();
  });
  ctx.beginPath(); ctx.arc(c, c, 16, 0, Math.PI * 2);
  ctx.fillStyle = '#fff'; ctx.fill();

  stage.append(canvas, pointer);

  const result = document.createElement('p');
  result.className = 'game-result';
  result.setAttribute('aria-live', 'polite');
  const spin = makeOverlayButton('Spin!');

  let rotation = 0, spinning = false;

  spin.addEventListener('click', () => {
    if (spinning) return;
    spinning = true;
    spin.disabled = true;
    result.textContent = '';

    // decide the outcome FIRST, then rotate the wheel so it lands there
    const win = Math.random() < GAME.spinWinChance;
    const index = win ? 0 : 1 + Math.floor(Math.random() * (N - 1));
    const target = index * SLICE_DEG + SLICE_DEG * (0.15 + Math.random() * 0.7);   // angle on the wheel under the pointer
    const needed = ((360 - target) - (rotation % 360) + 360) % 360;
    rotation += 360 * 5 + needed;
    canvas.style.transform = `rotate(${rotation}deg)`;

    setTimeout(() => {
      spinning = false;
      if (win) {
        result.textContent = 'You landed on the badge!';
        setTimeout(() => { closeOverlay(); award(badge); }, 700);
      } else {
        result.textContent = `You landed on: ${SLICES[index].label}. Spin again!`;
        spin.disabled = false;
      }
    }, 4200);
  });

  gameBody.append(info, stage, result, spin);
}

// =====================================================================
//  3. LOGO SUBMISSION
// =====================================================================
function buildLogoAction(badge, actions, status) {
  buildPhotoAction(badge, actions, status);   // reuses the image picker + preview + submit button

  const note = document.createElement('p');
  note.className = 'logo-note';
  note.append('Then email the same screenshot to: ');
  if (GAME.logoEmail && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(GAME.logoEmail)) {
    const a = document.createElement('a');
    a.href = 'mailto:' + GAME.logoEmail;
    a.textContent = GAME.logoEmail;
    note.appendChild(a);
  } else {
    const soon = document.createElement('em');
    soon.textContent = '(email address coming soon)';
    note.appendChild(soon);
  }
  actions.appendChild(note);
}

// =====================================================================
//  4. FORM BADGES (TerpZone, Esports Center, Maryland Dairy)
//  Each badge describes its form in script.js:
//    form: { photos: ['label', ...], text: {label, placeholder}, select: {label, options: [...]}, note: '...' }
// =====================================================================
function makeRow(labelText, control) {
  const row = document.createElement('label');
  row.className = 'form-row';
  const span = document.createElement('span');
  span.textContent = labelText;
  row.append(span, control);
  return row;
}

function makeImageInput(multiple) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.multiple = !!multiple;
  return input;
}

// true when every picked file is an image (and at least `min` were picked)
function imagesOk(input, min) {
  const files = Array.from(input.files || []);
  return files.length >= min && files.every(f => f.type.startsWith('image/'));
}

// small preview pictures under a file picker
function showThumbs(input, box) {
  box.textContent = '';
  Array.from(input.files || []).slice(0, 6).forEach(f => {
    if (!f.type.startsWith('image/')) return;
    const img = document.createElement('img');
    img.className = 'thumb';
    img.alt = '';
    img.src = URL.createObjectURL(f);
    box.appendChild(img);
  });
}

function buildFormAction(badge, actions, status) {
  const f = badge.form;
  const wrap = document.createElement('div');
  wrap.className = 'badge-form';

  if (f.note) {
    const note = document.createElement('p');
    note.className = 'form-note';
    note.textContent = f.note;
    wrap.appendChild(note);
  }

  const photoInputs = (f.photos || []).map(label => {
    const input = makeImageInput(false);
    const thumbs = document.createElement('div');
    thumbs.className = 'thumbs';
    input.addEventListener('change', () => { showThumbs(input, thumbs); check(); });
    wrap.append(makeRow(label, input), thumbs);
    return input;
  });

  let textInput = null;
  if (f.text) {
    textInput = document.createElement('input');
    textInput.type = 'text';
    textInput.maxLength = 40;
    textInput.placeholder = f.text.placeholder || '';
    textInput.addEventListener('input', check);
    wrap.appendChild(makeRow(f.text.label, textInput));
  }

  let selectInput = null;
  if (f.select) {
    selectInput = document.createElement('select');
    const first = document.createElement('option');
    first.value = '';
    first.textContent = 'Choose...';
    selectInput.appendChild(first);
    f.select.options.forEach(opt => {
      const o = document.createElement('option');
      o.value = opt;
      o.textContent = opt;
      selectInput.appendChild(o);
    });
    selectInput.addEventListener('change', check);
    wrap.appendChild(makeRow(f.select.label, selectInput));
  }

  const submit = makeOverlayButton('Submit');
  submit.disabled = true;

  function check() {
    const ok = photoInputs.every(i => imagesOk(i, 1)) &&
               (!textInput || textInput.value.trim().length > 0) &&
               (!selectInput || f.select.options.includes(selectInput.value));
    submit.disabled = !ok;
  }

  submit.addEventListener('click', () => {
    const bits = [];
    if (textInput) bits.push(textInput.value.trim().slice(0, 40));
    if (selectInput) bits.push(selectInput.value);
    award(badge, bits.join(' - '));      // honor system: we assume the receipt and photos are real
  });

  wrap.appendChild(submit);
  actions.appendChild(wrap);
}

// =====================================================================
//  5. ATTENDANCE BADGES (football, basketball, other sports)
//  badge.games = [{ label: 'vs. College One', us: 28, them: 14 }, ...]   <- change these each season
//  Step 1: pick the game and type the final score. Step 2 (only if the score is right): add photos.
// =====================================================================
function makeScoreInput(placeholder) {
  const input = document.createElement('input');
  input.type = 'number';
  input.min = '0';
  input.max = '300';
  input.step = '1';
  input.inputMode = 'numeric';
  input.placeholder = placeholder;
  input.className = 'score-input';
  return input;
}

function buildAttendanceAction(badge, actions, status) {
  const wrap = document.createElement('div');
  wrap.className = 'badge-form';

  // ----- step 1: game + score -----
  const gameSelect = document.createElement('select');
  const first = document.createElement('option');
  first.value = '';
  first.textContent = 'Choose a game...';
  gameSelect.appendChild(first);
  badge.games.forEach((g, i) => {
    const o = document.createElement('option');
    o.value = String(i);
    o.textContent = g.label;
    gameSelect.appendChild(o);
  });

  const usIn = makeScoreInput('Maryland');
  const themIn = makeScoreInput('Opponent');
  const scoreBox = document.createElement('div');
  scoreBox.className = 'score-box';
  scoreBox.append(usIn, document.createTextNode(' \u2013 '), themIn);

  const checkBtn = makeOverlayButton('Check score');

  // ----- step 2: photos (hidden until the score is right) -----
  const step2 = document.createElement('div');
  step2.className = 'badge-form step2';
  step2.hidden = true;
  const photoIn = makeImageInput(true);
  const thumbs = document.createElement('div');
  thumbs.className = 'thumbs';
  const submit = makeOverlayButton('Submit photos');
  submit.disabled = true;
  photoIn.addEventListener('change', () => {
    showThumbs(photoIn, thumbs);
    submit.disabled = !imagesOk(photoIn, 1);
  });
  const step2Note = document.createElement('p');
  step2Note.className = 'form-note';
  step2Note.textContent = 'Score confirmed! Add one or more pictures from the game.';
  step2.append(step2Note, makeRow('Your pictures', photoIn), thumbs, submit);

  let chosen = null, finalScore = '';

  checkBtn.addEventListener('click', () => {
    const game = badge.games[Number(gameSelect.value)];
    const us = Number(usIn.value), them = Number(themIn.value);
    if (!game || gameSelect.value === '') { status.textContent = 'Choose which game you attended.'; return; }
    if (usIn.value === '' || themIn.value === '' ||
        !Number.isInteger(us) || !Number.isInteger(them) || us < 0 || them < 0 || us > 300 || them > 300) {
      status.textContent = 'Enter both scores as whole numbers.';
      return;
    }
    if (us === game.us && them === game.them) {
      chosen = game;
      finalScore = us + '-' + them;
      status.textContent = '';
      [gameSelect, usIn, themIn, checkBtn].forEach(el => el.disabled = true);
      step2.hidden = false;
    } else {
      status.textContent = "That score doesn't match. Check the final score and try again.";
    }
  });

  submit.addEventListener('click', () => {
    if (!chosen || !imagesOk(photoIn, 1)) return;
    award(badge, chosen.label + ' (' + finalScore + ')');
  });

  wrap.append(
    makeRow('Game', gameSelect),
    makeRow('Final score (Maryland - Opponent)', scoreBox),
    checkBtn, step2
  );
  actions.appendChild(wrap);
}
