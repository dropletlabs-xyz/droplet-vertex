/* sim.js — a procedural recorded episode: two 26-joint hands (OpenXR layout), a head camera,
   one object moved from a sink to a rack. Everything is a pure function of time, so every
   figure (hero, stereo views, timeline, retargeting) can sample the same "recording". */
(function () {
  const VX = window.VX, V = VX.V;
  const T = 9.6; // seconds per episode

  const JOINTS = ['PALM', 'WRIST',
    'THUMB_METACARPAL', 'THUMB_PROXIMAL', 'THUMB_DISTAL', 'THUMB_TIP',
    'INDEX_METACARPAL', 'INDEX_PROXIMAL', 'INDEX_INTERMEDIATE', 'INDEX_DISTAL', 'INDEX_TIP',
    'MIDDLE_METACARPAL', 'MIDDLE_PROXIMAL', 'MIDDLE_INTERMEDIATE', 'MIDDLE_DISTAL', 'MIDDLE_TIP',
    'RING_METACARPAL', 'RING_PROXIMAL', 'RING_INTERMEDIATE', 'RING_DISTAL', 'RING_TIP',
    'LITTLE_METACARPAL', 'LITTLE_PROXIMAL', 'LITTLE_INTERMEDIATE', 'LITTLE_DISTAL', 'LITTLE_TIP'];
  const BONES = [[1, 2], [2, 3], [3, 4], [4, 5]];
  for (let f = 0; f < 4; f++) { const b = 6 + f * 5; BONES.push([1, b], [b, b + 1], [b + 1, b + 2], [b + 2, b + 3], [b + 3, b + 4]); }
  const PALM_LINKS = [[3, 7], [7, 12], [12, 17], [17, 22], [2, 6], [6, 11], [11, 16], [16, 21]];
  const TIPS = [5, 10, 15, 20, 25];

  /* ---- hand geometry, local coords: [u distal, v thumb-side, n palmar] in metres ---- */
  const FINGERS = [
    { mb: [0.010, 0.017, 0.004], kn: [0.088, 0.026, 0.003], L: [0.042, 0.025, 0.021], sp: 0.10, k: 0.95 },
    { mb: [0.010, 0.005, 0.004], kn: [0.092, 0.006, 0.003], L: [0.046, 0.028, 0.023], sp: 0.0, k: 1.0 },
    { mb: [0.010, -0.007, 0.004], kn: [0.087, -0.013, 0.003], L: [0.043, 0.027, 0.022], sp: -0.09, k: 1.05 },
    { mb: [0.010, -0.017, 0.003], kn: [0.077, -0.030, 0.002], L: [0.034, 0.021, 0.019], sp: -0.20, k: 1.12 }
  ];
  const TH = {
    cmc: [0.020, 0.020, 0.014], L: [0.045, 0.032, 0.027],
    open: [[0.55, 0.78, 0.28], [0.72, 0.64, 0.25], [0.82, 0.52, 0.22]],
    wide: [[0.42, 0.88, 0.20], [0.52, 0.84, 0.15], [0.60, 0.78, 0.12]],
    close: [[0.62, 0.50, 0.60], [0.52, 0.08, 0.85], [0.28, -0.28, 0.92]]
  };

  function handLocal(g) {
    const P = new Array(26);
    P[1] = [0, 0, 0];
    P[0] = [0.048, 0, 0.008];
    const s = g < 0 ? Math.min(1, -g / 0.3) : Math.min(1, g);
    const tgt = g < 0 ? TH.wide : TH.close;
    let p = TH.cmc; P[2] = p;
    for (let i = 0; i < 3; i++) { p = V.add(p, V.mul(V.norm(V.lerp(TH.open[i], tgt[i], s)), TH.L[i])); P[3 + i] = p; }
    for (let fi = 0; fi < 4; fi++) {
      const F = FINGERS[fi], b = 6 + fi * 5;
      let a1, a2, a3, sp = F.sp;
      if (g < 0) { a1 = 0.12 - 0.15 * s; a2 = 0.18 - 0.16 * s; a3 = 0.10 - 0.08 * s; sp *= 1 + 0.6 * s; }
      else { const q = Math.min(1, g * F.k); a1 = 0.12 + 1.2 * q; a2 = 0.18 + 1.27 * q; a3 = 0.10 + 0.75 * q; sp *= 1 - 0.6 * q; }
      const du = Math.cos(sp), dv = Math.sin(sp);
      const dir = (a) => [Math.cos(a) * du, Math.cos(a) * dv, Math.sin(a)];
      P[b] = F.mb; P[b + 1] = F.kn;
      let q = F.kn, a = a1;
      q = V.add(q, V.mul(dir(a), F.L[0])); P[b + 2] = q;
      a += a2; q = V.add(q, V.mul(dir(a), F.L[1])); P[b + 3] = q;
      a += a3; q = V.add(q, V.mul(dir(a), F.L[2])); P[b + 4] = q;
    }
    return P;
  }

  // Hand frame from roll / pitch / yaw. side: 1 right hand, -1 left hand (mirror).
  function handFrame(o, side) {
    const cr = Math.cos(o.r), sr = Math.sin(o.r);
    const u = [0, 0, -1];
    const v = side > 0 ? [-cr, sr, 0] : [cr, sr, 0];
    const n = side > 0 ? V.cross(v, u) : V.cross(u, v);
    const yaw = side > 0 ? o.y : -o.y;
    const tf = (a) => V.rotY(V.rotX(a, o.p), yaw);
    return { u: tf(u), v: tf(v), n: tf(n) };
  }

  /* ---- scene ---- */
  const A = [-0.17, 0, 0.0], B = [0.20, 0.035, -0.14];
  const REST = [0.15, 0.075, 0.15];
  const ORI_REST = { r: 0.12, p: -0.30, y: 0.12 };
  const ORI_GRASP = { r: 1.30, p: -0.10, y: 0.28 };
  const OBJECTS = [
    { k: 'mug', r: 0.040, h: 0.095, hg: 0.045, g: 0.60 },
    { k: 'bottle', r: 0.032, h: 0.21, hg: 0.07, g: 0.70 },
    { k: 'box', r: 0.036, h: 0.12, hg: 0.055, g: 0.58 }
  ];
  const STEP_OF_SEG = [0, 1, 1, 2, 3, 4, 5, 6, 7, 7, 0];

  function graspWrist(P, obj) {
    const f = handFrame(ORI_GRASP, 1);
    const Q = V.add(P, [0, obj.hg, 0]);
    return V.sub(V.sub(Q, V.mul(f.n, obj.r + 0.024)), V.mul(f.u, 0.060));
  }

  const episodes = OBJECTS.map((obj, i) => {
    const fG = handFrame(ORI_GRASP, 1);
    const GA = graspWrist(A, obj), GB = graspWrist(B, obj);
    const back = (W) => V.add(V.sub(W, V.mul(fG.n, 0.075)), [0, 0.035, 0]);
    const g1 = obj.g;
    const K = [
      { t: 0.0, w: REST, o: ORI_REST, g: 0.12 },
      { t: 0.8, w: REST, o: ORI_REST, g: 0.12 },
      { t: 2.2, w: back(GA), o: ORI_GRASP, g: -0.28 },
      { t: 2.8, w: GA, o: ORI_GRASP, g: -0.22 },
      { t: 3.3, w: GA, o: ORI_GRASP, g: g1 },
      { t: 3.9, w: V.add(GA, [0, 0.10, 0]), o: ORI_GRASP, g: g1 },
      { t: 5.4, w: V.add(GB, [0, 0.085, 0]), o: ORI_GRASP, g: g1, arc: 0.09 },
      { t: 6.0, w: GB, o: ORI_GRASP, g: g1 },
      { t: 6.5, w: GB, o: ORI_GRASP, g: -0.22 },
      { t: 7.1, w: back(GB), o: ORI_GRASP, g: -0.15 },
      { t: 8.4, w: REST, o: ORI_REST, g: 0.12 },
      { t: 9.6, w: REST, o: ORI_REST, g: 0.12 }
    ];
    return { i, obj, K, pts: objectPoints(obj) };
  });

  const wrapT = (t) => ((t % T) + T) % T;

  function sampleK(K, t) {
    t = wrapT(t);
    let i = 0;
    while (i < K.length - 2 && t >= K[i + 1].t) i++;
    const a = K[i], b = K[i + 1];
    const s = VX.smooth((t - a.t) / (b.t - a.t));
    let w = V.lerp(a.w, b.w, s);
    if (b.arc) w = [w[0], w[1] + Math.sin(Math.PI * s) * b.arc, w[2]];
    const o = { r: VX.mix(a.o.r, b.o.r, s), p: VX.mix(a.o.p, b.o.p, s), y: VX.mix(a.o.y, b.o.y, s) };
    return { w, o, g: VX.mix(a.g, b.g, s), seg: i };
  }

  function pose(ep, t) {
    const tt = wrapT(t);
    const s = sampleK(ep.K, tt);
    const jit = [Math.sin(tt * 2.3) * 0.0018, Math.sin(tt * 3.1 + 1) * 0.0014, Math.sin(tt * 1.7 + 2) * 0.0018];
    const wR = V.add(s.w, jit);
    const fR = handFrame(s.o, 1);
    const R = handLocal(s.g).map((l) => V.frame(wR, fR, l));

    const wL = [-0.27 + 0.006 * Math.sin(tt * 0.9), 0.045 + 0.003 * Math.sin(tt * 1.3), 0.19 + 0.004 * Math.sin(tt * 0.7 + 1)];
    const fL = handFrame({ r: 0.18, p: -0.22, y: 0.35 }, -1);
    const L = handLocal(0.28 + 0.05 * Math.sin(tt * 0.8)).map((l) => V.frame(wL, fL, l));

    const obj = ep.obj;
    let base;
    if (tt < 3.22) base = A;
    else if (tt > 6.36) base = B;
    else { const Q = V.add(V.add(wR, V.mul(fR.u, 0.06)), V.mul(fR.n, obj.r + 0.024)); base = [Q[0], Q[1] - obj.hg, Q[2]]; }
    const alpha = Math.min(VX.clamp(tt / 0.5, 0, 1), VX.clamp((T - tt) / 0.6, 0, 1));
    const contact = tt > 3.12 && tt < 6.42;

    // head: looks slightly ahead of the right hand
    const ahead = sampleK(ep.K, tt + 0.35).w;
    const gaze = V.lerp(ahead, [-0.02, 0, 0.02], 0.3);
    const hp = [0.02 + ahead[0] * 0.08, 0.60 + 0.004 * Math.sin(tt * 1.7), 0.46 + 0.008 * Math.sin(tt * 0.6)];
    const hf = V.norm(V.sub(gaze, hp));
    const head = { p: hp, f: hf, yaw: Math.atan2(hf[0], -hf[2]), pitch: Math.asin(hf[1]), roll: 0.03 * Math.sin(tt * 0.9) };

    const frame = Math.floor(tt * 30);
    const inView = (pt) => { const d = V.norm(V.sub(pt, hp)); return Math.acos(VX.clamp(V.dot(d, hf), -1, 1)) < 0.80; };
    const occl = (tt > 3.0 && tt < 3.17) || (tt > 6.28 && tt < 6.44);
    const validR = inView(R[0]) && !occl && VX.hash(frame * 7 + 1) > 0.012;
    const validL = inView(L[0]) && VX.hash(frame * 7 + 2) > 0.015;

    return { t: tt, frame, R, L, fR, fL, wR, g: s.g, head, obj: { k: obj.k, base, alpha, pts: ep.pts }, contact,
      step: STEP_OF_SEG[s.seg], validR, validL };
  }

  /* ---- object point clouds (local, base at origin) ---- */
  function objectPoints(obj) {
    const pts = [], r = obj.r, h = obj.h;
    const ring = (y, rad, n) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([Math.cos(a) * rad, y, Math.sin(a) * rad]); } };
    if (obj.k === 'mug') {
      for (let k = 0; k <= 7; k++) ring((k / 7) * h, r, 26);
      ring(h, r * 0.86, 22); ring(0.004, r * 0.6, 14);
      for (let i = 0; i <= 12; i++) {
        const a = -Math.PI / 2 + (i / 12) * Math.PI;
        for (const x of [-0.005, 0.005]) pts.push([x, h * 0.5 + Math.sin(a) * 0.031, r + 0.004 + Math.cos(a) * 0.024]);
      }
    } else if (obj.k === 'bottle') {
      const rad = (y) => (y < 0.55 * h ? r : y < 0.75 * h ? VX.mix(r, r * 0.36, (y - 0.55 * h) / (0.2 * h)) : r * 0.36);
      for (let y = 0; y <= h + 1e-6; y += h / 13) ring(y, rad(y), Math.max(10, Math.round(26 * rad(y) / r)));
      ring(h + 0.012, r * 0.40, 10); ring(h + 0.012, r * 0.2, 6);
    } else {
      const c = [[-r, -r], [r, -r], [r, r], [-r, r]];
      for (let i = 0; i < 4; i++) {
        const [x0, z0] = c[i], [x1, z1] = c[(i + 1) % 4];
        for (let k = 0; k < 7; k++) { const s = k / 7; for (const y of [0, h]) pts.push([VX.mix(x0, x1, s), y, VX.mix(z0, z1, s)]); }
        for (let k = 0; k <= 9; k++) pts.push([x0, (k / 9) * h, z0]);
      }
      for (let k = 1; k < 6; k++) for (let j = 1; j < 6; j++) pts.push([VX.mix(-r, r, j / 6), (k / 6) * h, r]);
    }
    return pts;
  }

  /* ---- scene line segments ---- */
  const SCENE = (() => {
    const L = [];
    const rect = (x0, x1, z0, z1, y) => { L.push([[x0, y, z0], [x1, y, z0]], [[x1, y, z0], [x1, y, z1]], [[x1, y, z1], [x0, y, z1]], [[x0, y, z1], [x0, y, z0]]); };
    rect(-0.31, -0.03, -0.13, 0.13, 0);
    rect(-0.29, -0.05, -0.11, 0.11, -0.05);
    for (const [x, z] of [[-0.31, -0.13], [-0.03, -0.13], [-0.03, 0.13], [-0.31, 0.13]]) L.push([[x, 0, z], [x + (x < -0.1 ? 0.02 : -0.02), -0.05, z + (z < 0 ? 0.02 : -0.02)]]);
    rect(0.10, 0.31, -0.23, -0.05, 0.035);
    for (const [x, z] of [[0.10, -0.23], [0.31, -0.23], [0.31, -0.05], [0.10, -0.05]]) L.push([[x, 0, z], [x, 0.035, z]]);
    for (let x = 0.11; x <= 0.305; x += 0.0275) L.push([[x, 0.035, -0.23], [x, 0.11, -0.23]]);
    L.push([[-0.62, 0, 0.32], [0.62, 0, 0.32]]);
    return L;
  })();

  // Precomputed wrist / index-tip paths per episode for trails
  function path(ep, n, which) {
    const out = [];
    for (let i = 0; i <= n; i++) { const p = pose(ep, (i / n) * T); out.push(which === 'tip' ? p.R[10] : p.R[1]); }
    return out;
  }

  VX.sim = { T, JOINTS, BONES, PALM_LINKS, TIPS, OBJECTS, episodes, pose, path, SCENE, handFrame, handLocal, A, B, sampleK, wrapT };
})();
