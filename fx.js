// Small finishing touches: numbers that count up, and a light tap of the phone's
// vibration when a set is ticked off. Both stay off when the phone asks for reduced motion.
(function () {
  'use strict';
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.FX = {
    countUp: function (root) {
      (root || document).querySelectorAll('[data-count]').forEach(function (el) {
        const to = +el.dataset.count, suffix = el.dataset.suffix || '';
        const fmt = function (v) { return Math.round(v).toLocaleString('en-US') + suffix; };
        if (calm || !isFinite(to)) { el.textContent = fmt(to); return; }
        const t0 = performance.now(), dur = 1200;
        (function step(t) {
          const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
          el.textContent = fmt(to * e);
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    },
    buzz: function (ms) { if (!calm && navigator.vibrate) try { navigator.vibrate(ms || 8); } catch (e) {} }
  };
})();
