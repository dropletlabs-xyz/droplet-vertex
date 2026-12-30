/* take.js — data page: one take, four synchronised layers side by side (video, depth, masks, hand pose).
   The dividers can be dragged; set, light, view and object can be changed. */
(function () {
  const VX = window.VX, V = VX.V, T = VX.set, SIM = VX.sim, cv = document.getElementById('take');
  if (!cv) return;
  const box = cv.parentElement, ov = document.getElementById('takePose'), bars = Array.from(box.querySelectorAll('.cut')), tags = Array.from(box.querySelectorAll('.lay')), ctl = document.getElementById('takeCtl');
  const S = VX.Stage(cv, { layers: true, seg: 24 });
  if (!S) { document.documentElement.classList.add('no-gl'); return; }
  const qs = new URLSearchParams(location.search), st = { set: 'line', light: 'both', view: 'ego', obj: '0' };
  for (const k in st) if (qs.get(k)) st[k] = qs.get(k);
  const cut = [0.30, 0.46, 0.61], L = { w: 1, c: 1, k: 1 }; let t = parseFloat(qs.get('st')) || 3.1, time = 0, drag = -1, first = true;
  const mark = () => { if (ctl) ctl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(st[b.dataset.g] === b.dataset.k))); };
  ctl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { st[b.dataset.g] = b.dataset.k; mark(); } }); VX.onLang.push(mark);
  bars.forEach((b, i) => {
    b.addEventListener('pointerdown', (e) => { drag = i; b.setPointerCapture(e.pointerId); e.preventDefault(); });
    b.addEventListener('pointerup', () => { drag = -1; }); b.addEventListener('pointercancel', () => { drag = -1; });
    b.addEventListener('pointermove', (e) => { if (drag !== i) return; const r = box.getBoundingClientRect(); move(i, (e.clientX - r.left) / r.width); });
    b.addEventListener('keydown', (e) => { const d = e.key === 'ArrowLeft' ? -0.02 : e.key === 'ArrowRight' ? 0.02 : 0; if (d) { move(i, cut[i] + d); e.preventDefault(); } });
  });
  function move(i, x) { cut[i] = VX.clamp(x, (i ? cut[i - 1] : 0) + 0.06, (i < 2 ? cut[i + 1] : 1) - 0.06); place(); }
  function place() { const e = [0, ...cut, 1]; bars.forEach((b, i) => { b.style.left = cut[i] * 100 + '%'; b.setAttribute('aria-valuenow', Math.round(cut[i] * 100)); }); tags.forEach((g, i) => { g.style.left = e[i] * 100 + '%'; g.style.width = (e[i + 1] - e[i]) * 100 + '%'; }); }
  place(); mark();
  /* the wrist path is worked out once per task */
  const DT = 0.04, paths = {}, path = (k) => paths[k] || (paths[k] = Array.from({ length: Math.ceil(SIM.T / DT) }, (_, i) => SIM.pose(SIM.episodes[k], i * DT).R[1]));
  const css = (c) => `rgb(${c.join(',')})`, WC = [255, 178, 107], CC = [127, 166, 255];
  VX.animate(box, (dt) => {
    time += dt; t = (t + dt * 0.75) % SIM.T; const e = first ? 1 : Math.min(1, dt * 4), g = T.LIGHT[st.light];
    L.w += (g[0] - L.w) * e; L.c += (g[1] - L.c) * e; L.k += (g[2] - L.k) * e; first = false;
    S.begin(); const q = T.scene(S, { set: st.set, view: st.view, ep: +st.obj, t, w: L.w, c: L.c, k: L.k, sw: Math.sin(time * 0.3) * 0.10, solid: true });
    q.f.cut = cut; q.f.zr = st.view === 'front' ? [1.0, 3.2] : st.view === 'top' ? [0.95, 2.1] : [0.35, 2.0]; q.f.grain = 0.04; S.render(q.f); S.pace();
    // pose overlay, clipped to the last band
    const { ctx, w, h } = VX.fit(ov); ctx.clearRect(0, 0, w, h); ctx.save(); ctx.beginPath(); ctx.rect(cut[2] * w, 0, w, h); ctx.clip();
    const k = Math.max(1, h / 620);
    [[q.pose.R, WC], [q.pose.L, CC]].forEach(([P, c]) => {
      const Q = P.map((x) => S.project(x)); ctx.lineWidth = 2 * k; ctx.lineCap = 'round'; ctx.strokeStyle = css(c); ctx.beginPath();
      for (const [a, b] of SIM.BONES) if (Q[a] && Q[b]) { ctx.moveTo(Q[a][0], Q[a][1]); ctx.lineTo(Q[b][0], Q[b][1]); } ctx.stroke();
      ctx.fillStyle = '#fff'; Q.forEach((p, i) => { if (p && i) { ctx.beginPath(); ctx.arc(p[0], p[1], (i === 1 ? 4.4 : 3) * k, 0, 7); ctx.fill(); } });
    });
    ctx.lineWidth = 1.4 * k; ctx.strokeStyle = 'rgba(255,178,107,.55)'; ctx.beginPath(); let on = false;
    const W = path(+st.obj), i0 = Math.round(t / DT); for (let i = -26; i <= 26; i++) { const p = S.project(W[(i0 + i + W.length) % W.length]); if (p) { on ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); on = true; } } ctx.stroke(); ctx.restore();
  });
})();
