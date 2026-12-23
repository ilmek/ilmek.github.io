(() => {
  // The hero puzzle: 3 x 4 tiles of one photo. Drag a tile, or tap two, to swap them; joined neighbours lose their border.
  const box = document.getElementById('try'), board = box.querySelector('.board'), msg = box.querySelector('.try-msg'), count = box.querySelector('.count');
  const COLS = 3, ROWS = 4, N = COLS * ROWS, hint = msg.textContent, d = box.dataset;
  let order = [7, 3, 10, 0, 8, 5, 2, 11, 4, 9, 6, 1], moves = 0, picked = null, drag = null;

  const pieces = order.map((_, pos) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'piece';
    b.addEventListener('pointerdown', e => {
      if (solved() || e.button) return;
      drag = { pos, x: e.clientX, y: e.clientY, moved: false };
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener('pointermove', e => {
      if (!drag || drag.pos !== pos) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      drag.moved = true; b.classList.add('drag'); b.style.transform = `translate(${dx}px,${dy}px) scale(1.05)`;
    });
    b.addEventListener('pointerup', e => {
      if (!drag || drag.pos !== pos) return;
      const { moved } = drag; stop();
      if (!moved) return;                       // a tap: the click handler below takes it
      const r = board.getBoundingClientRect(), c = Math.floor((e.clientX - r.left) / r.width * COLS), w = Math.floor((e.clientY - r.top) / r.height * ROWS);
      b.dataset.dragged = '1';
      setTimeout(() => delete b.dataset.dragged);
      if (c >= 0 && c < COLS && w >= 0 && w < ROWS) swap(pos, w * COLS + c);
    });
    b.addEventListener('pointercancel', stop);
    b.addEventListener('click', () => {
      if (solved() || b.dataset.dragged) return;
      if (picked === null) { picked = pos; draw(); } else { const a = picked; picked = null; swap(a, pos); }
    });
    function stop() { drag = null; b.classList.remove('drag'); b.style.transform = ''; }
    board.append(b);
    return b;
  });

  const solved = () => order.every((t, i) => t === i);
  function swap(a, b) {
    if (a !== b) { [order[a], order[b]] = [order[b], order[a]]; moves++; }
    picked = null; draw();
  }
  function draw() {
    const joined = (p, q, dc, dr) => order[q] === order[p] + dc + dr * COLS && (dc === 0 || Math.floor(order[p] / COLS) === Math.floor(order[q] / COLS));
    pieces.forEach((b, p) => {
      const t = order[p], c = p % COLS, r = Math.floor(p / COLS);
      b.style.backgroundPosition = `${t % COLS / (COLS - 1) * 100}% ${Math.floor(t / COLS) / (ROWS - 1) * 100}%`;
      const edge = on => on ? '0' : '1.5px';
      b.style.setProperty('--e', [r > 0 && joined(p - COLS, p, 0, 1), c < COLS - 1 && joined(p, p + 1, 1, 0), r < ROWS - 1 && joined(p, p + COLS, 0, 1), c > 0 && joined(p - 1, p, 1, 0)].map(edge).join(' '));
      b.classList.toggle('pick', picked === p);
      b.setAttribute('aria-label', `${d.tile} ${t + 1}, ${d.row} ${r + 1}, ${d.col} ${c + 1}`);
    });
    const done = solved();
    board.classList.toggle('done', done);
    msg.textContent = done ? d.won : hint;
    count.textContent = moves;
  }
  document.getElementById('solve').addEventListener('click', () => { order = order.map((_, i) => i); picked = null; draw(); });
  document.getElementById('again').addEventListener('click', () => {
    do { for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } } while (order.some((t, i) => t === i));
    moves = 0; picked = null; draw();
  });
  draw();

  const steps = [...document.querySelectorAll('.step')], shot = document.getElementById('stepShot');
  steps.forEach(b => {
    const pick = () => {
      steps.forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); shot.src = b.dataset.shot; shot.alt = b.dataset.alt;
    };
    b.addEventListener('click', pick); b.addEventListener('mouseenter', pick); b.addEventListener('focus', pick);
    new Image().src = b.dataset.shot;
  });

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
})();
