/* home.js — the home page picture: one continuous camera move, driven by scroll. It stands beside the text, never under it.
   0 a person demonstrates and a robot carries on · 1 the studio · 2 the manufacturer network · 3 the production line. */
(function () {
  const VX = window.VX, V = VX.V, T = VX.set, SIM = VX.sim, M = T.M;
  /* ---------- the two beams over the closing section: painted once, small, and scaled up ---------- */
  const bc = document.getElementById('beams');
  function beams() {
    const w = bc.clientWidth, h = bc.clientHeight, k = 0.16; if (!w) return; bc.width = Math.round(w * k); bc.height = Math.round(h * k); const c = bc.getContext('2d'), m = w / 2, sm = w < 640, a = sm ? 150 : 230, b = sm ? 90 : 150, y0 = h - (sm ? 200 : 168), y1 = h - (sm ? 180 : 142);
    const tx = bc.parentElement.querySelector('.lede').getBoundingClientRect().bottom - bc.getBoundingClientRect().top, q = Math.min(0.8, tx / h); // the light stays low behind the words and rises below them
    c.globalCompositeOperation = 'lighter'; c.filter = `blur(${16 * k}px)`; c.scale(k, k);
    for (const [x0, x1, col] of [[sm ? -0.08 : 0.09, sm ? 0 : 0.12, '255,190,107'], [sm ? 1 : 0.88, sm ? 1.08 : 0.91, '120,175,255']]) {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(${col},.05)`); g.addColorStop(q, `rgba(${col},${sm ? 0.13 : 0.3})`); g.addColorStop(Math.min(0.96, q + 0.2), `rgba(${col},.62)`); g.addColorStop(1, `rgba(${col},.74)`); c.fillStyle = g; c.beginPath();
      [[x0 * w, 0], [x1 * w, 0], [m + a, y0], [m + b, y1], [m - b, y1], [m - a, y0]].forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill();
    }
  }
  if (bc) { beams(); new ResizeObserver(beams).observe(bc); }

  const cv = document.getElementById('film');
  if (!cv) return;
  const S = VX.Stage(cv, { seg: 24, maxCap: 5200, maxBox: 3200, scan: true, px: 1.45e6 });
  if (!S) { // no WebGL: one still picture per section
    document.documentElement.classList.add('no-gl'); const el = Array.from(document.querySelectorAll('.step'));
    const turn = () => { let i = 0; el.forEach((e, k) => { if (e.getBoundingClientRect().top < innerHeight * 0.5) i = k; }); cv.style.backgroundImage = `url(assets/still-${i + 1}.jpg)`; };
    addEventListener('scroll', turn, { passive: true }); turn(); return;
  }
  const acts = Array.from(document.querySelectorAll('.step')), strips = Array.from(document.querySelectorAll('.strip>[data-s]'));
  const FL = T.FLOOR, mix = VX.mix, clamp = VX.clamp, H = VX.hash;
  const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const qs = new URLSearchParams(location.search);

  /* ---------- studio controls ---------- */
  const st = { set: 'line' }, MOOD = { line: [1, 1, 1], kitchen: [1.05, 0.10, 0.85], depot: [0.30, 1, 0.75] }; // warm, cool, fill
  if (MOOD[qs.get('set')]) st.set = qs.get('set');
  let shown = st.set, lit = 1;             // the set on stage, and how far its light is up
  const Lt = { w: 1, c: 1, k: 1 };         // eased light levels
  const ctl = document.getElementById('studioCtl');
  function mark() { if (ctl) ctl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(st.set === b.dataset.k))); }
  if (ctl) ctl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.set = b.dataset.k; mark(); });
  mark();

  /* ---------- the scan: a sheet of light passes over the task and the person's hands become the robot's, in mid-motion ---------- */
  const TURN = [4.1, 12.0], who = Array.from(document.querySelectorAll('#who>span')); let sc = 0, side = -1;
  const DT = 0.07; let trail = null; const path = () => trail || (trail = Array.from({ length: Math.round(SIM.T / DT) }, (_, i) => SIM.pose(SIM.episodes[0], i * SIM.T / Math.round(SIM.T / DT)).obj.base).map((b) => [b[0], b[1] + 0.05, b[2]]));
  VX.onLang.push(mark);

  /* ---------- network: eight cut-away halls ---------- */
  const HALLS = [
    { p: [6.6, 3.0], y: -0.30 }, { p: [10.4, 8.2], y: -0.18 }, { p: [5.0, 9.0], y: -0.05 }, { p: [0.4, 6.6], y: 0.05 },
    { p: [-0.6, 11.6], y: 0.0 }, { p: [-5.4, 3.4], y: 0.34 }, { p: [-10.4, 7.4], y: 0.22 }, { p: [-5.4, 9.4], y: 0.10 }
  ].map((h, i) => ({ ...h, i, o: [h.p[0], 0, h.p[1]], on: 0 }));
  /* floor routes from each hall to the studio bench; they run between the halls and enter from the open side */
  const LINKS = [[[-0.38], [0.86]], [[5.95], [3.07], [-0.22], [0.86]], [[6.25], [2.91], [-0.06], [0.86]], [[4.2], [2.75], [0.10], [0.86]],
    [[9.2], [-2.42], [-0.22], [-0.86]], [[-0.54], [-0.86]], [[-0.70], [-0.86]], [[6.6], [-2.58], [-0.38], [-0.86]]].map((c, i) => {
    const h = HALLS[i], d = 1.70, L = [[h.o[0] - Math.sin(h.y) * d, h.o[2] - Math.cos(h.y) * d]], len = []; let t = 0;
    c.forEach(([v], k) => { const q = L[L.length - 1]; L.push(k % 2 ? [v, q[1]] : [q[0], v]); const l = Math.hypot(L[k + 1][0] - q[0], L[k + 1][1] - q[1]); len.push(l); t += l; });
    return { L, len, t };
  });
  const along = (K, d) => { let k = 0; while (k < K.len.length - 1 && d > K.len[k]) { d -= K.len[k]; k++; } const u = clamp(d / (K.len[k] || 1), 0, 1); return [mix(K.L[k][0], K.L[k + 1][0], u), mix(K.L[k][1], K.L[k + 1][1], u)]; };

  function hall(h, t, on) {
    const G = T.group(S, h.o, h.y), W = 2.1, D = 1.55, y0 = FL;
    G.box([0, y0 + 0.03, 0], [W + 0.06, 0.03, D + 0.06], null, 0.01, M.wall);
    G.box([0, y0 + 0.62, D], [W, 0.60, 0.035], null, 0.006, M.wall); G.box([-W, y0 + 0.50, 0.25], [0.035, 0.48, D - 0.25], null, 0.006, M.wall);
    for (let k = 0; k < 4; k++) { // saw-tooth roof over the back bay
      const x = -W + 0.525 + k * 1.05;
      G.box([x, y0 + 1.42, D - 0.42], [0.56, 0.022, 0.46], VX.Q.axis([0, 0, 1], 0.42), 0.006, M.wall2);
      G.box([x + 0.50, y0 + 1.42, D - 0.42], [0.012, 0.22, 0.46], null, 0.004, T.glow(h.i % 2 ? T.COOL : T.WARM, 0.9 * on));
      G.box([x, y0 + 1.20, D], [0.525, 0.03, 0.035], null, 0.004, M.wall);
    }
    for (const x of [-W + 0.05, 0, W - 0.05]) G.box([x, y0 + 0.62, D - 0.86], [0.022, 0.60, 0.022], null, 0.004, M.leg);
    const kinds = [[0, 3, 1], [2, 0, 3], [1, 0, 2], [3, 2, 0], [0, 1, 3], [2, 3, 0], [0, 1, 2], [3, 0, 1]][h.i];
    kinds.forEach((k, j) => { const g = T.group(S, G.T([-1.32 + j * 1.32, 0.06, -0.35 + (j % 2) * 0.55]), h.y + (j % 2 ? Math.PI : 0)); T.station(g, k, t, h.i * 3 + j); });
    if (on > 0.01) {
      const col = V.lerp(h.i % 2 ? T.COOL : T.WARM, T.WHITE, 0.25);
      for (let j = 0; j < 3; j++) { const q = G.T([-1.32 + j * 1.32, 1.05, 0.05]); S.lamp(q, col, 8.5 * on, 4.4, 0.42); S.beam(q, [q[0], FL, q[2]], 0.05, 1.0, col, 0.085 * on); }
    }
  }

  /* ---------- production line, along +x at z = LZ ---------- */
  const LZ = -5.0, STEP = 2.15, NMOD = 9;
  const mods = Array.from({ length: NMOD }, (_, i) => ({ k: i % 5, i, x: i * STEP, y: 1, lift: 0 }));
  const LCOL = [T.WARM, T.COOL], SWAP = [2, 4]; let hoist = 0;
  function module(m, t) {
    const G = T.group(S, [m.x, m.lift, LZ], Math.PI / 2);
    T.gantry(G, 1.18, 2.35);
    const P = (x, y, z, yaw) => T.group(S, G.T([x, y, z]), Math.PI / 2 + yaw);
    const k = m.k;
    if (k === 0) { for (const s of [-1, 1]) { const g = P(s * 0.86, 0, 0, s * Math.PI / 2); T.person(g, t, m.i + s); g.box([0, -0.03, 0.08], [0.34, 0.022, 0.20], null, 0.006, M.bench); g.box([0, -0.48, 0.08], [0.03, 0.42, 0.03], null, 0.004, M.leg); } }
    if (k === 1) { G.box([-0.96, 0.25, 0], [0.025, 1.12, 0.40], null, 0.006, M.wall); G.box([-0.80, -0.06, 0], [0.16, 0.022, 0.38], null, 0.006, M.wood); G.box([-0.82, -0.50, 0], [0.14, 0.41, 0.36], null, 0.008, M.wall2); G.box([-0.84, 0.70, 0], [0.12, 0.22, 0.38], null, 0.008, M.wall2); T.person(P(0.86, 0, 0, Math.PI / 2), t, m.i); T.part(G, [-0.80, -0.035, 0.12], 'bottle'); T.part(G, [-0.80, -0.035, -0.10], 'mug'); }
    if (k === 2) { for (const s of [-1, 1]) T.camRig(S, [...G.T([s * 0.74, 0.42, 0]), FL + m.lift], G.T([0, -0.15, 0]), true); T.camRig(S, [...G.T([0.0, 0.96, 0]), FL + 2.24 + m.lift], G.T([0, 0, 0.001]), true); }
    if (k === 3) { const a = t * 0.9 + m.i, f = [0.10 * Math.sin(a), -0.02 + 0.10 * (0.5 + 0.5 * Math.sin(a * 2)), 0.20 * Math.cos(a)]; const g = P(0, 0, 0, 0); g.box([-0.80, -0.50, 0], [0.16, 0.42, 0.20], null, 0.01, M.gear2); T.arm(g, [-0.80, -0.08, 0], V.add(f, [0, 0.16, 0]), [0, -1, 0]); g.box(V.add(f, [0, 0.12, 0]), [0.03, 0.035, 0.055], null, 0.008, M.joint); T.person(P(0.88, 0, 0, Math.PI / 2), t, m.i); }
    if (k === 4) { for (const s of [-1, 1]) { G.box([s * 0.86, 0.36, 0], [0.018, 0.24, 0.36], VX.Q.axis([0, 0, 1], s * 0.14), 0.006, M.gear); G.box([s * 0.838, 0.36, 0], [0.004, 0.205, 0.325], VX.Q.axis([0, 0, 1], s * 0.14), 0.002, T.glow(s > 0 ? T.COOL : T.WARM, 0.55)); G.box([s * 0.9, -0.38, 0], [0.03, 0.54, 0.05], null, 0.006, M.gear2); } }
  }
  function belt(t, on) {
    const x0 = -4.2, x1 = NMOD * STEP + 4, xc = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    S.box([xc, -0.27, LZ], [hw, 0.030, 0.30], null, 0.01, M.joint); for (const s of [-1, 1]) S.box([xc, -0.25, LZ + s * 0.33], [hw, 0.045, 0.022], null, 0.006, M.steel);
    for (let x = x0 + 0.6; x < x1; x += STEP) for (const s of [-1, 1]) S.box([x + 0.45, -0.60, LZ + s * 0.28], [0.025, 0.31, 0.025], null, 0.004, M.leg);
    for (const x of [x0 + 0.25, x1 - 0.25]) S.box([x, -0.10, LZ], [0.45, 0.22, 0.40], null, 0.02, M.gear2);
    const run = x1 - x0 - 0.6, N = 26;
    for (let i = 0; i < N; i++) {
      const x = x0 + ((i / N * run + t * 0.34) % run) + 0.3, f = clamp(x / (NMOD * STEP * 0.8), 0, 1);
      const c = V.lerp([0.30, 0.29, 0.28], [0.95, 0.95, 0.95], f); S.box([x, -0.155, LZ + 0.02 * Math.sin(i * 7)], [0.13, 0.085, 0.13], VX.Q.axis([0, 1, 0], 0.10 * Math.sin(i * 3)), 0.008, { c, r: 0.5, e: 0.5 * f * on, id: 3 });
    }
  }

  /* ---------- camera ---------- */
  const KEY = [
    { eye: [0.36, 0.40, -1.52], tgt: [0.06, 0.200, 0.0], fov: 31, sx: 0, sy: 0, fog: [0.12, 3.5] },
    { eye: [2.05, 0.95, -3.55], tgt: [-0.1, 0.34, 0.25], fov: 40, sx: 0, sy: 0, fog: [0.10, 5] },
    { eye: [2.2, 7.4, -9.6], tgt: [0.1, -1.0, 4.6], fov: 42, sx: 0, sy: 0, fog: [0.035, 13] },
    { eye: [-4.0, 0.98, LZ - 0.36], tgt: [8, -0.62, LZ + 0.02], fov: 44, sx: 0, sy: 0.06, fog: [0.085, 5] }
  ];
  const L3 = V.lerp;
  const blend = (a, b, t) => ({ eye: L3(a.eye, b.eye, t), tgt: L3(a.tgt, b.tgt, t), fov: mix(a.fov, b.fov, t), sx: mix(a.sx == null ? 0 : a.sx, b.sx == null ? (a.sx || 0) : b.sx, t), sy: mix(a.sy || 0, b.sy == null ? (a.sy || 0) : b.sy, t), fog: [mix(a.fog[0], (b.fog || a.fog)[0], t), mix(a.fog[1], (b.fog || a.fog)[1], t)] });

  let u = 0, time = 0, simT = 2.7, px = 0, py = 0, mx = 0, my = 0, first = true;
  const fixU = qs.has('u') ? parseFloat(qs.get('u')) : null; if (qs.has('st')) simT = parseFloat(qs.get('st'));
  addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  if (qs.has('sc')) sc = parseFloat(qs.get('sc'));
  let tops = []; const measure = () => { tops = acts.map((a) => a.offsetTop); }; // read the layout once, not on every frame
  measure(); addEventListener('resize', measure); addEventListener('load', measure); if ('ResizeObserver' in window) acts.forEach((a) => new ResizeObserver(measure).observe(a));
  function goal() {
    if (fixU != null) return fixU;
    const y = scrollY + tops[0]; let i = 0; // a section is current when its words reach the first line of reading
     while (i < acts.length - 1 && y >= tops[i + 1]) i++;
    if (i >= acts.length - 1) return i;
    const a = tops[i], b = tops[i + 1]; return i + sm(((y - a) / (b - a) - 0.16) / 0.68);
  }

  /* the recorded motion: the path of the part, past and next two seconds, and the joints while the scan passes */
  function ink(p, k) {
    const f = 1 - sm(u / 0.35), W = path(), n = W.length, i0 = simT / SIM.T * n, q = (i) => S.project(W[((i % n) + n) % n]), m = Math.floor(i0), hd = S.project([p.obj.base[0], p.obj.base[1] + 0.05, p.obj.base[2]]), z = Math.max(0.8, cv.clientHeight / 760); let a = hd;
    for (let i = 0; i < 34; i++) { const b = q(m - i); S.ink(a, b, 0.8 * z, [1, 1, 1], 0.85 * f * (1 - i / 34)); a = b; }
    for (let i = 1; i < 34; i++) { const b = q(m + i); if (i > 1 && i % 2) S.ink(b, b, 1.15 * z, [1, 1, 1], 0.60 * f * (1 - i / 34)); }
    if (k > 0.01) { const Q = p.R.map((x) => S.project(x)); for (const [i, j] of SIM.BONES) S.ink(Q[i], Q[j], 0.8 * z, [0.86, 0.93, 1], 0.75 * k * f); Q.forEach((b, i) => { if (i) S.ink(b, b, 2.1 * z, [1, 1, 1], k * f); }); }
  }
  let shownStrip = -1;
  function draw(dt) {
    time += dt; simT = (simT + dt * 0.8) % SIM.T;
    const g = goal(); u = first ? g : u + (g - u) * Math.min(1, dt * 5.5);
    const e = first ? 1 : Math.min(1, dt * 3);
    px += (mx - px) * Math.min(1, dt * 2.5); py += (my - py) * Math.min(1, dt * 2.5);
    const W = (k) => clamp(1 - Math.abs(u - k), 0, 1), wS = sm(W(1) * 1.4), wN = sm(clamp((u - 1.25) / 0.6, 0, 1)) * (1 - sm(clamp((u - 2.15) / 0.55, 0, 1))), wL = sm(clamp((u - 2.2) / 0.7, 0, 1));
    const md = MOOD[shown]; if (lit < 0.05 || first) { Lt.w = md[0]; Lt.c = md[1]; Lt.k = md[2]; }
    if (shown !== st.set) { lit -= dt * 3; if (lit <= 0 || first) { shown = st.set; lit = first ? 1 : 0; } } else lit = Math.min(1, lit + dt * 1.8); // blackout, change the set, lights up

    const p = SIM.pose(SIM.episodes[0], simT);
    if (!qs.has('sc')) sc = clamp(sc + (u < 0.06 && simT > TURN[0] && simT < TURN[1] ? 1 : -1) * dt / 1.9, 0, 1);
    const xs = mix(0.86, -0.72, sc), glowK = sc > 0 && sc < 1 ? Math.min(1, sc * 8, (1 - sc) * 8) : 0;
    if (side !== (sc > 0.5 ? 1 : 0)) { side = sc > 0.5 ? 1 : 0; who.forEach((el, i) => el.classList.toggle('on', i === side)); } // the names stand below the picture
    S.begin();
    S.box([0, FL - 0.05, 4], [46, 0.05, 46], null, 0.01, M.floor);
    const G = T.group(S, [0, 0, 0], 0);
    /* main bench */
    if (u < 2.75) { T.bench(G); T.fixtures(G, 'mug'); T.part(G, p.obj.base, 'mug', p.obj.yaw);
      const body = u > 0.3; if (sc < 1) { S.tag = 1; T.operator(G, p, { body }); } if (sc > 0) { S.tag = 2; T.humanoid(G, p, { body, m: M.dark, j: M.bright }); } S.tag = 0;
    }

    /* studio: it is always there, scrolling brings the light up */
    const up = sm(clamp((u - 0.12) / 0.6, 0, 1)) * (1 - 0.85 * sm(clamp((u - 1.35) / 0.5, 0, 1)));
    if (u > 0.015 && u < 2.7) {
      const B = T.group(S, [0, 0, T.SB], 0), k = 0.80 * up * sm(lit) * Lt.k, wc = V.lerp(T.WARM, T.WHITE, clamp(Lt.c, 0, 1));
      T.walls(B); T.SETS[shown](B, 0, up * sm(lit) * Lt.k);
      T.truss(S, [-2.3, 2.84, -0.25], [2.3, 2.84, -0.25]);
      T.camRig(S, [-1.30, 0.42, -1.05, FL], [0, 0.1, 0], true); T.camRig(S, [1.16, 0.62, -0.95, FL], [0, 0.1, 0], true);
      for (const x of [-1, 0, 1]) S.lamp(B.T([x * 1.02, 1.42, 0.62]), V.lerp(T.WHITE, wc, 0.6), k, 3.8, 0.3);
      S.lamp([0.3, 2.3, -1.9], T.COOL, k * 0.55, 5, 0.3);
    }
    /* network */
    if (u > 1.05 && u < 2.98) {
      HALLS.forEach((h, i) => {
        const on = (0.55 + 0.45 * sm((Math.sin(time * 0.5 + i * 2.1) + 1) / 2)) * sm(clamp((wN - 0.10 - i * 0.075) / 0.32, 0, 1)); h.on = on;
        hall(h, time, on);
        const K = LINKS[i], col = i % 2 ? T.COOL : T.WARM, y = FL + 0.012;
        for (let k = 0; k < K.len.length; k++) { const a = K.L[k], b = K.L[k + 1]; S.box([(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], [Math.abs(a[0] - b[0]) / 2 + 0.012, 0.006, Math.abs(a[1] - b[1]) / 2 + 0.012], null, 0.002, T.glow(col, 0.42 * on)); }
        for (let j = 0; j < 4; j++) { const q = along(K, ((j / 4 + time * 0.055 + i * 0.13) % 1) * K.t); S.box([q[0], y + 0.04, q[1]], [0.065, 0.04, 0.065], null, 0.01, T.glow(T.WHITE, 2.6 * on)); }
      });
    }
    /* line */
    if (u > 2.02) {
      belt(time, wL);
      /* one equipment module at a time is hoisted out of the line and another one lowered into its place */
      if (u > 2.9) hoist += dt / 8.5; else hoist = Math.floor(hoist);
      const act = SWAP[Math.floor(hoist) % SWAP.length], h = hoist % 1, z = h < 0.30 ? sm(h / 0.30) : h < 0.36 ? 1 : 1 - sm((h - 0.36) / 0.30);
      mods.forEach((m) => {
        const a = sm(clamp((u - 2.30 - m.i * 0.05) / 0.26, 0, 1)); m.lift = 0; if (m.i === act) { m.lift = z * 4.4; if (h > 0.33 && m.n !== Math.floor(hoist)) { m.n = Math.floor(hoist); m.k = m.k === 2 ? 4 : 2; } }
        module(m, time);
        const col = V.lerp(LCOL[m.i % 2], T.WHITE, 0.12 + 0.7 * clamp(m.i / 7, 0, 1)), q = [m.x, FL + 2.26 + m.lift, LZ], on = a * wL * (1 - 0.7 * clamp(m.lift, 0, 1));
        S.box([q[0], q[1], q[2]], [0.16, 0.014, 0.52], null, 0.004, T.glow(col, 5 * on)); S.lamp([q[0], q[1] - 0.04, q[2]], col, 9.5 * on, 4.6, 0.36); S.beam(q, [q[0], FL, q[2]], 0.16, 1.05, col, 0.05 * on);
      });
      for (const s of [-1, 1]) S.lamp([-2.3, 1.7, LZ + s * 0.9], s > 0 ? T.WARM : T.COOL, 3.4 * wL, 5, 0.25);
    }

    /* lights: a pair that never leaves the subject */
    const sw = Math.sin(time * 0.22) * 0.10, hx = px * 0.28 * (1 - clamp(u, 0, 1)), A = [1.30 + sw + hx, 2.45, 0.42 + py * 0.2], B = [-1.30 + sw * 0.6 + hx, 2.45, 0.42 - py * 0.2];
    const s1 = sm(clamp(u, 0, 1)), hw = mix(1.12, 0.72, sc), hc = mix(0.78, 1.18, sc), aim = [-0.02, 0, -0.04];
    const l0 = L3(A, [1.62 + sw * 2, 2.36, -0.25], s1), l1 = L3(B, [-1.62 + sw * 2, 2.36, -0.25], s1);
    const ang = mix(7.4, 13.5, s1), base = mix(2.7, 2.1, s1) * (1 - wL), w1 = mix(hw, Lt.w * mix(1, sm(lit), 0.7), wS), c1 = mix(hc, Lt.c * mix(1, sm(lit), 0.7), wS);
    if (s1 < 0.98) S.lamp([0.36, 0.98, 0.36], V.lerp(T.WARM, T.WHITE, 0.6), 1.1 * (1 - s1), 1.06, 0.1); // a little light on the arm
    if (u < 2.8) { T.lampHead(S, l0, aim, T.WARM, 16 * w1); T.lampHead(S, l1, aim, T.COOL, 16 * c1); for (const l of [l0, l1]) S.cap([l[0], l[1] + 0.09, l[2]], [l[0], 2.74, l[2]], 0.016, 0.016, M.gear2, 0.2); }

    let i = clamp(Math.floor(u), 0, 2); const f = sm(u - i); let c = blend(KEY[i], KEY[i + 1], f);
    const ym = u > 2.4 ? 0.25 : 1, yaw = (Math.sin(time * 0.13) * 0.05 + px * 0.07) * ym, pit = (Math.sin(time * 0.17) * 0.012 - py * 0.02) * ym;
    const d = V.sub(c.eye, c.tgt), r = V.rotY(d, yaw), eye = V.add(c.tgt, [r[0], r[1] + V.len(d) * pit, r[2]]);
    const asp = cv.clientWidth / Math.max(1, cv.clientHeight), back = 1 + clamp(1.45 - asp, 0, 0.7) * 0.75 * wN; if (back > 1) for (let k = 0; k < 3; k++) eye[k] = c.tgt[k] + (eye[k] - c.tgt[k]) * back;
    S.render({
      eye, tgt: c.tgt, fov: c.fov, sx: c.sx, sy: c.sy, scan: sc > 0 && sc < 1 ? [xs, 7 * glowK, 0, 0] : null, edge: innerWidth > 1020 ? [0.16, 0, 0.05, 0.03] : [0, 0, 0.05, 0.10], ink: u < 0.4 ? () => ink(p, glowK) : null, exp: 1.12, haze: mix(0.105, 0.044, s1) * (1 - 0.6 * wN), fog: [c.fog[0] / back, c.fog[1] * back], time,
      amb: L3([0.005, 0.006, 0.008], [0.020, 0.023, 0.030], wS), grain: 0.055,
      lights: [{ p: l0, t: aim, ang, soft: 0.4, c: T.WARM, k: base * w1, blur: 0.0036 }, { p: l1, t: aim, ang, soft: 0.4, c: T.COOL, k: base * c1, blur: 0.0036 }]
    });
    const near = Math.round(clamp(u, 0, acts.length - 1)); if (near !== shownStrip) { shownStrip = near; strips.forEach((el) => { el.hidden = +el.dataset.s !== near; }); }
    if (first) { first = false; document.documentElement.classList.add('film-on'); }
    S.pace();
  }

  VX.film = { S, draw, st, HALLS, LINKS, get sc() { return sc; }, get u() { return u; } };
  if (fixU != null) { draw(1 / 60); draw(1 / 60); if (!VX.STATIC) VX.animate(cv, draw); return; }
  /* run only while the acts are on screen */
  const zone = document.getElementById('story');
  VX.animate(zone, draw);
})();
