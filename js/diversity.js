/* diversity.js — Fig. 03: the same hours, concentrated in one kitchen vs spread across task × scene × object. */
(function () {
  const VX = window.VX, V = VX.V, C = VX.C;
  const cv = document.getElementById('divCanvas');
  if (!cv) return;
  const seg = document.getElementById('divSeg'), cellsEl = document.getElementById('divCells');
  const G = 10, NP = 720;
  const cellPos = (i, j, k) => [(i + 0.5) / G - 0.5, (j + 0.5) / G - 0.5, (k + 0.5) / G - 0.5];

  // permutation of all cells for the spread layout
  const perm = Array.from({ length: G * G * G }, (_, i) => i);
  for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(VX.hash(i * 1.37) * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const A = [], B = [];
  for (let n = 0; n < NP; n++) {
    const jx = (VX.hash(n * 3.3) - 0.5) * 0.07, jy = (VX.hash(n * 5.1) - 0.5) * 0.07, jz = (VX.hash(n * 7.9) - 0.5) * 0.07;
    // one kitchen: scene slice 1, tasks 0..2, objects 0..3
    const ta = n % 3, ob = Math.floor(n / 3) % 4;
    const pa = cellPos(ta + 1, ob + 2, 1);
    A.push([pa[0] + jx * 0.55, pa[1] + jy * 0.55, pa[2] + jz * 0.55]);
    const c = perm[n], i = c % G, j = Math.floor(c / G) % G, k = Math.floor(c / (G * G));
    const pb = cellPos(i, j, k);
    B.push([pb[0] + jx * 0.4, pb[1] + jy * 0.4, pb[2] + jz * 0.4]);
  }
  const CELLS = [12, NP];
  const lattice = [];
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) for (let k = 0; k < G; k++) lattice.push(cellPos(i, j, k));
  const E = [];
  const cs = [-0.5, 0.5];
  for (const a of cs) for (const b of cs) { E.push([[-0.5, a, b], [0.5, a, b]], [[a, -0.5, b], [a, 0.5, b]], [[a, b, -0.5], [a, b, 0.5]]); }

  let mode = 0, m = 0, auto = true, sinceSwitch = 0, time = 0, shown = 12;
  function setMode(k, user) {
    mode = k; if (user) auto = false; sinceSwitch = 0;
    seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.mode === k)));
  }
  seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setMode(+b.dataset.mode, true); });
  setMode(0);

  VX.animate(cv, (dt) => {
    time += dt; sinceSwitch += dt;
    if (auto && sinceSwitch > 4.6) setMode(1 - mode);
    m += ((mode ? 1 : 0) - m) * Math.min(1, dt * 1.6);
    const { ctx, w, h } = VX.fit(cv);
    ctx.clearRect(0, 0, w, h);
    const yaw = 0.62 + 0.28 * Math.sin(time * 0.22), pitch = 0.4;
    const cam = VX.camera(VX.orbitEye([0, 0, 0], yaw, pitch, 2.7), [0, -0.02, 0], 34, w, h, w / 2, h * 0.47);

    // cube + lattice
    ctx.strokeStyle = VX.rgba(C.ink, 0.18); ctx.lineWidth = 1; ctx.beginPath();
    for (const [a, b] of E) { const qa = cam.p(a), qb = cam.p(b); if (qa && qb) { ctx.moveTo(qa[0], qa[1]); ctx.lineTo(qb[0], qb[1]); } }
    ctx.stroke();
    ctx.fillStyle = VX.rgba(C.ink, 0.1);
    for (const p of lattice) { const q = cam.p(p); if (q) ctx.fillRect(q[0] - 0.6, q[1] - 0.6, 1.2, 1.2); }

    // axis labels
    const ax = VX.t('diversity.axes');
    ctx.font = `9px ${VX.MONO}`; ctx.fillStyle = C.dim;
    const lab = [[[0, -0.5, 0.5], ax[0], 0, -10], [[-0.5, 0, 0.5], ax[2], -12, 0], [[0.5, -0.5, 0], ax[1], 12, 12]];
    for (const [p, s, ox, oy] of lab) { const q = cam.p(p); if (!q) continue; const tx = s.toUpperCase(); const tw = ctx.measureText(tx).width; const lx = ox < 0 ? q[0] + ox - tw : ox > 0 ? q[0] + ox : q[0] - tw / 2; ctx.fillText(tx, VX.clamp(lx, 10, w - tw - 10), q[1] + oy + 3); }
    // ticks along the scene axis
    for (let k = 0; k <= G; k++) { const q = cam.p([-0.5, -0.5, k / G - 0.5]); if (q) { ctx.fillStyle = VX.rgba(C.ink, 0.3); ctx.fillRect(q[0] - 1, q[1] - 1, 2, 2); } }

    // episodes
    ctx.globalCompositeOperation = 'lighter';
    const conc = 1 - m;
    for (let n = 0; n < NP; n++) {
      const st = VX.smooth(VX.clamp(m * 1.5 - (n / NP) * 0.5, 0, 1));
      const p = V.lerp(A[n], B[n], st);
      const q = cam.p(p); if (!q) continue;
      const a = VX.mix(0.32, 0.9, st);
      ctx.fillStyle = st < 0.5 ? VX.rgba(C.hot, a * (0.5 + 0.5 * conc)) : VX.rgba(C.sig, a);
      const s = VX.clamp(q[3] * 0.0046, 1.8, 3.6);
      ctx.fillRect(q[0] - s / 2, q[1] - s / 2, s, s);
    }
    ctx.globalCompositeOperation = 'source-over';
    // readout
    shown += (CELLS[mode] - shown) * Math.min(1, dt * 2.4);
    cellsEl.textContent = Math.round(shown).toLocaleString('en-US');
  });
})();
