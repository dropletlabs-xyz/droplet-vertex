/* hero.js — Fig. 00: the live "recording" seen from outside, orbitable. */
(function () {
  const VX = window.VX, V = VX.V, S = VX.sim, C = VX.C;
  const cv = document.getElementById('heroCanvas');
  const hero = document.getElementById('top');
  const read = document.getElementById('heroRead');
  const hud = document.getElementById('hud');

  const qt = parseFloat(new URLSearchParams(location.search).get('ht'));
  let t = isNaN(qt) ? 0.15 : qt, epIdx = 0, epNo = 214, clock = 0, assemble = VX.STATIC ? 1 : 0;
  let userYaw = 0, userPitch = 0, vyaw = 0, dragging = false, lastX = 0, lastY = 0, px = 0, py = 0, spx = 0, spy = 0;
  let target = null;
  const qc = (new URLSearchParams(location.search).get('cam') || '').split(',').map(parseFloat);
  const CAM = { yaw: isNaN(qc[0]) ? 0.75 : qc[0], pitch: isNaN(qc[1]) ? 0.42 : qc[1], dist: isNaN(qc[2]) ? 1.0 : qc[2], follow: isNaN(qc[3]) ? 0.5 : qc[3] };

  const wristPaths = S.episodes.map((ep) => S.path(ep, 240, 'wrist'));
  const tipPaths = S.episodes.map((ep) => S.path(ep, 240, 'tip'));
  const floor = [];
  for (let x = -0.64; x <= 0.641; x += 0.04) for (let z = -0.52; z <= 0.521; z += 0.04) floor.push([x, 0, z]);
  const scatter = Array.from({ length: 52 }, (_, i) => [(VX.hash(i * 3.1) - 0.5) * 0.5, (VX.hash(i * 5.7) - 0.3) * 0.4, (VX.hash(i * 9.3) - 0.5) * 0.5]);

  /* ---- interaction ---- */
  const isUI = (el) => el.closest('a, button, .hero-copy p, .hero-copy h1');
  hero.addEventListener('pointerdown', (e) => {
    if (isUI(e.target)) return;
    dragging = true; lastX = e.clientX; lastY = e.clientY; vyaw = 0;
    hero.classList.add('drag');
  });
  addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * 2 - 1; py = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    userYaw -= dx * 0.0065; vyaw = -dx * 0.0065;
    userPitch = VX.clamp(userPitch + dy * 0.004, -0.3, 0.7);
  });
  const end = () => { dragging = false; hero.classList.remove('drag'); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);

  /* ---- drawing helpers ---- */
  function sq(ctx, x, y, s) { ctx.fillRect(x - s / 2, y - s / 2, s, s); }

  let lastHud = -1;
  function updateText(p, cam, w, h) {
    const T = VX.t('hud');
    // floating readout near the wrist
    const wp = cam.p(p.R[1]);
    if (wp) {
      const ap = V.dist(p.R[5], p.R[10]) * 1000;
      const nTips = p.contact ? 4 : 0;
      read.innerHTML =
        `<b>WRIST_R</b>   x ${VX.f3(p.R[1][0])}  y ${VX.f3(p.R[1][1])}  z ${VX.f3(p.R[1][2])} m\n` +
        `<b>APERTURE</b>  ${ap.toFixed(1)} mm\n` +
        `<b>GRIP</b>      ${Math.max(0, p.g).toFixed(2)}\n` +
        `<b>CONTACT</b>   ${p.contact ? `<span class="h">● ${nTips} tips</span>` : '—'}`;
      const rw = read.offsetWidth || 260, rh = read.offsetHeight || 80;
      let x = wp[0] + 70, y = wp[1] + 40;
      x = VX.clamp(x, 16, w - rw - 16); y = VX.clamp(y, 90, h - rh - 70);
      read.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`;
      read._anchor = [wp[0], wp[1], x, y];
    }
    const now = Math.floor(clock * 10);
    if (now === lastHud) return; lastHud = now;
    const obj = T.objects[epIdx];
    hud.innerHTML =
      `<span class="rec">● ${T.rec}</span>` +
      `<span>${T.ep} <b>${String(epNo).padStart(6, '0')}</b></span>` +
      `<span>${T.frame} <b>${String(p.frame).padStart(4, '0')}</b></span>` +
      `<span><b>${VX.tc(p.t)}</b></span>` +
      `<span class="task">${T.task} <b>${T.taskText.replace('{o}', obj)}</b></span>` +
      `<span>${T.contact} ${p.contact ? '<b class="hot">●</b>' : '<b>—</b>'}</span>` +
      `<span>${T.valid} L <b class="${p.validL ? '' : 'hot'}">${p.validL ? '✓' : '×'}</b> R <b class="${p.validR ? '' : 'hot'}">${p.validR ? '✓' : '×'}</b></span>`;
  }

  function drawHand(ctx, cam, J, valid, alpha, accent, contact, isRight) {
    const P = J.map((p, i) => {
      if (assemble < 1) p = V.add(p, V.mul(scatter[i + (isRight ? 26 : 0)], 1 - VX.ease(assemble)));
      return cam.p(p);
    });
    ctx.lineWidth = 1;
    const ba = VX.smooth((assemble - 0.55) / 0.45);
    ctx.setLineDash(valid ? [] : [2, 3]);
    ctx.strokeStyle = VX.rgba(valid ? C.ink : C.hot, (valid ? 0.62 : 0.55) * alpha * ba);
    ctx.beginPath();
    for (const [a, b] of S.BONES) { if (P[a] && P[b]) { ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); } }
    ctx.stroke();
    ctx.strokeStyle = VX.rgba(C.ink, 0.16 * alpha * ba);
    ctx.beginPath();
    for (const [a, b] of S.PALM_LINKS) { if (P[a] && P[b]) { ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); } }
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 26; i++) {
      const q = P[i]; if (!q) continue;
      const tip = S.TIPS.includes(i);
      const s = VX.clamp(q[3] * 0.0042, 2, 5.2) + (tip ? 1 : 0);
      ctx.fillStyle = contact && tip && i !== 25 ? C.hot : VX.rgba(valid ? C.ink : C.hot, alpha);
      sq(ctx, q[0], q[1], s);
      if (contact && tip && i !== 25) {
        ctx.strokeStyle = VX.rgba(C.hot, 0.45); ctx.beginPath(); ctx.arc(q[0], q[1], s + 4 + 2 * Math.sin(clock * 8), 0, 7); ctx.stroke();
      }
    }
    if (P[1] && accent) {
      ctx.strokeStyle = C.sig; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(P[1][0], P[1][1], 7, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1;
    }
    return P;
  }

  const loop = VX.animate(hero, (dt) => {
    clock += dt;
    t += dt;
    if (t >= S.T) { t -= S.T; epIdx = (epIdx + 1) % S.episodes.length; epNo++; }
    if (assemble < 1) assemble = Math.min(1, assemble + dt / 1.5);
    const ep = S.episodes[epIdx];
    const p = S.pose(ep, t);

    const { ctx, w, h } = VX.fit(cv);
    ctx.clearRect(0, 0, w, h);
    const mobile = w < 860;
    // camera
    spx = VX.mix(spx, px, 0.04); spy = VX.mix(spy, py, 0.04);
    if (!dragging) { userYaw += vyaw; vyaw *= 0.94; }
    const yaw = CAM.yaw + 0.2 * Math.sin(clock * 0.11) + userYaw + (dragging ? 0 : spx * 0.07);
    const pitch = VX.clamp(CAM.pitch + userPitch + (dragging ? 0 : spy * 0.03), 0.06, 1.25);
    const dist = mobile ? CAM.dist * 1.3 : CAM.dist;
    const hc = V.lerp([0.0, 0.06, -0.03], V.lerp(p.R[0], p.R[12], 0.4), CAM.follow);
    target = target ? V.lerp(target, hc, Math.min(1, dt * 2.2)) : hc;
    const eye = VX.orbitEye(target, yaw, pitch, dist);
    const cam = VX.camera(eye, target, 30, w, h, mobile ? w * 0.5 : w * 0.7, mobile ? h * 0.3 : h * 0.55);
    const A = VX.ease(assemble);

    // floor dots
    for (const f of floor) {
      const q = cam.p(f); if (!q) continue;
      const r = Math.hypot(f[0], f[2] * 1.2);
      const a = (1 - VX.smooth((r - 0.22) / 0.42)) * 0.34 * A;
      if (a < 0.01) continue;
      ctx.fillStyle = VX.rgba(C.ink, a);
      sq(ctx, q[0], q[1], VX.clamp(q[3] * 0.0016, 1, 2));
    }
    // axis triad
    const o = [-0.52, 0, 0.3], axes = [[0.07, 0, 0, 'x'], [0, 0.07, 0, 'y'], [0, 0, -0.07, 'z']];
    const oq = cam.p(o);
    ctx.font = `9px ${VX.MONO}`;
    if (oq) for (const [x, y, z, l] of axes) {
      const q = cam.p([o[0] + x, o[1] + y, o[2] + z]); if (!q) continue;
      ctx.strokeStyle = VX.rgba(C.ink, 0.35 * A); ctx.beginPath(); ctx.moveTo(oq[0], oq[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      ctx.fillStyle = VX.rgba(C.ink, 0.45 * A); ctx.fillText(l, q[0] + 4, q[1] + 3);
    }
    // scene lines
    ctx.strokeStyle = VX.rgba(C.ink, 0.11 * A); ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [a, b] of S.SCENE) { const qa = cam.p(a), qb = cam.p(b); if (qa && qb) { ctx.moveTo(qa[0], qa[1]); ctx.lineTo(qb[0], qb[1]); } }
    ctx.stroke();

    // head camera frustum + gaze
    const hd = p.head, hf = hd.f, hr = V.norm(V.cross(hf, [0, 1, 0])), hu = V.cross(hr, hf);
    const hq = cam.p(hd.p);
    if (hq) {
      const c0 = V.add(hd.p, V.mul(hf, 0.1));
      const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => cam.p(V.add(V.add(c0, V.mul(hr, a * 0.07)), V.mul(hu, b * 0.052))));
      ctx.strokeStyle = VX.rgba(C.ink, 0.3 * A);
      ctx.beginPath();
      cs.forEach((c, i) => { if (!c) return; ctx.moveTo(hq[0], hq[1]); ctx.lineTo(c[0], c[1]); const n = cs[(i + 1) % 4]; if (n) { ctx.moveTo(c[0], c[1]); ctx.lineTo(n[0], n[1]); } });
      ctx.stroke();
      const gq = cam.p(V.add(hd.p, V.mul(hf, 0.62)));
      if (gq) { ctx.setLineDash([2, 5]); ctx.strokeStyle = VX.rgba(C.sig, 0.28 * A); ctx.beginPath(); ctx.moveTo(hq[0], hq[1]); ctx.lineTo(gq[0], gq[1]); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle = VX.rgba(C.ink, 0.9 * A); sq(ctx, hq[0], hq[1], 4);
      ctx.fillStyle = VX.rgba(C.dim, 0.8 * A); ctx.fillText('HEAD · 6DoF', hq[0] + 10, hq[1] - 8);
    }

    // trails
    const wp = wristPaths[epIdx], tp = tipPaths[epIdx], n = wp.length - 1;
    const now = Math.floor((t / S.T) * n);
    ctx.lineWidth = 1;
    ctx.strokeStyle = VX.rgba(C.sig, 0.1 * A);
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= n; i++) { const q = cam.p(wp[i]); if (!q) { started = false; continue; } if (!started) { ctx.moveTo(q[0], q[1]); started = true; } else ctx.lineTo(q[0], q[1]); }
    ctx.stroke();
    for (let k = 0; k < 64; k++) {
      const i = now - k; if (i < 1) break;
      const a = cam.p(wp[i]), b = cam.p(wp[i - 1]); if (!a || !b) continue;
      ctx.strokeStyle = VX.rgba(C.sig, (1 - k / 64) * 0.95 * A); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (k % 6 === 0) { ctx.fillStyle = VX.rgba(C.sig, (1 - k / 64) * A); sq(ctx, b[0], b[1], 2.4); }
    }
    for (let k = 0; k < 40; k++) {
      const i = now - k; if (i < 1) break;
      const a = cam.p(tp[i]), b = cam.p(tp[i - 1]); if (!a || !b) continue;
      ctx.strokeStyle = VX.rgba(C.ink, (1 - k / 40) * 0.25 * A); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }

    // object
    const ob = p.obj;
    const tips = p.contact ? [p.R[5], p.R[10], p.R[15], p.R[20]] : null;
    for (const lp of ob.pts) {
      const wpnt = [ob.base[0] + lp[0], ob.base[1] + lp[1], ob.base[2] + lp[2]];
      const q = cam.p(wpnt); if (!q) continue;
      let hot = false;
      if (tips) for (const tpp of tips) if (V.dist(tpp, wpnt) < 0.026) { hot = true; break; }
      ctx.fillStyle = hot ? VX.rgba(C.hot, ob.alpha) : VX.rgba(C.dim, 0.75 * ob.alpha * A);
      sq(ctx, q[0], q[1], hot ? 2.6 : VX.clamp(q[3] * 0.0026, 1.2, 2.2));
    }

    // hands
    const PR = drawHand(ctx, cam, p.R, p.validR, A, true, p.contact, true);

    // joint name labels (canvas)
    ctx.font = `9px ${VX.MONO}`;
    const lab = [[10, 'INDEX_TIP', 18, -22], [5, 'THUMB_TIP', -86, 26]];
    for (const [j, name, ox, oy] of lab) {
      const q = PR[j]; if (!q) continue;
      const x2 = q[0] + ox, y2 = q[1] + oy;
      ctx.strokeStyle = VX.rgba(C.ink, 0.3 * A); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(x2, y2); ctx.lineTo(x2 + (ox > 0 ? 12 : -12), y2); ctx.stroke();
      ctx.fillStyle = VX.rgba(C.dim, 0.9 * A); ctx.textAlign = ox > 0 ? 'left' : 'right';
      ctx.fillText(name, x2 + (ox > 0 ? 16 : -16), y2 + 3);
    }
    ctx.textAlign = 'left';

    updateText(p, cam, w, h);
    // leader from wrist to readout panel
    if (read._anchor) {
      const [ax, ay, rx, ry] = read._anchor;
      ctx.strokeStyle = VX.rgba(C.sig, 0.5 * A); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ax + 7, ay + 4); ctx.lineTo(rx, ry); ctx.stroke();
    }
    if (assemble > 0.6) read.classList.add('on');
  });
})();
