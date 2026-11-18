// ================= TURTLE SNAKE (badge game) =================
// Loaded after games.js. Guide the turtle to the cabbages; a Maryland flag trails behind for each one.

GAME.snakeTarget = 10;     // cabbages needed for the badge

EXTRA_BUILDERS['game-snake'] = function (badge, actions, status) {
  const play = makeOverlayButton('Play Turtle Snake');
  play.addEventListener('click', () => startSnake(badge));
  actions.appendChild(play);
};

// small style block for the on-screen arrow buttons (phones)
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.dpad{display:grid;grid-template-columns:repeat(3,52px);grid-template-rows:repeat(2,44px);gap:6px;justify-content:center;margin-top:10px}' +
    '.dpad button{border:none;border-radius:10px;background:#e21833;color:#fff;font-size:1.2rem;cursor:pointer;touch-action:manipulation}' +
    '.dpad button:active{background:#b8122a}' +
    '.dpad .up{grid-column:2;grid-row:1}.dpad .left{grid-column:1;grid-row:2}.dpad .down{grid-column:2;grid-row:2}.dpad .right{grid-column:3;grid-row:2}';
  document.head.appendChild(st);
})();

function startSnake(badge) {
  const N = 16, CELL = 20, SIZE = N * CELL, TICK = 140;
  let timer = 0, running = true;

  openOverlay('Turtle Snake', () => { running = false; clearInterval(timer); });

  const info = document.createElement('p');
  info.className = 'game-info';
  info.textContent = `Eat ${GAME.snakeTarget} cabbages to earn the badge. Arrow keys, WASD, swipe, or the buttons.`;

  const canvas = document.createElement('canvas');
  canvas.className = 'game-canvas';
  canvas.style.aspectRatio = '1 / 1';
  canvas.style.maxHeight = 'none';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = SIZE * dpr;
  canvas.height = SIZE * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const dpad = document.createElement('div');
  dpad.className = 'dpad';
  [['up', '▲', 0, -1], ['left', '◀', -1, 0], ['down', '▼', 0, 1], ['right', '▶', 1, 0]].forEach(([cls, label, dx, dy]) => {
    const b = document.createElement('button');
    b.className = cls;
    b.textContent = label;
    b.setAttribute('aria-label', cls);
    b.addEventListener('click', () => setDir(dx, dy));
    dpad.appendChild(b);
  });
  gameBody.append(info, canvas, dpad);

  const s = GAME.snake = { state: 'ready', snake: [], dir: { x: 1, y: 0 }, queue: [], cabbage: null, score: 0 };

  function reset() {
    s.state = 'ready';
    s.snake = [{ x: 8, y: 8 }];
    s.dir = { x: 1, y: 0 };
    s.queue = [];
    s.score = 0;
    placeCabbage();
    draw();
  }

  function placeCabbage() {
    let spot;
    do {
      spot = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
    } while (s.snake.some(p => p.x === spot.x && p.y === spot.y));
    s.cabbage = spot;
  }

  function setDir(dx, dy) {
    if (!running) return;
    if (s.state === 'over') { reset(); return; }
    const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
    if ((dx === -last.x && dy === -last.y) || (dx === last.x && dy === last.y)) {
      if (s.state === 'ready') s.state = 'playing';
      return;
    }
    if (s.queue.length < 2) s.queue.push({ x: dx, y: dy });
    if (s.state === 'ready') s.state = 'playing';
  }

  function onKey(e) {
    if (!activeGame) return;
    const map = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
                  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
    const m = map[e.key];
    if (m) { e.preventDefault(); setDir(m[0], m[1]); }
  }
  document.addEventListener('keydown', onKey);
  const oldClose = activeGame.onClose;
  activeGame.onClose = () => { oldClose(); document.removeEventListener('keydown', onKey); };

  // swipe on the canvas (a plain tap starts or restarts)
  let sx = 0, sy = 0;
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); sx = e.clientX; sy = e.clientY; });
  canvas.addEventListener('pointerup', e => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) {
      if (s.state === 'over') reset(); else if (s.state === 'ready') s.state = 'playing';
    } else if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0);
    else setDir(0, dy > 0 ? 1 : -1);
  });

  function tick() {
    if (!running || s.state !== 'playing') return;
    if (s.queue.length) s.dir = s.queue.shift();
    const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };
    const eating = head.x === s.cabbage.x && head.y === s.cabbage.y;

    const body = eating ? s.snake : s.snake.slice(0, -1);      // the tail cell frees up when not growing
    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N ||
        body.some(p => p.x === head.x && p.y === head.y)) {
      s.state = 'over';
      draw();
      return;
    }

    s.snake.unshift(head);
    if (eating) {
      s.score++;
      if (s.score >= GAME.snakeTarget) { win(); return; }
      placeCabbage();
    } else {
      s.snake.pop();
    }
    draw();
  }

  function win() {
    s.state = 'won';
    running = false;
    clearInterval(timer);
    draw();
    setTimeout(() => { closeOverlay(); award(badge); }, 500);
  }

  // ---------- drawing ----------
  function drawFlag(x, y) {                       // a tiny Maryland-style quartered flag
    const px = x * CELL + 1, py = y * CELL + 1, h = CELL / 2 - 1;
    ctx.fillStyle = '#ffd200'; ctx.fillRect(px, py, h, h);                  // top-left gold
    ctx.fillStyle = '#c8102e'; ctx.fillRect(px + h, py, h, h);              // top-right red
    ctx.fillStyle = '#ffffff'; ctx.fillRect(px, py + h, h, h);              // bottom-left white
    ctx.fillStyle = '#1c1c1e'; ctx.fillRect(px + h, py + h, h, h);          // bottom-right black
    ctx.strokeStyle = '#1c1c1e'; ctx.lineWidth = 1; ctx.strokeRect(px + 0.5, py + 0.5, CELL - 3, CELL - 3);
  }

  function drawCabbage(x, y) {
    const cx = x * CELL + CELL / 2, cy = y * CELL + CELL / 2;
    ctx.fillStyle = '#5aa844';
    ctx.beginPath(); ctx.arc(cx, cy, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9ad67d';
    ctx.beginPath(); ctx.arc(cx - 1, cy - 1, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3d7a2c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx, cy + 8); ctx.moveTo(cx - 6, cy - 3); ctx.lineTo(cx, cy); ctx.lineTo(cx + 6, cy - 3); ctx.stroke();
  }

  function drawTurtle(x, y) {
    ctx.save();
    ctx.translate(x * CELL + CELL / 2, y * CELL + CELL / 2);
    ctx.rotate(Math.atan2(s.dir.y, s.dir.x));
    ctx.fillStyle = '#6aa84f';
    ctx.beginPath(); ctx.arc(8, 0, 4.5, 0, Math.PI * 2); ctx.fill();                // head
    ctx.beginPath(); ctx.ellipse(-3, -7, 3, 2, 0, 0, Math.PI * 2); ctx.fill();      // flippers
    ctx.beginPath(); ctx.ellipse(-3, 7, 3, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd200';
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 7, 0, 0, Math.PI * 2); ctx.fill();         // shell
    ctx.strokeStyle = '#b8122a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.stroke();
    ctx.fillStyle = '#1c1c1e';
    ctx.beginPath(); ctx.arc(10, -2, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#bfe6a8' : '#b3dd9b';
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }
    drawCabbage(s.cabbage.x, s.cabbage.y);
    for (let i = s.snake.length - 1; i >= 1; i--) drawFlag(s.snake[i].x, s.snake[i].y);
    drawTurtle(s.snake[0].x, s.snake[0].y);

    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1c1c1e'; ctx.lineWidth = 4;
    ctx.font = 'bold 22px system-ui, sans-serif'; ctx.textAlign = 'left';
    const label = s.score + ' / ' + GAME.snakeTarget;
    ctx.strokeText(label, 8, 26); ctx.fillText(label, 8, 26);

    if (s.state === 'ready' || s.state === 'over') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(30, 120, SIZE - 60, 80);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(s.state === 'ready' ? 'Press an arrow to start' : 'Game over', SIZE / 2, 154);
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillText(s.state === 'ready' ? 'Eat cabbages, avoid walls and flags' : 'Score ' + s.score + '. Tap or press an arrow to retry', SIZE / 2, 180);
    }
  }

  reset();
  timer = setInterval(tick, TICK);
}
