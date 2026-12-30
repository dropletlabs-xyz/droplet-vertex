/* core.js — shared math, canvas, loop and copy helpers for every figure. */
(function () {
  const VX = (window.VX = window.VX || {});

  /* ---------- vectors ---------- */
  const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
    // local (a along u, b along v, c along n) -> world
    frame: (o, f, l) => [
      o[0] + f.u[0] * l[0] + f.v[0] * l[1] + f.n[0] * l[2],
      o[1] + f.u[1] * l[0] + f.v[1] * l[1] + f.n[1] * l[2],
      o[2] + f.u[2] * l[0] + f.v[2] * l[1] + f.n[2] * l[2]
    ],
    rotY: (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; },
    rotX: (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
  };
  VX.V = V;

  VX.clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  VX.smooth = (t) => { t = VX.clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }; // minimum-jerk
  VX.ease = (t) => { t = VX.clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  VX.mix = (a, b, t) => a + (b - a) * t;
  VX.hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- canvas ---------- */
  VX.fit = function (cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(cv.clientWidth)), h = Math.max(1, Math.round(cv.clientHeight));
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  };

  /* ---------- animation loop: only while the element is near the viewport. 60 frames a second while the
     visitor scrolls or points, 30 when nobody touches the page, whatever the refresh rate of the screen ---------- */
  VX.STATIC = /[?&]static\b/.test(location.search);
  let touched = 0; const poke = () => { touched = performance.now(); };
  if (typeof addEventListener === 'function') for (const e of ['scroll', 'wheel', 'pointermove', 'pointerdown', 'touchmove', 'keydown', 'resize']) addEventListener(e, poke, { passive: true, capture: true });
  VX.frameMs = 1000 / 60;
  VX.animate = function (el, fn, opt) {
    let vis = false, id = 0, wait = 0, last = 0; const top = (opt && opt.fps) || 60;
    const tick = (ts) => {
      id = 0;
      if (!vis || document.hidden) { last = 0; return; }
      const gap = 1000 / Math.min(top, performance.now() - touched < 1500 ? 60 : 30);
      if (last && ts - last < gap - 3) { next(gap - (ts - last)); return; }
      const dt = last ? Math.min(0.06, (ts - last) / 1000) : 1 / 60;
      last = ts; VX.frameMs = gap;
      fn(dt, ts / 1000);
      if (!VX.STATIC) next(gap);
    };
    const next = (ms) => { if (ms > 12) { clearTimeout(wait); wait = setTimeout(() => { wait = 0; if (!id) id = requestAnimationFrame(tick); }, ms - 7); } else if (!id) id = requestAnimationFrame(tick); };
    const kick = () => { if (vis && !id) { clearTimeout(wait); wait = 0; id = requestAnimationFrame(tick); } };
    if (!(opt && opt.quiet)) addEventListener('scroll', () => { if (wait && VX.frameMs > 20) kick(); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { vis = es[es.length - 1].isIntersecting; kick(); }, { rootMargin: '80px 0px' }).observe(el);
    } else { vis = true; kick(); }
    document.addEventListener('visibilitychange', kick);
    return { kick, draw: () => fn(0, performance.now() / 1000) };
  };

  /* ---------- i18n access ---------- */
  VX.lang = 'en';
  VX.t = function (key, lang) {
    const src = window.VX_CONTENT[lang || VX.lang] || window.VX_CONTENT.en;
    return key.split('.').reduce((o, k) => (o == null ? o : o[k]), src);
  };
  VX.onLang = [];
})();
