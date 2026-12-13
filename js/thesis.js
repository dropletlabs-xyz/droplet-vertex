/* thesis.js — Fig. 01: a field of grey "video" pixels; a few bright action trajectories. */
(function () {
  const VX = window.VX, S = VX.sim, C = VX.C;
  const cv = document.getElementById('thesisCanvas');
  if (!cv) return;

  // 2D action strokes from the recorded wrist / fingertip paths
  const strokes = S.episodes.map((ep, i) => {
    const raw = S.path(ep, 220, i === 1 ? 'tip' : 'wrist');
    const xs = raw.map((p) => p[0] + p[2] * 0.35), ys = raw.map((p) => -p[1] * 1.5 + p[2] * 0.25);
    const mx = Math.min(...xs), Mx = Math.max(...xs), my = Math.min(...ys), My = Math.max(...ys);
    const s = 1 / Math.max(Mx - mx, My - my);
    return raw.map((p, k) => [(xs[k] - (mx + Mx) / 2) * s, (ys[k] - (my + My) / 2) * s, (k / 220) * S.T]);
  });
  const tracks = [
    { s: 0, cx: 0.34, cy: 0.42, sc: 0.62, off: 0.0, sp: 1.0, id: '000214' },
    { s: 1, cx: 0.70, cy: 0.66, sc: 0.44, off: 3.1, sp: 0.85, id: '000391' },
    { s: 2, cx: 0.66, cy: 0.24, sc: 0.32, off: 6.2, sp: 1.15, id: '001107' }
  ];
  let time = 0;

  VX.animate(cv, (dt) => {
    time += dt;
    const { ctx, w, h } = VX.fit(cv);
    ctx.clearRect(0, 0, w, h);
    const gap = w < 520 ? 8 : 10;
    const heads = [];
    const trackPts = tracks.map((tr) => {
      const st = strokes[tr.s], n = st.length;
      const tt = ((time * tr.sp + tr.off) % S.T + S.T) % S.T;
      const iNow = Math.floor((tt / S.T) * (n - 1));
      const size = Math.min(w, h) * tr.sc;
      const pts = st.map((q) => [tr.cx * w + q[0] * size, tr.cy * h + q[1] * size, q[2]]);
      heads.push(pts[iNow]);
      return { pts, iNow, tr };
    });

    // video pixels
    for (let y = gap / 2; y < h; y += gap) {
      for (let x = gap / 2; x < w; x += gap) {
        let v = 0.5 + 0.5 * Math.sin(x * 0.021 + time * 0.55 + 2.2 * Math.sin(y * 0.017 - time * 0.21)) * Math.cos(y * 0.024 + time * 0.33 - x * 0.006);
        v = v * 0.75 + 0.25 * VX.hash(Math.floor(x) * 13.1 + Math.floor(y) * 7.7 + Math.floor(time * 6));
        let m = 1;
        for (const hd of heads) { const d = Math.hypot(x - hd[0], y - hd[1]); if (d < 90) m = Math.min(m, 0.15 + 0.85 * (d / 90)); }
        const a = (0.07 + v * 0.42) * m;
        ctx.fillStyle = `rgba(160,158,152,${a.toFixed(3)})`;
        ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
      }
    }

    // action trajectories
    ctx.font = `9px ${VX.MONO}`;
    for (const { pts, iNow, tr } of trackPts) {
      const tail = 90;
      ctx.strokeStyle = VX.rgba(C.sig, 0.08); ctx.lineWidth = 1;
      ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
      for (let k = 0; k < tail; k++) {
        const i = iNow - k; if (i < 1) break;
        const a = pts[i], b = pts[i - 1];
        const contact = a[2] > 3.12 && a[2] < 6.42;
        const al = (1 - k / tail);
        ctx.strokeStyle = VX.rgba(contact ? C.hot : C.sig, al * 0.95); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        if (k % 7 === 0) { ctx.fillStyle = VX.rgba(contact ? C.hot : C.sig, al); ctx.fillRect(b[0] - 1.5, b[1] - 1.5, 3, 3); }
      }
      const hd = pts[iNow];
      ctx.fillStyle = C.ink; ctx.fillRect(hd[0] - 2.5, hd[1] - 2.5, 5, 5);
      ctx.strokeStyle = VX.rgba(C.sig, 0.6); ctx.beginPath(); ctx.arc(hd[0], hd[1], 9, 0, 7); ctx.stroke();
      ctx.fillStyle = VX.rgba(C.ink, 0.75);
      ctx.fillText(`EP ${tr.id}`, hd[0] + 14, hd[1] - 6);
      ctx.fillStyle = VX.rgba(C.dim, 0.7);
      ctx.fillText(`t ${hd[2].toFixed(2)}s`, hd[0] + 14, hd[1] + 6);
    }
  });
})();
