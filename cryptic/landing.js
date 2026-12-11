// Landing behaviour: the try-a-clue card, the how-it-works screenshot switcher and scroll reveals.
// Page text comes from window.TRY, so the English and Turkish pages share this file.
(() => {
  const T = window.TRY, card = document.getElementById('try');
  if (card) {
    const $ = s => card.querySelector(s);
    const words = [...card.querySelectorAll('.w')], bars = [...card.querySelectorAll('.bars span')];
    const boxes = $('.boxes'), tiles = $('.tiles'), tags = $('.tags'), title = $('.prompt b'), text = $('.prompt span');
    const foot = $('.solved'), show = $('#show'), again = $('#again');
    let step = 0, typed = '';

    const say = (b, s) => { title.textContent = b; text.textContent = s; };
    const tag = (cls, label) => { const t = document.createElement('span'); t.className = 'tag ' + cls; t.textContent = label; tags.append(t); };
    const paint = () => bars.forEach((b, i) => b.classList.toggle('on', i < Math.min(step + 1, 3)));
    const fill = () => [...boxes.children].forEach((b, i) => b.textContent = typed[i] || '');

    function reset() {
      step = 0; typed = ''; tags.innerHTML = ''; tiles.innerHTML = ''; foot.textContent = '';
      words.forEach(w => w.classList.remove('def', 'sig'));
      boxes.classList.remove('done'); fill(); paint(); say(...T.steps[0]);
      show.hidden = false;
    }
    function toSignal() {
      words.filter(w => w.dataset.role === 'def').forEach(w => w.classList.add('def'));
      tag('d', T.def); step = 1; paint(); say(...T.steps[1]);
    }
    function toBuild() {
      words.find(w => w.dataset.role === 'sig').classList.add('sig');
      tag('s', T.sig); step = 2; paint(); say(...T.steps[2]);
      for (const ch of T.fodder) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'tile'; b.textContent = ch; b.setAttribute('aria-label', ch);
        b.addEventListener('click', () => press(b));
        tiles.append(b);
      }
    }
    function press(b) {
      if (step !== 2 || typed.length >= T.answer.length) return;
      typed += b.textContent; b.disabled = true; fill();
      if (typed.length < T.answer.length) return;
      if (typed === T.answer) return solve();
      say(...T.wrong);
      setTimeout(() => { typed = ''; fill(); tiles.querySelectorAll('.tile').forEach(t => t.disabled = false); say(...T.steps[2]); }, 900);
    }
    function solve() {
      step = 3; typed = T.answer; fill(); boxes.classList.add('done');
      tiles.querySelectorAll('.tile').forEach(t => t.disabled = true);
      say(...T.done); foot.textContent = T.solved; show.hidden = true;
    }
    words.forEach(w => w.addEventListener('click', () => {
      const r = w.dataset.role;
      if (step === 0 && r === 'def') return toSignal();
      if (step === 1 && r === 'sig') return toBuild();
      if (step < 2) { w.classList.remove('no'); void w.offsetWidth; w.classList.add('no'); say(...T.miss[step]); }
    }));
    show.addEventListener('click', () => step === 0 ? toSignal() : step === 1 ? toBuild() : solve());
    again.addEventListener('click', reset);
    reset();
  }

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
