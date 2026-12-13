/* episode.js — Fig. 02: first-person stereo views + every track of one episode on one clock. */
(function () {
  const VX = window.VX, V = VX.V, S = VX.sim, C = VX.C;
  const eyeL = document.getElementById('eyeL'), eyeR = document.getElementById('eyeR');
  const tl = document.getElementById('timeline');
  if (!tl) return;
  const playBtn = document.getElementById('epPlay'), playT = document.getElementById('epPlayT');
  const tcEl = document.getElementById('epTC'), idEl = document.getElementById('epId');

  const ep = S.episodes[0];
  const FPS = 30, N = Math.round(S.T * FPS);
  const TASK0 = 0.8, TASK1 = 8.4;

  /* ---- precompute the recording ---- */
  const F = [];
  for (let i = 0; i < N; i++) F.push(S.pose(ep, i / FPS));
  const ch = (fn) => F.map(fn);
  const wrist = [0, 1, 2].map((k) => ch((p) => p.R[1][k]));
  const head = [ch((p) => p.head.p[0]), ch((p) => p.head.p[1]), ch((p) => p.head.p[2]), ch((p) => p.head.yaw), ch((p) => p.head.pitch), ch((p) => p.head.roll)];
  // joint activity heat: speed + closure, both hands, 52 rows
  const heat = new Float32Array(N * 52);
  for (let i = 1; i < N; i++) {
    const a = F[i], b = F[i - 1];
    for (let j = 0; j < 26; j++) {
      const vr = V.dist(a.R[j], b.R[j]) * FPS, vl = V.dist(a.L[j], b.L[j]) * FPS;
      const cr = V.dist(a.R[j], a.R[1]), cl = V.dist(a.L[j], a.L[1]);
      heat[i * 52 + j] = vr * 1.6 + (0.2 - cr) * 2.2;
      heat[i * 52 + 26 + j] = vl * 1.6 + (0.2 - cl) * 2.2;
    }
  }
  for (let j = 0; j < 52; j++) heat[j] = heat[52 + j];
  let hmax = 0; for (const v of heat) hmax = Math.max(hmax, v);
  const heatCv = document.createElement('canvas'); heatCv.width = N; heatCv.height = 52;
  {
    const hc = heatCv.getContext('2d'), img = hc.createImageData(N, 52);
    for (let i = 0; i < N; i++) for (let j = 0; j < 52; j++) {
      const v = Math.pow(VX.clamp(heat[i * 52 + j] / hmax, 0, 1), 0.8);
      const o = (j * N + i) * 4;
      // black -> blue -> white ramp
      const r = v < 0.6 ? 0x5B * (v / 0.6) : 0x5B + (0xED - 0x5B) * ((v - 0.6) / 0.4);
      const g = v < 0.6 ? 0xC8 * (v / 0.6) : 0xC8 + (0xEC - 0xC8) * ((v - 0.6) / 0.4);
      const bl = v < 0.6 ? 0xF5 * (v / 0.6) : 0xF5 + (0xE7 - 0xF5) * ((v - 0.6) / 0.4);
      img.data[o] = r * 0.92; img.data[o + 1] = g * 0.92; img.data[o + 2] = bl * 0.92; img.data[o + 3] = 255;
    }
    hc.putImageData(img, 0, 0);
  }
  // real content hash of the recorded tracks
  const digest = VX.sha256(JSON.stringify({ ep: 'EP-000214', fps: FPS, wrist: wrist.map((a) => a.map((x) => +x.toFixed(4))), head: head.map((a) => a.map((x) => +x.toFixed(4))) }));
  const shortHash = digest.slice(0, 8) + '…' + digest.slice(-4);
  idEl.textContent = `EP 000214 · sha256 ${shortHash}`;

  let t = 0.6, playing = true, scrub = false, hoverX = -1;

  /* ---- first-person render ---- */
  const floor = [];
  for (let x = -0.6; x <= 0.601; x += 0.04) for (let z = -0.4; z <= 0.521; z += 0.04) floor.push([x, 0, z]);
  function renderEye(cv, p, side) {
    const { ctx, w, h } = VX.fit(cv);
    ctx.clearRect(0, 0, w, h);
    const hd = p.head, right = V.norm(V.cross(hd.f, [0, 1, 0]));
    const eye = V.add(hd.p, V.mul(right, side * 0.032));
    const up = [Math.sin(hd.roll) * 0.3, 1, 0];
    const cam = VX.camera(eye, V.add(eye, hd.f), 54, w, h, w / 2, h / 2, up);
    // floor
    for (const f of floor) {
      const q = cam.p(f); if (!q) continue;
      ctx.fillStyle = VX.rgba(C.ink, VX.clamp(0.42 - q[2] * 0.28, 0.05, 0.3));
      ctx.fillRect(q[0] - 0.7, q[1] - 0.7, 1.4, 1.4);
    }
    ctx.strokeStyle = VX.rgba(C.ink, 0.16); ctx.lineWidth = 1; ctx.beginPath();
    for (const [a, b] of S.SCENE) { const qa = cam.p(a), qb = cam.p(b); if (qa && qb) { ctx.moveTo(qa[0], qa[1]); ctx.lineTo(qb[0], qb[1]); } }
    ctx.stroke();
    // object
    const ob = p.obj;
    ctx.fillStyle = VX.rgba(C.dim, 0.7);
    for (const lp of ob.pts) { const q = cam.p([ob.base[0] + lp[0], ob.base[1] + lp[1], ob.base[2] + lp[2]]); if (q) ctx.fillRect(q[0] - 0.8, q[1] - 0.8, 1.6, 1.6); }
    // hands with keypoint overlay
    for (const [J, valid] of [[p.L, p.validL], [p.R, p.validR]]) {
      const P = J.map((x) => cam.p(x));
      ctx.setLineDash(valid ? [] : [2, 3]);
      ctx.strokeStyle = valid ? VX.rgba(C.sig, 0.85) : VX.rgba(C.hot, 0.8); ctx.lineWidth = 1;
      ctx.beginPath();
      for (const [a, b] of S.BONES) if (P[a] && P[b]) { ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); }
      ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 26; i++) {
        const q = P[i]; if (!q) continue;
        const tip = S.TIPS.includes(i);
        ctx.fillStyle = p.contact && tip && J === p.R && i !== 25 ? C.hot : valid ? C.ink : C.hot;
        ctx.fillRect(q[0] - (tip ? 2 : 1.5), q[1] - (tip ? 2 : 1.5), tip ? 4 : 3, tip ? 4 : 3);
      }
    }
    // lens vignette + reticle + corner text
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72);
    g.addColorStop(0, 'rgba(3,3,3,0)'); g.addColorStop(1, 'rgba(3,3,3,0.85)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = VX.rgba(C.ink, 0.25);
    ctx.beginPath(); ctx.moveTo(w / 2 - 6, h / 2); ctx.lineTo(w / 2 + 6, h / 2); ctx.moveTo(w / 2, h / 2 - 6); ctx.lineTo(w / 2, h / 2 + 6); ctx.stroke();
    ctx.font = `9px ${VX.MONO}`; ctx.fillStyle = VX.rgba(C.dim, 0.85);
    ctx.fillText(w < 260 ? `f ${String(p.frame).padStart(4, '0')}` : `f ${String(p.frame).padStart(4, '0')} · 30 fps`, 12, h - 12);
    ctx.textAlign = 'right';
    ctx.fillText(`L ${p.validL ? '✓' : '×'}  R ${p.validR ? '✓' : '×'}`, w - 12, h - 12);
    if (w >= 260) ctx.fillText(side < 0 ? 'x −32 mm' : 'x +32 mm', w - 12, 18);
    ctx.textAlign = 'left';
  }

  /* ---- timeline ---- */
  let layout = null, staticCv = document.createElement('canvas');
  function rows(h) {
    const R = [['ruler', 20], ['task', 22], ['step', 24], ['contact', 14], ['valid', 20], ['wrist', 50], ['head', 44], ['joints', 68], ['outcome', 18], ['proof', 18]];
    const fixed = R.reduce((s, r) => s + r[1], 0), gap = 6;
    const k = VX.clamp((h - gap * (R.length + 1)) / fixed, 0.8, 1.6);
    let y = gap; const out = {};
    for (const [name, hh] of R) { const H = Math.round(hh * (name === 'ruler' || name === 'proof' || name === 'outcome' ? 1 : k)); out[name] = { y, h: H }; y += H + gap; }
    return out;
  }
  function drawStatic(w, h, dpr) {
    staticCv.width = Math.round(w * dpr); staticCv.height = Math.round(h * dpr);
    const ctx = staticCv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gut = w < 560 ? 74 : 132, x0 = gut, x1 = w - 14;
    const R = rows(h); layout = { gut, x0, x1, R, w, h };
    const X = (tt) => x0 + (tt / S.T) * (x1 - x0);
    const tr = VX.t('episode.tracks');
    ctx.font = `8.5px ${VX.MONO}`;
    // labels + separators
    const label = { task: tr.task, step: tr.step, contact: tr.contact, valid: tr.valid, wrist: tr.wrist, head: tr.head, joints: tr.joints, outcome: tr.outcome, proof: tr.proof };
    for (const [k, r] of Object.entries(R)) {
      if (label[k]) { ctx.fillStyle = C.mute; const lt = gut < 100 ? label[k].split(' ')[0] : label[k]; ctx.fillText(lt.toUpperCase(), 12, r.y + r.h / 2 + 3); }
      ctx.fillStyle = C.line; ctx.fillRect(12, r.y + r.h + 3, w - 26, 1);
    }
    // ruler
    const ru = R.ruler;
    for (let s = 0; s <= S.T + 1e-6; s += 0.5) {
      const x = X(s), major = Math.abs(s - Math.round(s)) < 1e-6;
      ctx.fillStyle = major ? C.dim : C.faint; ctx.fillRect(x, ru.y + (major ? 8 : 13), 1, major ? 10 : 5);
      if (major && s < S.T - 0.3) { ctx.fillStyle = C.mute; ctx.fillText(`${s}s`, x + 4, ru.y + 14); }
    }
    // task
    const tk = R.task;
    ctx.fillStyle = VX.rgba(C.ink, 0.05); ctx.fillRect(X(TASK0), tk.y, X(TASK1) - X(TASK0), tk.h);
    ctx.strokeStyle = VX.rgba(C.ink, 0.5); ctx.strokeRect(X(TASK0) + 0.5, tk.y + 0.5, X(TASK1) - X(TASK0) - 1, tk.h - 1);
    ctx.fillStyle = C.ink; ctx.fillText('“Move the mug to the rack.”', X(TASK0) + 8, tk.y + tk.h / 2 + 3);
    // steps
    const st = R.step, names = VX.t('episode.steps');
    let i0 = 0;
    for (let i = 1; i <= N; i++) {
      if (i === N || F[i].step !== F[i0].step) {
        const xa = X(i0 / FPS), xb = X(i / FPS), s = F[i0].step;
        ctx.fillStyle = s % 2 ? VX.rgba(C.ink, 0.08) : VX.rgba(C.ink, 0.03); ctx.fillRect(xa, st.y, xb - xa - 1, st.h);
        ctx.fillStyle = s === 0 ? C.faint : C.dim;
        if (xb - xa > ctx.measureText(names[s]).width + 10) ctx.fillText(names[s], xa + 5, st.y + st.h / 2 + 3);
        i0 = i;
      }
    }
    // contact
    const co = R.contact;
    for (let i = 0; i < N; i++) if (F[i].contact) { ctx.fillStyle = C.hot; ctx.fillRect(X(i / FPS), co.y + 3, Math.max(1, (x1 - x0) / N + 0.5), co.h - 6); }
    // validity (L top, R bottom)
    const va = R.valid, half = va.h / 2;
    for (let i = 0; i < N; i++) {
      const x = X(i / FPS), ww = Math.max(1, (x1 - x0) / N + 0.4);
      for (const [ok, yy] of [[F[i].validL, va.y], [F[i].validR, va.y + half + 1]]) {
        ctx.fillStyle = ok ? VX.rgba(C.ink, 0.28) : C.hot;
        ctx.fillRect(x, ok ? yy + half * 0.35 : yy, ww, ok ? half * 0.3 : half - 1);
      }
    }
    ctx.fillStyle = C.faint; ctx.fillText('L', x0 - 12, va.y + half * 0.7); ctx.fillText('R', x0 - 12, va.y + half + half * 0.8);
    // curves
    const curve = (arr, r, col, alpha, lw) => {
      let mn = Infinity, mx = -Infinity; for (const v of arr) { if (v < mn) mn = v; if (v > mx) mx = v; }
      const sp = mx - mn || 1;
      ctx.strokeStyle = VX.rgba(col, alpha); ctx.lineWidth = lw; ctx.beginPath();
      arr.forEach((v, i) => { const x = X(i / FPS), y = r.y + r.h - 3 - ((v - mn) / sp) * (r.h - 6); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke(); ctx.lineWidth = 1;
    };
    curve(wrist[0], R.wrist, C.ink, 0.85, 1.2); curve(wrist[1], R.wrist, C.sig, 0.95, 1.2); curve(wrist[2], R.wrist, C.dim, 0.6, 1.2);
    head.forEach((arr, k) => curve(arr, R.head, [C.ink, C.sig, C.dim, C.ink, C.sig, C.dim][k], k < 3 ? 0.7 : 0.35, 1));
    if (w > 700) {
      ctx.fillStyle = C.ink; ctx.fillText('x', x1 + 2 - 10, R.wrist.y + 9); ctx.fillStyle = C.sig; ctx.fillText('y', x1 + 2 - 10, R.wrist.y + 21); ctx.fillStyle = C.dim; ctx.fillText('z', x1 + 2 - 10, R.wrist.y + 33);
    }
    // joints heatmap
    const jr = R.joints;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(heatCv, x0, jr.y, x1 - x0, jr.h);
    ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = 'rgba(5,5,5,0.9)'; ctx.fillRect(x0, jr.y + jr.h / 2 - 0.5, x1 - x0, 1);
    ctx.fillStyle = C.faint; ctx.fillText('R', x0 - 12, jr.y + jr.h * 0.27); ctx.fillText('L', x0 - 12, jr.y + jr.h * 0.77);
    // outcome
    const ou = R.outcome, xo = X(TASK1);
    ctx.fillStyle = C.sig; ctx.fillRect(xo - 3, ou.y + ou.h / 2 - 3, 6, 6);
    ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.fillText('✓ ' + VX.t('episode.success').toUpperCase(), xo - 10, ou.y + ou.h / 2 + 3); ctx.textAlign = 'left';
    ctx.strokeStyle = VX.rgba(C.sig, 0.5); ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(xo + 0.5, R.task.y); ctx.lineTo(xo + 0.5, ou.y + ou.h / 2); ctx.stroke(); ctx.setLineDash([]);
    // proof
    const pr = R.proof;
    ctx.fillStyle = C.dim;
    ctx.fillText(w < 560 ? `sha256 ${shortHash}` : `sha256 ${digest.slice(0, 24)}…   consent C-0412   2026-12-07T09:14:22Z`, x0, pr.y + pr.h / 2 + 3);
  }

  let lastKey = '';
  function drawTimeline() {
    const { ctx, w, h, dpr } = VX.fit(tl);
    const key = `${w}x${h}@${dpr}:${VX.lang}`;
    if (key !== lastKey) { drawStatic(w, h, dpr); lastKey = key; }
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(staticCv, 0, 0, w, h);
    const { x0, x1, R } = layout;
    const X = (tt) => x0 + (tt / S.T) * (x1 - x0);
    if (hoverX >= x0 && !scrub) { ctx.fillStyle = VX.rgba(C.ink, 0.15); ctx.fillRect(hoverX, R.ruler.y, 1, h - R.ruler.y - 6); }
    const x = X(t);
    ctx.fillStyle = 'rgba(5,5,5,0.45)'; ctx.fillRect(x + 1, R.task.y, x1 - x, R.proof.y - R.task.y - 4);
    ctx.fillStyle = C.sig; ctx.fillRect(x - 0.5, R.ruler.y, 1, h - R.ruler.y - 6);
    ctx.fillRect(x - 4, R.ruler.y, 8, 4);
    // live values beside the playhead
    const p = F[Math.min(N - 1, Math.floor(t * FPS))];
    ctx.font = `8.5px ${VX.MONO}`;
    const lbl = `${VX.f3(p.R[1][0])} ${VX.f3(p.R[1][1])} ${VX.f3(p.R[1][2])}`;
    const tw = ctx.measureText(lbl).width;
    const lx = x + 8 + tw > x1 ? x - 8 - tw : x + 8;
    ctx.fillStyle = 'rgba(5,5,5,0.85)'; ctx.fillRect(lx - 3, R.wrist.y + 1, tw + 6, 13);
    ctx.fillStyle = C.ink; ctx.fillText(lbl, lx, R.wrist.y + 11);
    return p;
  }

  /* ---- interaction ---- */
  const tFromX = (cx) => { const r = tl.getBoundingClientRect(); const { x0, x1 } = layout; return VX.clamp(((cx - r.left - x0) / (x1 - x0)) * S.T, 0, S.T - 0.001); };
  tl.addEventListener('pointerdown', (e) => { if (!layout) return; scrub = true; tl.setPointerCapture(e.pointerId); t = tFromX(e.clientX); loop.kick(); });
  tl.addEventListener('pointermove', (e) => { const r = tl.getBoundingClientRect(); hoverX = e.clientX - r.left; if (scrub) t = tFromX(e.clientX); });
  tl.addEventListener('pointerleave', () => { hoverX = -1; });
  const stop = () => { scrub = false; };
  tl.addEventListener('pointerup', stop); tl.addEventListener('pointercancel', stop);
  function syncBtn() { playBtn.classList.toggle('paused', !playing); playT.textContent = playing ? VX.t('episode.pause') : VX.t('episode.play'); }
  playBtn.addEventListener('click', () => { playing = !playing; syncBtn(); });
  VX.onLang.push(() => { syncBtn(); lastKey = ''; });
  if (document.fonts) { document.fonts.ready.then(() => (lastKey = '')); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => (lastKey = '')); }
  syncBtn();

  const fig = tl.closest('.fig');
  const loop = VX.animate(fig, (dt) => {
    if (playing && !scrub) { t += dt; if (t >= S.T) t -= S.T; }
    const p = drawTimeline();
    renderEye(eyeL, p, -1); renderEye(eyeR, p, 1);
    tcEl.textContent = VX.tc(t);
  });
})();
