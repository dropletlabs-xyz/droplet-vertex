/* gates.js — Fig. 05: clips flowing through three quality gates. */
(function () {
  const VX = window.VX, C = VX.C;
  const cv = document.getElementById('gateCanvas');
  if (!cv) return;
  const parts = [], flashes = [];
  let acc = 0, spawnT = 0, time = 0, stack = 0, seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const STACK_MAX = 96;

  function spawn(w, h, x) {
    parts.push({ x: x == null ? -8 : x, y: h * (0.5 + rnd() * 0.3), v: (64 + rnd() * 34) * Math.max(0.6, w / 1300), st: 'ok', g: 0, k: 0, a: 1, vy: 0, audit: false });
  }

  VX.animate(cv, (dt) => {
    time += dt;
    const { ctx, w, h } = VX.fit(cv);
    ctx.clearRect(0, 0, w, h);
    const GX = VX.GATES_X.map((x) => x * w);
    const outX = w * 0.885;
    // prefill so the figure is never empty
    if (!parts.length) for (let i = 0; i < 26; i++) spawn(w, h, rnd() * w * 0.84);
    spawnT += dt;
    while (spawnT > 0.075) { spawnT -= 0.075; spawn(w, h); }

    // gates
    for (let i = 0; i < 3; i++) {
      const x = GX[i];
      ctx.fillStyle = VX.rgba(C.ink, 0.22);
      for (let y = h * 0.42; y < h * 0.9; y += 6) ctx.fillRect(x, y, 1, 3);
      ctx.fillStyle = VX.rgba(C.ink, 0.5); ctx.fillRect(x - 3, h * 0.42, 7, 1); ctx.fillRect(x - 3, h * 0.9, 7, 1);
    }
    // retake loop guide
    ctx.strokeStyle = VX.rgba(C.hot, 0.16); ctx.setLineDash([2, 4]); ctx.beginPath();
    ctx.moveTo(GX[0], h * 0.46); ctx.quadraticCurveTo(GX[0] * 0.5, h * 0.3, w * 0.03, h * 0.56); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = `9px ${VX.MONO}`; ctx.fillStyle = VX.rgba(C.hot, 0.7);
    ctx.fillText('↺ ' + VX.t('quality.retake'), GX[0] * 0.42, h * 0.355);

    // particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.st === 'ok') {
        const nx = p.x + p.v * dt;
        for (let g = 0; g < 3; g++) {
          if (p.x < GX[g] && nx >= GX[g]) {
            const r = rnd();
            let fail = false;
            if (g === 0 && r < 0.17) { p.st = 'retake'; p.k = 0; p.sx = GX[0]; p.sy = p.y; fail = true; }
            else if (g === 1 && r < 0.09) { p.st = 'drop'; fail = true; }
            else if (g === 2 && r < 0.2) { p.audit = true; if (rnd() < 0.25) { p.st = 'drop'; fail = true; } }
            flashes.push({ x: GX[g], y: p.y, c: fail ? C.hot : C.sig, a: 1 });
          }
        }
        p.x = nx;
        if (p.x > outX) { parts.splice(i, 1); stack++; if (stack > STACK_MAX) stack = 0; continue; }
      } else if (p.st === 'retake') {
        p.k += dt / 1.5;
        const u = VX.clamp(p.k, 0, 1), cx = GX[0] * 0.5, cy = h * 0.3, ex = w * 0.03, ey = h * (0.5 + rnd() * 0.002 + 0.06);
        p.x = (1 - u) * (1 - u) * p.sx + 2 * (1 - u) * u * cx + u * u * ex;
        p.y = (1 - u) * (1 - u) * p.sy + 2 * (1 - u) * u * cy + u * u * ey;
        if (u >= 1) { p.st = 'ok'; p.y = h * (0.5 + rnd() * 0.3); }
      } else if (p.st === 'drop') {
        p.vy += 420 * dt; p.y += p.vy * dt; p.x += p.v * 0.3 * dt; p.a -= dt * 1.4;
        if (p.a <= 0 || p.y > h) { parts.splice(i, 1); continue; }
      }
      const col = p.st === 'ok' ? C.ink : C.hot;
      ctx.fillStyle = VX.rgba(col, p.a * (p.st === 'ok' ? 0.9 : 1));
      ctx.fillRect(p.x - 4, p.y - 1.5, 8, 3);
      if (p.st === 'ok') { ctx.fillStyle = VX.rgba(C.ink, 0.12); ctx.fillRect(p.x - 18, p.y - 0.5, 13, 1); }
      if (p.audit && p.st === 'ok' && p.x < GX[2] + 60) { ctx.strokeStyle = VX.rgba(C.sig, 0.8); ctx.strokeRect(p.x - 8, p.y - 5, 16, 10); }
    }
    // flashes at gates
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i]; f.a -= dt * 2.2;
      if (f.a <= 0) { flashes.splice(i, 1); continue; }
      ctx.fillStyle = VX.rgba(f.c, f.a); ctx.fillRect(f.x - 9, f.y - 0.5, 19, 1); ctx.fillRect(f.x - 0.5, f.y - 5, 1, 10);
    }
    // accepted stack
    const cols = 8, cw = 7, chh = 3, gx = 3, gy = 3;
    const sx = w - 22 - cols * (cw + gx), sy = h * 0.86;
    for (let i = 0; i < STACK_MAX; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      ctx.fillStyle = i < stack ? VX.rgba(C.sig, 0.9) : VX.rgba(C.ink, 0.06);
      ctx.fillRect(sx + c * (cw + gx), sy - r * (chh + gy), cw, chh);
    }
  });
})();
