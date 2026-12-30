/* lineup.js — embodiment page: one demonstration, repeated in step by four bodies under the same light. */
(function () {
  const VX = window.VX, V = VX.V, T = VX.set, SIM = VX.sim, cv = document.getElementById('lineup');
  if (!cv) return;
  const S = VX.Stage(cv, { seg: 24, shadow: 1536 });
  if (!S) { document.documentElement.classList.add('no-gl'); return; }
  const names = document.getElementById('lineNames'), GAP = 1.34, X = [1.5, 0.5, -0.5, -1.5].map((k) => k * GAP), ep = SIM.episodes[0];
  const qs = new URLSearchParams(location.search); let t = parseFloat(qs.get('st')) || 3.7, time = 0, focus = qs.has('f') ? +qs.get('f') : -1, fk = 0, fx = 0, px = 0, mx = 0;
  if (focus >= 0) { fk = 1; fx = X[focus]; }
  const mark = () => names.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === focus)));
  names.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; focus = focus === i ? -1 : i; mark(); }); VX.onLang.push(mark);
  cv.addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; });
  VX.animate(cv, (dt) => {
    time += dt; t = (t + dt * 0.75) % SIM.T; px += (mx - px) * Math.min(1, dt * 2);
    const p = SIM.pose(ep, t); S.begin(); S.box([0, T.FLOOR - 0.05, 0], [20, 0.05, 20], null, 0.01, T.M.floor);
    X.forEach((x, i) => {
      const G = T.group(S, [x, 0, 0], 0); T.bench(G, 0.58, 0.33); T.fixtures(G, 'mug'); T.part(G, p.obj.base, 'mug', p.obj.yaw);
      if (i === 0) T.operator(G, p, { body: true });
      if (i === 1) { T.dexHand(G, p.R, p.fR); T.arm(G, [0.10, 0, 0.32], V.add(p.R[1], V.mul(p.fR.u, -0.058)), p.fR.u); }
      if (i === 2) { const g = T.gripper(G, p, 0.0405); T.arm(G, [0.47, 0, 0.24], g.flange, g.a); }
      if (i === 3) T.humanoid(G, p);
      const on = focus < 0 || focus === i ? 1 : 0.35, q = [x, 2.05, 0.18]; S.lamp(q, T.WHITE, 2.4 * on, 3.6, 0.80); S.beam(q, [x, T.FLOOR, 0.18], 0.06, 0.80, T.WHITE, 0.026 * on);
      S.cap([x, 2.07, 0.18], [x, 2.30, 0.18], 0.10, 0.08, T.M.gear, 0.1);
    });
    fk += ((focus >= 0 ? 1 : 0) - fk) * Math.min(1, dt * 3); if (focus >= 0) fx += (X[focus] - fx) * Math.min(1, dt * (fk < 0.1 ? 30 : 3.4));
    const tall = cv.clientWidth / cv.clientHeight < 1.2, e0 = [0.35 + px * 0.5, 0.62, tall ? -9.4 : -4.75], t0 = [0, 0.02, 0.1], e1 = [fx + 0.42 + px * 0.25, 0.46, -1.55], t1 = [fx, 0.15, 0.10], k = fk * fk * (3 - 2 * fk), sw = Math.sin(time * 0.2) * 0.3;
    const a = [4.4 + sw, 3.3, -0.9], b = [-4.4 + sw, 3.3, -0.9];
    S.render({ eye: V.lerp(e0, e1, k), tgt: V.lerp(t0, t1, k), fov: 34, exp: 1.15, haze: 0.012, fog: [0.05, tall ? 11 : 6], time, amb: [0.010, 0.012, 0.016], grain: 0.05, sy: 0.02,
      lights: [{ p: a, t: [0, 0, 0], ang: 26, soft: 0.5, c: T.WARM, k: 1.25, blur: 0.0022 }, { p: b, t: [0, 0, 0], ang: 26, soft: 0.5, c: T.COOL, k: 1.35, blur: 0.0022 }] });
    names.querySelectorAll('button').forEach((el, i) => { const q = S.project([X[i], T.FLOOR, -0.45]); if (q && cv.clientWidth > 760) { el.style.left = q[0].toFixed(1) + 'px'; el.style.opacity = q[0] < 40 || q[0] > cv.clientWidth - 40 ? 0 : 1; } else { el.style.left = ''; el.style.opacity = ''; } });
    S.pace();
  });
})();
