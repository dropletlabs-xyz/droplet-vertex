/* take.js — data page: one moment through four windows (video, depth, masks, hand pose), always in step.
   The task is drawn once per frame; each window shows another layer of the same picture. */
(function () {
  const VX = window.VX, T = VX.set, SIM = VX.sim, box = document.getElementById('take');
  if (!box) return;
  const out = Array.from(box.querySelectorAll('canvas')), gc = document.createElement('canvas');
  const S = VX.Stage(gc, { layers: true, seg: 24 });
  if (!S) { document.documentElement.classList.add('no-gl'); return; }
  const qs = new URLSearchParams(location.search); let t = parseFloat(qs.get('st')) || 3.4, time = 0;
  const DT = 0.05, path = Array.from({ length: Math.round(SIM.T / DT) }, (_, i) => SIM.pose(SIM.episodes[0], i * DT).R[1]), W = path.length; // the wrist path is worked out once
  VX.animate(box, (dt) => {
    time += dt; t = (t + dt * 0.75) % SIM.T;
    const cw = out[0].clientWidth, ch = out[0].clientHeight, k = Math.min(devicePixelRatio || 1, 1.75) * S.q, w = Math.round(cw * k), h = Math.round(ch * k); if (w < 8) return;
    S.begin(); const q = T.scene(S, { set: 'line', view: 'ego', ep: 0, t, sw: Math.sin(time * 0.3) * 0.10 });
    q.f.fov = 45; q.f.fit = false; q.f.tiles = 4; q.f.cut = [2, 2, 2]; q.f.zr = [0.35, 2.0]; q.f.grain = 0.04; S.render(q.f, w, h); S.pace();
    out.forEach((c, i) => {
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(gc, i * w, 0, w, h, 0, 0, w, h); if (i < 3) return;
      x.setTransform(k, 0, 0, k, 0, 0); const z = Math.max(0.75, cw / 360), pr = (p) => S.project(p, cw, ch); x.lineCap = x.lineJoin = 'round';
      const i0 = Math.round(t / DT); x.lineWidth = 1.4 * z; x.strokeStyle = 'rgba(255,255,255,.55)'; x.beginPath(); let on = 0; for (let j = -30; j <= 0; j++) { const p = pr(path[(i0 + j + W) % W]); if (p) { on++ ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } } x.stroke();
      [[q.pose.R, '#FFB26B'], [q.pose.L, '#7FA6FF']].forEach(([P, c2]) => {
        const Q = P.map(pr); x.lineWidth = 2 * z; x.strokeStyle = c2; x.beginPath(); for (const [a, b] of SIM.BONES) if (Q[a] && Q[b]) { x.moveTo(Q[a][0], Q[a][1]); x.lineTo(Q[b][0], Q[b][1]); } x.stroke();
        x.fillStyle = '#fff'; Q.forEach((p, n) => { if (p && n) { x.beginPath(); x.arc(p[0], p[1], (n === 1 ? 4 : 2.7) * z, 0, 7); x.fill(); } });
      });
    });
  });
})();
