/* sheet.js — sets of small real renders. data-sheet="cover": one moment under nine conditions, drawn once.
   "views": one moment from four cameras, live. "review": takes are checked one by one, rejected takes are
   struck out and recorded again. */
(function () {
  const VX = window.VX, T = VX.set, SIM = VX.sim, box = document.querySelector('[data-sheet]');
  if (!box) return;
  const mode = box.dataset.sheet, gc = document.createElement('canvas'), S = VX.Stage(gc, { keep: true, seg: mode === 'review' ? 14 : 20, shadow: mode === 'review' ? 768 : 1024, maxCap: 1600, maxBox: 900 });
  if (!S) { document.documentElement.classList.add('no-gl'); return; }
  const SETS = ['line', 'kitchen', 'depot'], LI = ['both', 'warm', 'low'], VI = ['front', 'ego', 'top'], H = VX.hash;
  /* draws one take into a canvas of its own */
  function shoot(c, o, w, h) {
    S.begin(); const g = T.LIGHT[o.light], r = T.scene(S, { set: o.set, view: o.view, ep: o.ep, t: o.t, w: g[0], c: g[1], k: g[2], sw: o.sw || 0 }); r.f.grain = 0.05; r.f.fit = false; S.render(r.f, w, h);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.getContext('2d').drawImage(gc, 0, 0);
  }

  if (mode !== 'review') {
    const cs = Array.from(box.querySelectorAll('canvas')), cover = mode === 'cover'; let t = parseFloat(new URLSearchParams(location.search).get('st')) || 4.6, size = '';
    VX.animate(box, (dt) => {
      const k = Math.min(devicePixelRatio || 1, cover ? 1.75 : 1.5), w = Math.round(cs[0].clientWidth * k), h = Math.round(cs[0].clientHeight * k); if (w < 8) return;
      if (cover) { if (size !== (size = w + 'x' + h)) cs.forEach((c, i) => shoot(c, { set: SETS[(i / 3) | 0], light: LI[i % 3], view: 'front', ep: 0, t: 4.6 }, w, h)); return; }
      t = (t + dt * 0.75) % SIM.T; cs.forEach((c, i) => shoot(c, { set: 'kitchen', light: 'both', view: ['ego', 'front', 'side', 'top'][i], ep: 1, t }, w, h));
    }, { fps: cover ? 5 : 24, quiet: true });
    return;
  }

  const cv = box, ctx = cv.getContext('2d'); let cols, rows, tw, th, gap, W = 0, tiles = [], q = [], dpr = 1;
  const BAD = [2, 7, 9];
  function take(i, n) { return { i, n, set: SETS[(H(i * 3 + 1 + n) * 3) | 0], light: LI[(H(i * 5 + 2) * 2.35) | 0], view: VI[(H(i * 11 + 4) * 3) | 0], ep: (H(i * 13 + 5) * 3) | 0, t: n ? 4.9 : BAD.includes(i) ? 0.4 : 1.8 + 4.6 * H(i * 17 + 6 + n), sw: (H(i + n) - 0.5) * 0.6, st: 0, ready: 0, bad: BAD.includes(i) && !n }; }
  function build() {
    W = cv.clientWidth; dpr = Math.min(devicePixelRatio || 1, 1.6); const small = W < 720; gap = small ? 5 : 8; cols = small ? 3 : 6; const n = 12; rows = Math.ceil(n / cols);
    tw = (W - gap * (cols - 1)) / cols; th = tw * (small ? 0.74 : 0.70); const h = rows * th + (rows - 1) * gap; cv.style.height = h + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(h * dpr);
    const old = tiles; tiles = Array.from({ length: n }, (_, i) => (old[i] && old[i].img ? Object.assign(old[i], { ready: 1 }) : take(i, 0))); q = tiles.filter((t) => !t.img);
  }
  let head = VX.STATIC ? 8.5 : -1;
  // a grease-pencil line: two rough strokes that draw themselves
  function stroke(x0, y0, x1, y1, k, sd) { if (k <= 0) return; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const u = (i / 8) * Math.min(1, k), a = (H(sd + i) - 0.5) * th * 0.012, bow = Math.sin(u * 3.14) * th * 0.045 * (sd % 2 ? 1 : -1); const x = x0 + (x1 - x0) * u + a, y = y0 + (y1 - y0) * u + bow + a; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  function paint() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, cv.height);
    tiles.forEach((tl) => {
      const x = (tl.i % cols) * (tw + gap), y = ((tl.i / cols) | 0) * (th + gap); ctx.globalAlpha = 1; ctx.fillStyle = '#0c0c0d'; ctx.fillRect(x, y, tw, th); if (!tl.img || !tl.ready) return;
      ctx.globalAlpha = (0.42 + 0.58 * tl.st) * Math.min(1, tl.ready); ctx.drawImage(tl.img, x, y, tw, th);
      if (tl.mk > 0) { ctx.globalAlpha = 0.95 * (tl.fade == null ? 1 : tl.fade); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, th * 0.034); ctx.strokeStyle = '#FFB26B'; const m = th * 0.20; stroke(x + m * 1.5, y + m, x + tw - m * 1.4, y + th - m, tl.mk * 2, tl.i * 3 + 1); stroke(x + tw - m * 1.5, y + m * 0.9, x + m * 1.3, y + th - m * 0.9, tl.mk * 2 - 1, tl.i * 5 + 2); }
    }); ctx.globalAlpha = 1;
  }
  VX.animate(cv, (dt) => {
    if (!W || Math.abs(cv.clientWidth - W) > 1) build();
    for (let k = 0; k < (VX.STATIC ? 99 : 1) && q.length; k++) { const tl = q.shift(); if (!tl.img) tl.img = document.createElement('canvas'); shoot(tl.img, tl, Math.round(tw * dpr), Math.round(th * dpr)); tl.ready = 0.001; }
    tiles.forEach((t) => { if (t.ready && t.ready < 1) t.ready = VX.STATIC ? 1 : Math.min(1, t.ready + dt * 3); });
    if (!q.length) {
      head += dt * 2.2; tiles.forEach((tl) => {
        const d = VX.STATIC ? 1 : Math.min(1, dt * 6); if (tl.i > head) return;
        if (!tl.bad) { tl.st += (1 - tl.st) * d; if (tl.mk) { tl.fade = (tl.fade == null ? 1 : tl.fade) - dt * 1.6; if (tl.fade <= 0) tl.mk = 0; } return; }
        tl.mk = VX.STATIC ? 1 : Math.min(1, (tl.mk || 0) + dt * 1.8); tl.wait = (tl.wait || 0) + dt; if (tl.wait > 3.4) { const nt = take(tl.i, 1); nt.img = tl.img; Object.assign(tl, nt, { ready: 1, st: 0.2, wait: 0, bad: false, mk: 0 }); q.push(tl); }
      });
      if (head > tiles.length + 16) { head = -1; tiles.forEach((tl) => { if (BAD.includes(tl.i)) { Object.assign(tl, take(tl.i, 0), { img: tl.img, ready: 1 }); q.push(tl); } tl.st = 0; tl.mk = 0; tl.fade = null; }); }
    }
    paint();
  }, { fps: 30, quiet: true });
  addEventListener('resize', () => { W = 0; });
})();
