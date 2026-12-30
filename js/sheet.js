/* sheet.js — contact sheets made of real renders. data-mode="cover": every set under every light with every
   object. data-mode="review": takes are checked one by one, rejected takes are struck out and shot again. */
(function () {
  const VX = window.VX, T = VX.set, SIM = VX.sim, cv = document.getElementById('sheet2');
  if (!cv) return;
  const gc = document.createElement('canvas'); const S = VX.Stage(gc, { keep: true, seg: 14, shadow: 768, maxCap: 1600, maxBox: 900 });
  if (!S) { document.documentElement.classList.add('no-gl'); return; }
  const review = cv.dataset.mode === 'review', views = cv.dataset.mode === 'views', SETS = ['line', 'kitchen', 'depot'], LI = ['both', 'warm', 'low'], VI = ['front', 'ego', 'top'], H = VX.hash;
  const ctx = cv.getContext('2d'); let cols, rows, tw, th, gap, W, tiles = [], q = [], dpr = 1, time = 0, turn = false, nth = 3, now = 2.2, wasSmall = null;
  function shot(tl) {
    const w = Math.round(tw * dpr), h = Math.round(th * dpr); S.begin(); const g = T.LIGHT[tl.light], r = T.scene(S, { set: tl.set, view: tl.view, ep: tl.ep, t: tl.t, w: g[0], c: g[1], k: g[2], sw: tl.sw, solid: true });
    r.f.grain = 0.07; r.f.fit = false; S.render(r.f, w, h); if (!tl.img) tl.img = document.createElement('canvas'); tl.img.width = w; tl.img.height = h; tl.img.getContext('2d').drawImage(gc, 0, 0); tl.ready = 0.001; tl.v = (tl.v || 0) + 1;
  }
  function build() {
    W = cv.clientWidth; dpr = Math.min(devicePixelRatio || 1, 1.6); const small = W < 720; gap = small ? 5 : 8; cols = views ? (small ? 2 : 4) : review ? (small ? 4 : 8) : small ? 3 : 9; const n = views ? 4 : review ? (small ? 24 : 32) : 27; rows = Math.ceil(n / cols);
    tw = (W - gap * (cols - 1)) / cols; th = tw * (small ? 0.72 : 0.68); const h = rows * th + (rows - 1) * gap; cv.style.height = h + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(h * dpr);
    const old = tiles; tiles = Array.from({ length: n }, (_, i) => {
      if (old.length === n && old[i].img && (review || views || small === wasSmall)) return Object.assign(old[i], { ready: 1 });
      if (review) return take(i, 0); if (views) return { i, set: 'kitchen', light: 'both', view: ['ego', 'front', 'side', 'top'][i], ep: 1, t: 2.2, sw: 0, st: 1, ready: 0 };
      const c = small ? (i % 3) * 3 + (((i / 3) | 0) % 3) : i % 9, r = (i / 9) | 0; return { i, set: SETS[r], light: LI[(c / 3) | 0], view: VI[(c + r) % 3], ep: c % 3, t: 2.2 + 4.4 * H(i * 7 + 3), sw: 0, st: 1, ready: 0 };
    });
    wasSmall = small; q = tiles.filter((t) => !t.img);
  }
  const BAD = [3, 9, 14, 21, 26];
  function take(i, n) { return { i, n, set: SETS[(H(i * 3 + 1 + n) * 3) | 0], light: LI[(H(i * 5 + 2) * 2.35) | 0], view: VI[(H(i * 11 + 4) * 3) | 0], ep: (H(i * 13 + 5) * 3) | 0, t: n ? 4.9 : BAD.includes(i) ? 0.4 : 1.8 + 4.6 * H(i * 17 + 6 + n), sw: (H(i + n) - 0.5) * 0.6, st: 0, ready: 0, bad: BAD.includes(i) && !n }; }
  let head = -1, hold = 0; if (VX.STATIC) head = 19.5;
  // a grease-pencil line: two rough strokes that draw themselves
  function stroke(x0, y0, x1, y1, k, sd) { if (k <= 0) return; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const u = (i / 8) * Math.min(1, k), a = (H(sd + i) - 0.5) * th * 0.012, bow = Math.sin(u * 3.14) * th * 0.045 * (sd % 2 ? 1 : -1); const x = x0 + (x1 - x0) * u + a, y = y0 + (y1 - y0) * u + bow + a; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  function paint() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, cv.height);
    tiles.forEach((tl) => {
      const x = (tl.i % cols) * (tw + gap), y = ((tl.i / cols) | 0) * (th + gap); ctx.globalAlpha = 1; ctx.fillStyle = '#0c0c0d'; ctx.fillRect(x, y, tw, th); if (!tl.img || !tl.ready) return;
      const lit = review ? 0.26 + 0.74 * tl.st : 1; ctx.globalAlpha = lit * Math.min(1, tl.ready); ctx.drawImage(tl.img, x, y, tw, th);
      if (review && tl.mk > 0) { ctx.globalAlpha = 0.95 * (tl.fade == null ? 1 : tl.fade); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, th * 0.034); ctx.strokeStyle = '#FFB26B'; const m = th * 0.20; stroke(x + m * 1.5, y + m, x + tw - m * 1.4, y + th - m, tl.mk * 2, tl.i * 3 + 1); stroke(x + tw - m * 1.5, y + m * 0.9, x + m * 1.3, y + th - m * 0.9, tl.mk * 2 - 1, tl.i * 5 + 2); }
    }); ctx.globalAlpha = 1;
  }
  let was = ''; const dirty = () => { if (review || views || VX.STATIC) return true; const k = tiles.map((t) => (t.ready || 0).toFixed(2) + (t.v || 0)).join() + W, d = k !== was; was = k; return d; };
  VX.animate(cv, (dt) => {
    time += dt; if (!W || Math.abs(cv.clientWidth - W) > 1) build();
    for (let k = 0; k < (VX.STATIC ? 99 : 1) && q.length; k++) shot(q.shift());
    tiles.forEach((t) => { if (t.ready && t.ready < 1) t.ready = VX.STATIC ? 1 : Math.min(1, t.ready + dt * 3); });
    if (review && !q.length) {
      head += dt * 3.4; tiles.forEach((tl) => {
        const d = VX.STATIC ? 1 : Math.min(1, dt * 6); if (tl.i > head) return;
        if (!tl.bad) { tl.st += (1 - tl.st) * d; if (tl.mk) { tl.fade = (tl.fade == null ? 1 : tl.fade) - dt * 1.6; if (tl.fade <= 0) tl.mk = 0; } return; }
        tl.mk = VX.STATIC ? 1 : Math.min(1, (tl.mk || 0) + dt * 1.8); tl.wait = (tl.wait || 0) + dt; if (tl.wait > 3.4) { const nt = take(tl.i, 1); nt.img = tl.img; Object.assign(tl, nt, { ready: 1, st: 0.2, wait: 0, bad: false, mk: 0 }); q.push(tl); }
      });
      if (head > tiles.length + 26) { head = -1; tiles.forEach((tl) => { if (BAD.includes(tl.i)) { Object.assign(tl, take(tl.i, 0), { img: tl.img, ready: 1 }); q.push(tl); } tl.st = 0; tl.mk = 0; tl.fade = null; }); }
    } else if (views && !VX.STATIC) { hold += dt; const c = (2.2 + hold * 0.75) % SIM.T; if ((turn = !turn)) { const tl = tiles[(nth = (nth + 1) % 4)]; tl.t = nth ? now : (now = c); shot(tl); tl.ready = 1; }
    } else if (!review && !VX.STATIC && !q.length && (hold += dt) > 1.6) { hold = 0; const tl = tiles[(Math.random() * tiles.length) | 0]; tl.t = 2.2 + 4.6 * Math.random(); tl.view = VI[(Math.random() * 3) | 0]; shot(tl); tl.ready = 1; }
    if (dirty()) paint();
  }, { fps: 30, quiet: true });
  addEventListener('resize', () => { W = 0; });
})();
