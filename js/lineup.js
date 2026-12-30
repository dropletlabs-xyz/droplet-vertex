/* lineup.js — robots page: one long bench seen through four windows. A person works on the left under the warm light,
   three robots repeat the same motion under the cool light. The camera looks straight on, so every body
   stands in the middle of its own window. */
(function () {
  const VX = window.VX, V = VX.V, T = VX.set, SIM = VX.sim, box = document.getElementById('bodies');
  if (!box) return;
  const out = Array.from(box.querySelectorAll('canvas')), gc = document.createElement('canvas');
  const S = VX.Stage(gc, { seg: 24, shadow: 1536 });
  if (!S) { document.documentElement.classList.add('no-gl'); return; }
  const GAP = 1.02, OFF = [0, 0.02, 0.10, 0], X = [1.5, 0.5, -0.5, -1.5].map((k, i) => k * GAP - OFF[i]), ep = SIM.episodes[0];
  const qs = new URLSearchParams(location.search); let t = parseFloat(qs.get('st')) || 3.6, time = 0;
  const N = Math.round(SIM.T / 0.07), path = Array.from({ length: N }, (_, i) => SIM.pose(ep, i * SIM.T / N).obj.base).map((b) => [b[0], b[1] + 0.05, b[2]]);
  VX.animate(box, (dt) => {
    time += dt; t = (t + dt * 0.75) % SIM.T;
    const cw = out[0].clientWidth, ch = out[0].clientHeight, k = Math.min(devicePixelRatio || 1, 1.6) * S.q, w = Math.round(cw * k), h = Math.round(ch * k); if (w < 8) return;
    const p = SIM.pose(ep, t); S.begin(); S.box([0, T.FLOOR - 0.05, 0], [20, 0.05, 20], null, 0.01, T.M.floor);
    T.bench(T.group(S, [0, 0, 0], 0), 2.5, 0.36);
    X.forEach((x, i) => {
      const G = T.group(S, [x, 0, 0], 0); T.fixtures(G, 'mug'); T.part(G, p.obj.base, 'mug', p.obj.yaw);
      if (i === 0) T.operator(G, p, { body: true });
      if (i === 1) { T.dexHand(G, p.R, p.fR); T.arm(G, [0.10, 0, 0.32], V.add(p.R[1], V.mul(p.fR.u, -0.058)), p.fR.u); }
      if (i === 2) { const g = T.gripper(G, p, 0.0405); T.arm(G, [0.47, 0, 0.24], g.flange, g.a); }
      if (i === 3) T.humanoid(G, p);
      const c = i ? V.lerp(T.COOL, T.WHITE, 0.55) : V.lerp(T.WARM, T.WHITE, 0.55); S.lamp([x + 0.1, 1.55, -0.35], c, 1.15, 2.6, 0.72);
      S.lamp([x, 1.5, 1.35], i ? T.COOL : T.WARM, 1.5, 2.6, 0.35);
    });
    const D = 6.2, half = GAP / 2 * (ch / cw), fov = Math.atan(half / D) * 2 * 180 / Math.PI, y = 0.29;
    S.render({ eye: [0, y + 0.55, -D], tgt: [0, y, 0], fov, exp: 1.2, haze: 0.004, fog: [0.05, 9], time, amb: [0.012, 0.014, 0.019], grain: 0.045, fit: false, near: 2, far: 14,
      lights: [{ p: [3.5, 2.7, -2.1], t: [1.5 * GAP, 0.12, 0.1], ang: 13, soft: 0.55, c: T.WARM, k: 1.75, blur: 0.003 }, { p: [-3.4, 3.4, -2.6], t: [-0.6 * GAP, 0.1, 0.1], ang: 25, soft: 0.35, c: T.COOL, k: 1.75, blur: 0.002 }] }, w * 4, h);
    S.pace(); const m = Math.floor(t / SIM.T * N), W = cw * 4;
    out.forEach((c, i) => {
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(gc, i * w, 0, w, h, 0, 0, w, h);
      x.setTransform(k, 0, 0, k, 0, 0); x.lineCap = 'round'; const z = Math.max(0.8, cw / 340), q = (n) => { const o = path[((n % N) + N) % N], s = S.project([o[0] + X[i], o[1], o[2]], W, ch); return s && [s[0] - i * cw, s[1]]; };
      x.strokeStyle = '#fff'; x.lineWidth = 1.5 * z; for (let n = 0; n < 26; n++) { const a = q(m - n), b = q(m - n - 1); x.globalAlpha = 0.8 * (1 - n / 26); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } x.globalAlpha = 1;
    });
  });
})();
