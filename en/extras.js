/* Playful extras: piece-discovery tracker, keyboard shortcuts (1-8, R),
   and chalk-confetti bursts. Self-contained on purpose:
   it only uses the existing nav buttons, sections and #rotulo .sr live
   region, so the 3D core in _astro/ does not need to change. */
(() => {
  const navButtons = [...document.querySelectorAll('#piezas button[data-pieza]')];
  const pieceIds = navButtons.map(b => b.dataset.pieza);
  if (!pieceIds.length) return;

  const titleToId = new Map();
  for (const section of document.querySelectorAll('.secciones section[data-pieza]')) {
    const title = section.querySelector('h2')?.textContent.trim();
    if (title) titleToId.set(title, section.dataset.pieza);
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORE_KEY = 'extras-found-v1';
  const found = new Set();
  try {
    for (const id of JSON.parse(localStorage.getItem(STORE_KEY) || '[]')) {
      if (pieceIds.includes(id)) found.add(id);
    }
  } catch { /* private mode / file://: tracker just runs unpersisted */ }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify([...found])); } catch {} };

  // --- styles (deferred to the sketch palette in sketch.css) ---
  const style = document.createElement('style');
  style.textContent = `
    #extras-fx { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 90; }
    .extras-bar { position: fixed; right: 16px; bottom: 16px; z-index: 80; display: flex; gap: 8px; align-items: center;
      font-family: var(--serif, "Patrick Hand", cursive); color: var(--ink, #EDE6D6); }
    .extras-count { background: var(--ivory, #24211B); border: 1.5px solid var(--ink, #EDE6D6);
      border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px; padding: 7px 14px; font-size: 16px; }
    .extras-bar.complete .extras-count { border-color: var(--red-ink, #DE7A80); color: var(--red-ink, #DE7A80); }
    @media (max-width: 700px) { .extras-bar { right: 10px; bottom: 10px; } .extras-count .long { display: none; } }
  `;
  document.head.appendChild(style);

  // --- confetti (runs only while particles are alive) ---
  const fx = document.createElement('canvas');
  fx.id = 'extras-fx';
  fx.setAttribute('aria-hidden', 'true');
  document.body.appendChild(fx);
  const ctx = fx.getContext('2d');
  const COLORS = ['#EDE6D6', '#DE7A80', '#F2C14E', '#A8BFA0'];
  let particles = [], raf = null;
  const sizeFx = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  addEventListener('resize', sizeFx);
  sizeFx();

  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    particles = particles.filter(p => p.life > 0 && p.y < innerHeight + 20);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.99; p.r += p.vr; p.life -= p.decay;
      ctx.save();
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.circle) { ctx.beginPath(); ctx.arc(0, 0, p.s / 2, 0, 7); ctx.fill(); }
      else ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
      ctx.restore();
    }
    if (particles.length) raf = requestAnimationFrame(tick);
    else { ctx.clearRect(0, 0, innerWidth, innerHeight); raf = null; }
  }
  function burst(x, y, n = 60, power = 1) {
    if (reducedMotion) return;
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 10 * power,
        vy: -(Math.random() * 7 + 3) * power,
        g: 0.28 + Math.random() * 0.12,
        s: 3 + Math.random() * 5,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        life: 1, decay: 0.008 + Math.random() * 0.008,
        circle: Math.random() < 0.3,
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  // --- toolbar ---
  const bar = document.createElement('div');
  bar.className = 'extras-bar';
  bar.innerHTML = `<span class="extras-count" role="status" aria-live="polite"></span>`;
  document.body.appendChild(bar);
  const countEl = bar.querySelector('.extras-count');
  countEl.title = 'Number keys jump to a piece, R jumps to a random one';

  function render() {
    const done = found.size === pieceIds.length;
    bar.classList.toggle('complete', done);
    countEl.innerHTML = done
      ? `All ${pieceIds.length} pieces found!`
      : `<span class="long">Pieces found: </span>${found.size}/${pieceIds.length}`;
  }

  function markFound(id) {
    if (!pieceIds.includes(id) || found.has(id)) return;
    found.add(id);
    save();
    render();
    const r = countEl.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (found.size === pieceIds.length) {
      burst(x, y, 120, 1.4);
      setTimeout(() => burst(innerWidth / 2, innerHeight / 3, 100, 1.3), 160);
      setTimeout(() => burst(innerWidth * 0.25, innerHeight * 0.6, 80, 1.2), 320);
    } else {
      burst(x, y, 45, 0.8);
    }
  }

  // --- selecting pieces (3D click-through, or scroll in the no-WebGL fallback) ---
  const isLive = () => document.documentElement.classList.contains('tablero-vivo');
  function selectPiece(id) {
    const btn = navButtons.find(b => b.dataset.pieza === id);
    if (!btn) return;
    if (isLive()) btn.click();
    else {
      document.querySelector(`.secciones section[data-pieza="${id}"]`)
        ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      markFound(id);
    }
  }
  function pickRandom() {
    const pool = pieceIds.filter(id => !found.has(id));
    const choices = pool.length ? pool : pieceIds;
    selectPiece(choices[(Math.random() * choices.length) | 0]);
  }
  // Discovery: the core announces the picked piece's title in the
  // #rotulo .sr live region, whether picked on the board or via nav.
  // (Marking on nav click instead would count pieces the core's
  // single-slot queue overwrites before they ever open.)
  const sr = document.querySelector('#rotulo .sr');
  if (sr) {
    new MutationObserver(() => {
      const id = titleToId.get(sr.textContent.trim());
      if (id) markFound(id);
    }).observe(sr, { childList: true, characterData: true, subtree: true });
  }

  // --- shortcuts: 1-8 jump to a piece, R surprises ---
  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (/^[1-9]$/.test(e.key) && Number(e.key) <= pieceIds.length) selectPiece(pieceIds[Number(e.key) - 1]);
    else if (e.key === 'r' || e.key === 'R') pickRandom();
  });

  render();
})();
