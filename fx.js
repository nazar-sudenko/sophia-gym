// Visual effects: confetti, sparkles, hearts, tap ripples, number count-ups.
// Everything switches off when the phone asks for reduced motion.
(function () {
  'use strict';
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS = ['#A78BFA', '#7C3AED', '#C4B5FD', '#F0ABFC', '#E879F9', '#FDE68A', '#FFFFFF', '#F472B6'];
  const GOLD = ['#FDE68A', '#FACC15', '#FBBF24', '#FFF7D6', '#F59E0B'];
  let cv = null, cx = null, parts = [], running = false, dpr = 1;

  function canvas() {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.className = 'fx-canvas';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    cx = cv.getContext('2d');
    size();
    window.addEventListener('resize', size);
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  function add(p) {
    if (parts.length > 400) return;
    parts.push(Object.assign({ life: 0, max: 120, rot: rnd(0, 6.28), vr: rnd(-0.25, 0.25), g: 0.25, drag: 0.985, size: rnd(5, 9), shape: 'rect', color: pick(COLORS), wob: rnd(0, 6.28) }, p));
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function heart(s) {
    cx.beginPath();
    cx.moveTo(0, s * 0.3);
    cx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.1, 0, -s * 0.5);
    cx.bezierCurveTo(s * 0.5, -s * 1.1, s, -s * 0.4, 0, s * 0.3);
    cx.fill();
  }
  function star(s) {
    cx.beginPath();
    for (let k = 0; k < 8; k++) {
      const r = k % 2 ? s * 0.35 : s, a = k * Math.PI / 4;
      cx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    cx.closePath(); cx.fill();
  }

  function tick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(function (p) { return p.life < p.max && p.y < innerHeight + 40; });
    parts.forEach(function (p) {
      p.life++;
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
      p.wob += 0.12;
      p.x += p.vx + (p.shape === 'rect' ? Math.sin(p.wob) * 0.6 : 0);
      p.y += p.vy;
      p.rot += p.vr;
      const fade = Math.min(1, (p.max - p.life) / 25);
      cx.save();
      cx.globalAlpha = fade;
      cx.translate(p.x, p.y);
      cx.rotate(p.shape === 'heart' ? Math.sin(p.wob) * 0.3 : p.rot);
      cx.fillStyle = p.color;
      if (p.glow) { cx.shadowColor = p.color; cx.shadowBlur = 12; }
      if (p.shape === 'rect') { cx.scale(1, Math.abs(Math.cos(p.wob))); cx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); }
      else if (p.shape === 'circle') { cx.beginPath(); cx.arc(0, 0, p.size / 2, 0, 6.28); cx.fill(); }
      else if (p.shape === 'heart') heart(p.size);
      else star(p.size * (1 - p.life / p.max * 0.5));
      cx.restore();
    });
    if (parts.length) requestAnimationFrame(tick);
    else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  function centerOf(el) {
    if (!el || !el.getBoundingClientRect) return { x: innerWidth / 2, y: innerHeight / 2 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  const FX = {
    // Big explosion of confetti from a point (or an element).
    confetti: function (at, n, palette) {
      if (calm) return; canvas();
      const c = at && at.x != null ? at : centerOf(at);
      for (let k = 0; k < (n || 90); k++) {
        const a = rnd(0, 6.28), sp = rnd(4, 13);
        add({ x: c.x, y: c.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, max: rnd(90, 150), color: pick(palette || COLORS), shape: Math.random() < 0.25 ? 'circle' : Math.random() < 0.15 ? 'star' : 'rect' });
      }
    },
    // Confetti and hearts raining down over the whole screen.
    rain: function (seconds) {
      if (calm) return; canvas();
      const end = Date.now() + (seconds || 2.5) * 1000;
      (function drop() {
        for (let k = 0; k < 6; k++) add({ x: rnd(0, innerWidth), y: -20, vx: rnd(-1.5, 1.5), vy: rnd(2, 5), g: 0.06, drag: 0.995, max: 400, shape: Math.random() < 0.12 ? 'heart' : Math.random() < 0.2 ? 'star' : 'rect', size: rnd(6, 11) });
        if (Date.now() < end) setTimeout(drop, 60);
      })();
    },
    // Small sparkle pop, e.g. when a set is ticked off.
    sparkle: function (el) {
      if (calm) return; canvas();
      const c = centerOf(el);
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * 6.28 + rnd(-0.2, 0.2), sp = rnd(2.5, 6);
        add({ x: c.x, y: c.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.05, drag: 0.92, max: rnd(30, 50), shape: k % 3 ? 'star' : 'circle', size: rnd(4, 8), glow: true, color: pick(['#C4B5FD', '#F0ABFC', '#FFFFFF', '#A78BFA']) });
      }
    },
    // Hearts floating up from a point.
    hearts: function (el, n) {
      if (calm) return; canvas();
      const c = centerOf(el);
      for (let k = 0; k < (n || 14); k++) add({ x: c.x + rnd(-30, 30), y: c.y, vx: rnd(-2, 2), vy: rnd(-7, -3), g: -0.02, drag: 0.98, max: rnd(70, 110), shape: 'heart', size: rnd(7, 13), color: pick(['#F472B6', '#E879F9', '#C084FC', '#FDA4AF']) });
    },
    gold: GOLD,
    // Numbers that count up from 0.
    countUp: function (root) {
      (root || document).querySelectorAll('[data-count]').forEach(function (el) {
        const to = +el.dataset.count, suffix = el.dataset.suffix || '';
        const fmt = function (v) { return Math.round(v).toLocaleString('en-US') + suffix; };
        if (calm || !isFinite(to)) { el.textContent = fmt(to); return; }
        const t0 = performance.now(), dur = 1100;
        (function step(t) {
          const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          el.textContent = fmt(to * e);
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    },
    buzz: function (ms) { if (!calm && navigator.vibrate) try { navigator.vibrate(ms || 12); } catch (e) {} }
  };

  // Ripple of light wherever she taps a button.
  document.addEventListener('pointerdown', function (ev) {
    if (calm) return;
    const el = ev.target.closest('.btn, .chip, .start, .icon-btn, .done, nav.tabs a, a.card');
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.width = s.style.height = d + 'px';
    s.style.left = (ev.clientX - r.left - d / 2) + 'px';
    s.style.top = (ev.clientY - r.top - d / 2) + 'px';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.overflow = 'hidden';
    el.appendChild(s);
    setTimeout(function () { s.remove(); }, 650);
  }, { passive: true });

  window.FX = FX;
})();
