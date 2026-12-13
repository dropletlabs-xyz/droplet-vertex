/* body.js — Fig. 04: one human trajectory, retargeted to three robot bodies. */
(function () {
  const VX = window.VX, V = VX.V, S = VX.sim, C = VX.C;
  const cv = document.getElementById('bodyCanvas');
  if (!cv) return;
  const list = document.getElementById('bodyModes'), read = document.getElementById('bodyRead');
  const ep = S.episodes[0];
  const MODES = ['human', 'dex', 'grip', 'arm'];
  let t = 1.4, time = 0, auto = true, since = 0, tgt = null, zoom = null;

  function setMode(i, user) {
    VX.bodyMode = i; since = 0; if (user) auto = false;
    list.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
  }
  list.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; setMode(MODES.indexOf(b.dataset.k), true); });

  const floor = [];
  for (let x = -0.5; x <= 0.501; x += 0.04) for (let z = -0.5; z <= 0.401; z += 0.04) floor.push([x, 0, z]);
  const deg = (r) => (r * 180 / Math.PI).toFixed(1) + '°';
  const ang = (a, b, c) => { const u = V.norm(V.sub(b, a)), v = V.norm(V.sub(c, b)); return Math.acos(VX.clamp(V.dot(u, v), -1, 1)); };

  function line(ctx, P, a, b) { if (P[a] && P[b]) { ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); } }
  function capsule(ctx, a, b, wpx, col) {
    if (!a || !b) return;
    ctx.lineCap = 'round';
    ctx.strokeStyle = col; ctx.lineWidth = wpx + 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = '#070707'; ctx.lineWidth = wpx; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.lineWidth = 1;
  }
  function joint(ctx, q, r, col) { if (!q) return; ctx.fillStyle = '#070707'; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); ctx.stroke(); }
  function box(ctx, cam, o, f, a0, a1, b0, b1, c0, c1, col) {
    const P = [];
    for (const a of [a0, a1]) for (const b of [b0, b1]) for (const c of [c0, c1]) P.push(cam.p(V.frame(o, f, [a, b, c])));
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    ctx.strokeStyle = col; ctx.beginPath(); for (const [i, j] of E) line(ctx, P, i, j); ctx.stroke();
  }

  function gripper(ctx, cam, p, col) {
    const pc = p.R[0], f = p.fR;
    const ap = V.dist(p.R[5], p.R[10]);
    const jaw = VX.clamp(0.012 + ap * 2.0, 0.02, 0.105);
    // body behind the palm, along -n
    box(ctx, cam, pc, f, -0.034, 0.046, -0.024, 0.024, -0.085, -0.012, col);
    // rail
    box(ctx, cam, pc, f, -0.06, 0.08, -0.008, 0.008, -0.012, -0.002, col);
    // two jaws, separated along u
    for (const s of [-1, 1]) {
      const c = 0.012 + (s * jaw) / 2;
      box(ctx, cam, pc, f, c - 0.005, c + 0.005, -0.012, 0.012, -0.004, 0.072, col);
    }
    const tcp = cam.p(V.frame(pc, f, [0.012, 0, 0.05]));
    if (tcp) { ctx.strokeStyle = VX.rgba(C.ink, 0.6); ctx.beginPath(); ctx.arc(tcp[0], tcp[1], 4, 0, 7); ctx.stroke(); }
    return { jaw, tcp: V.frame(pc, f, [0.012, 0, 0.05]) };
  }

  VX.animate(cv, (dt) => {
    time += dt; since += dt; t = (t + dt) % S.T;
    if (auto && since > 4.8) setMode((VX.bodyMode + 1) % 4);
    const mode = MODES[VX.bodyMode];
    const p = S.pose(ep, t);
    const { ctx, w, h } = VX.fit(cv);
    ctx.clearRect(0, 0, w, h);
    const arm = mode === 'arm';
    const hc = arm ? V.lerp([0.03, 0.1, -0.2], p.R[0], 0.35) : V.lerp([0.0, 0.06, -0.04], p.R[0], 0.5);
    tgt = tgt ? V.lerp(tgt, hc, Math.min(1, dt * 2)) : hc;
    zoom = VX.mix(zoom == null ? (arm ? 1.3 : 0.86) : zoom, arm ? 1.3 : 0.86, Math.min(1, dt * 2.5));
    const cam = VX.camera(VX.orbitEye(tgt, 0.42 + 0.12 * Math.sin(time * 0.15), 0.8, zoom), tgt, 34, w, h, w * 0.5, h * 0.53);

    for (const f of floor) { const q = cam.p(f); if (!q) continue; ctx.fillStyle = VX.rgba(C.ink, 0.16); ctx.fillRect(q[0] - 0.6, q[1] - 0.6, 1.2, 1.2); }
    ctx.strokeStyle = VX.rgba(C.ink, 0.1); ctx.beginPath();
    for (const [a, b] of S.SCENE) { const qa = cam.p(a), qb = cam.p(b); if (qa && qb) { ctx.moveTo(qa[0], qa[1]); ctx.lineTo(qb[0], qb[1]); } }
    ctx.stroke();
    // trajectory (wrist path, robot-neutral)
    const path = S.path(ep, 120, 'wrist');
    ctx.strokeStyle = VX.rgba(C.sig, 0.22); ctx.setLineDash([3, 4]); ctx.beginPath();
    path.forEach((pt, i) => { const q = cam.p(pt); if (q) (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); });
    ctx.stroke(); ctx.setLineDash([]);
    // object
    const ob = p.obj;
    ctx.fillStyle = VX.rgba(C.dim, 0.6 * ob.alpha);
    for (const lp of ob.pts) { const q = cam.p([ob.base[0] + lp[0], ob.base[1] + lp[1], ob.base[2] + lp[2]]); if (q) ctx.fillRect(q[0] - 0.8, q[1] - 0.8, 1.6, 1.6); }

    // human hand (source)
    const P = p.R.map((x) => cam.p(x));
    const human = mode === 'human';
    ctx.strokeStyle = VX.rgba(C.ink, human ? 0.75 : 0.18); ctx.beginPath();
    for (const [a, b] of S.BONES) line(ctx, P, a, b);
    ctx.stroke();
    for (let i = 0; i < 26; i++) { const q = P[i]; if (!q) continue; ctx.fillStyle = VX.rgba(C.ink, human ? 1 : 0.25); const s = human ? 3.4 : 2; ctx.fillRect(q[0] - s / 2, q[1] - s / 2, s, s); }

    let txt = '';
    if (human) {
      // wrist frame triad + aperture
      const o = p.R[1], f = p.fR, q0 = cam.p(o);
      for (const [vec, col, l] of [[f.u, C.ink, 'u'], [f.v, C.sig, 'v'], [f.n, C.hot, 'n']]) {
        const q = cam.p(V.add(o, V.mul(vec, 0.05))); if (!q || !q0) continue;
        ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.lineWidth = 1;
        ctx.font = `9px ${VX.MONO}`; ctx.fillStyle = col; ctx.fillText(l, q[0] + 3, q[1] - 3);
      }
      if (P[5] && P[10]) { ctx.setLineDash([2, 3]); ctx.strokeStyle = C.sig; ctx.beginPath(); ctx.moveTo(P[5][0], P[5][1]); ctx.lineTo(P[10][0], P[10][1]); ctx.stroke(); ctx.setLineDash([]); }
      txt = `<b>WRIST_R</b>  ${VX.f3(o[0])} ${VX.f3(o[1])} ${VX.f3(o[2])} m\n<b>APERTURE</b> ${(V.dist(p.R[5], p.R[10]) * 1000).toFixed(1)} mm\n<b>KEYPOINTS</b> 2 × 26`;
    } else if (mode === 'dex') {
      const sc = (q) => (q ? q[3] : 1000);
      const col = VX.rgba(C.sig, 0.95);
      // palm plate
      const pl = [1, 6, 7, 12, 17, 16].map((i) => P[i]);
      if (pl.every(Boolean)) { ctx.fillStyle = '#080808'; ctx.strokeStyle = col; ctx.beginPath(); pl.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      const chains = [[2, 3, 4, 5], [7, 8, 9, 10], [12, 13, 14, 15], [17, 18, 19, 20]];
      for (const ch of chains) {
        for (let k = 0; k < ch.length - 1; k++) capsule(ctx, P[ch[k]], P[ch[k + 1]], Math.max(3, sc(P[ch[k]]) * 0.0105), col);
        for (const j of ch) joint(ctx, P[j], Math.max(2.2, sc(P[j]) * 0.0042), col);
      }
      txt = `<b>INDEX</b>  MCP ${deg(ang(p.R[6], p.R[7], p.R[8]))}  PIP ${deg(ang(p.R[7], p.R[8], p.R[9]))}\n<b>MIDDLE</b> MCP ${deg(ang(p.R[11], p.R[12], p.R[13]))}  PIP ${deg(ang(p.R[12], p.R[13], p.R[14]))}\n<b>THUMB</b>  MCP ${deg(ang(p.R[2], p.R[3], p.R[4]))}`;
    } else {
      const col = VX.rgba(C.sig, 0.95);
      let arm = '';
      if (mode === 'arm') {
        const base = [0.04, 0, -0.44], Sh = [0.04, 0.17, -0.44], L1 = 0.36, L2 = 0.33;
        const Fl = V.sub(p.R[0], V.mul(p.fR.n, 0.085));
        const d = V.sub(Fl, Sh), phi = Math.atan2(d[0], d[2]), rho = Math.hypot(d[0], d[2]);
        const D = VX.clamp(Math.hypot(rho, d[1]), 0.05, L1 + L2 - 0.001);
        const al = Math.atan2(d[1], rho), be = Math.acos(VX.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
        const th = al + be;
        const E = [Sh[0] + Math.sin(phi) * L1 * Math.cos(th), Sh[1] + L1 * Math.sin(th), Sh[2] + Math.cos(phi) * L1 * Math.cos(th)];
        const elb = Math.PI - Math.acos(VX.clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
        // base cylinder
        ctx.strokeStyle = VX.rgba(C.sig, 0.6); ctx.beginPath();
        for (const y of [0, 0.12]) for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2; const q = cam.p([base[0] + Math.cos(a) * 0.06, y, base[2] + Math.sin(a) * 0.06]); if (q) (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); }
        ctx.stroke();
        const qb = cam.p([base[0], 0.12, base[2]]), qs = cam.p(Sh), qe = cam.p(E), qf = cam.p(Fl);
        capsule(ctx, qb, qs, qs ? qs[3] * 0.05 : 8, col);
        capsule(ctx, qs, qe, qs ? qs[3] * 0.042 : 8, col);
        capsule(ctx, qe, qf, qe ? qe[3] * 0.034 : 6, col);
        for (const q of [qs, qe, qf]) joint(ctx, q, q ? Math.max(4, q[3] * 0.024) : 4, col);
        arm = `<b>J1</b> base   ${deg(phi)}\n<b>J2</b> shoulder ${deg(th)}\n<b>J3</b> elbow  ${deg(elb)}\n`;
      }
      const g = gripper(ctx, cam, p, col);
      txt = arm + `<b>JAW</b>  ${(g.jaw * 1000).toFixed(1)} mm\n<b>TCP</b>  ${VX.f3(g.tcp[0])} ${VX.f3(g.tcp[1])} ${VX.f3(g.tcp[2])}`;
    }
    read.innerHTML = txt;
  });
  const qb = parseInt(new URLSearchParams(location.search).get('bm'), 10);
  setMode(isNaN(qb) ? 0 : qb, !isNaN(qb));
})();
