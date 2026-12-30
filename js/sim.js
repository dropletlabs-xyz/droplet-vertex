/* sim.js — the demonstration every picture shows: a right hand picks a part up on the tray and places it on
   the fixture, then returns it, so the loop has no cut. Two 26-joint hands (OpenXR order), the gaze and the part
   are pure functions of time. Grips are solved, not drawn: each finger closes until its surface meets the part. */
(function () {
  const VX = window.VX, V = VX.V, mix = VX.mix, clamp = VX.clamp;
  const BONES = [[1, 2], [2, 3], [3, 4], [4, 5]];
  for (let f = 0; f < 4; f++) { const b = 6 + f * 5; BONES.push([1, b], [b, b + 1], [b + 1, b + 2], [b + 2, b + 3], [b + 3, b + 4]); }

  /* ---------- hand: local axes [u towards the fingertips, v towards the thumb, n out of the palm], metres ---------- */
  const FINGERS = [
    { mb: [0.010, 0.017, 0.004], kn: [0.088, 0.026, 0.003], L: [0.042, 0.025, 0.021], sp: 0.055 },
    { mb: [0.010, 0.005, 0.004], kn: [0.092, 0.006, 0.003], L: [0.046, 0.028, 0.023], sp: 0.0 },
    { mb: [0.010, -0.007, 0.004], kn: [0.087, -0.013, 0.003], L: [0.043, 0.027, 0.022], sp: -0.05 },
    { mb: [0.010, -0.017, 0.003], kn: [0.077, -0.030, 0.002], L: [0.034, 0.021, 0.019], sp: -0.11 }
  ];
  const TH = { cmc: [0.020, 0.020, 0.014], L: [0.045, 0.032, 0.027] };
  /* drawn radii at each joint: four fingers (knuckle to tip) and the thumb */
  const FR = [[0.0112, 0.0102, 0.0095, 0.0086], [0.0115, 0.0105, 0.0098, 0.0088], [0.0110, 0.0100, 0.0093, 0.0084], [0.0099, 0.0090, 0.0083, 0.0076]];
  const TR = [0.0160, 0.0126, 0.0113, 0.0098];

  /* a hand shape: three bend angles per finger, three thumb link directions, finger spread */
  const REST_H = { f: [[0.26, 0.40, 0.22], [0.32, 0.44, 0.24], [0.38, 0.48, 0.26], [0.44, 0.50, 0.28]], th: [[0.66, 0.66, 0.36], [0.80, 0.52, 0.30], [0.88, 0.40, 0.26]], sp: 1 };
  const OPEN_H = { f: [[0.10, 0.26, 0.16], [0.10, 0.26, 0.16], [0.12, 0.28, 0.16], [0.14, 0.30, 0.18]], th: [[-0.12, 0.14, 0.98], [0.06, 0.02, 1.0], [0.34, -0.02, 0.94]], sp: 1.15 };
  const FLAT_H = { f: [[0.10, 0.24, 0.20], [0.10, 0.26, 0.22], [0.12, 0.28, 0.22], [0.16, 0.30, 0.24]], th: [[0.84, 0.46, 0.20], [0.93, 0.26, 0.14], [0.97, 0.14, 0.12]], sp: 1.2 };
  const WRAP_TH = [[0.20, 0.06, 0.98], [0.74, -0.06, 0.67], [0.99, -0.10, 0.05]];

  function joints(h) {
    const P = new Array(26); P[1] = [0, 0, 0]; P[0] = [0.048, 0, 0.008];
    let p = TH.cmc; P[2] = p; for (let i = 0; i < 3; i++) { p = V.add(p, V.mul(V.norm(h.th[i]), TH.L[i])); P[3 + i] = p; }
    for (let k = 0; k < 4; k++) {
      const F = FINGERS[k], b = 6 + k * 5, sp = F.sp * h.sp, du = Math.cos(sp), dv = Math.sin(sp); P[b] = F.mb; P[b + 1] = F.kn;
      let q = F.kn, a = 0; for (let i = 0; i < 3; i++) { a += h.f[k][i]; q = V.add(q, V.mul([Math.cos(a) * du, Math.cos(a) * dv, Math.sin(a)], F.L[i])); P[b + 2 + i] = q; }
    }
    return P;
  }
  const blendH = (a, b, t) => ({ f: a.f.map((x, i) => x.map((y, j) => mix(y, b.f[i][j], t))), th: a.th.map((x, i) => V.lerp(V.norm(x), V.norm(b.th[i]), t)), sp: mix(a.sp, b.sp, t) });

  /* hand axes in the world from roll / pitch / yaw. side: 1 right hand, -1 left hand (mirrored) */
  function frame(o, side) {
    const cr = Math.cos(o.r), sr = Math.sin(o.r), u = [0, 0, -1], v = side > 0 ? [-cr, sr, 0] : [cr, sr, 0], n = side > 0 ? V.cross(v, u) : V.cross(u, v);
    const tf = (a) => V.rotY(V.rotX(a, o.p), side > 0 ? o.y : -o.y); return { u: tf(u), v: tf(v), n: tf(n) };
  }

  /* ---------- parts: signed distance to the surface, base at the origin ---------- */
  const disc = (p, y0, y1, r0, r1) => { const h = clamp((p[1] - y0) / (y1 - y0), 0, 1), d = Math.hypot(p[0], p[2]) - mix(r0, r1, h), e = Math.max(y0 - p[1], p[1] - y1); return Math.hypot(Math.max(d, 0), Math.max(e, 0)) + Math.min(Math.max(d, e), 0); };
  const OBJECTS = [
    { k: 'mug', r: 0.0405, hg: 0.050, d: (p) => Math.min(disc(p, 0, 0.012, 0.0405, 0.0405), disc(p, 0, 0.062, 0.0375, 0.0375), disc(p, 0.062, 0.071, 0.040, 0.040), disc(p, 0.071, 0.090, 0.028, 0.0265), disc(p, 0.09, 0.096, 0.017, 0.017)) },
    { k: 'bottle', r: 0.032, hg: 0.072, d: (p) => Math.min(disc(p, 0, 0.115, 0.032, 0.032), disc(p, 0.112, 0.150, 0.0315, 0.0135), disc(p, 0.15, 0.205, 0.0155, 0.0155)) },
    { k: 'box', r: 0.036, hg: 0.064, d: (p) => { const a = Math.abs(p[0]) - 0.036, b = Math.abs(p[1] - 0.06) - 0.06, c = Math.abs(p[2]) - 0.036; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0); } }
  ];

  /* ---------- grip solver ---------- */
  const GRIP = { r: 1.36, p: -0.08, y: 0 };
  function solve(obj) {
    const f = frame(GRIP, 1), local = (o, l) => V.frame([0, 0, 0], f, [l[0] - o[0], l[1], l[2] - o[2]]);
    const dist = (o, l) => { const p = local(o, l); return obj.d([p[0], p[1] + obj.hg, p[2]]); };          // o = where the part's axis sits in the hand
    const seg = (o, a, b, ra, rb) => { let m = 9; for (let i = 0; i <= 8; i++) { const t = i / 8; m = Math.min(m, dist(o, V.lerp(a, b, t)) - mix(ra, rb, t)); } return m; };
    /* seat the part against the palm */
    const P0 = joints(OPEN_H), palm = (o) => { let m = 9; for (let k = 0; k < 4; k++) m = Math.min(m, seg(o, P0[6 + k * 5], P0[7 + k * 5], 0.0145, 0.0145)); for (const x of [0.012, 0.034, 0.058]) m = Math.min(m, dist(o, [x, -0.024, 0.009]) - 0.0136); return Math.min(m, seg(o, P0[1], P0[2], 0.0175, 0.0165), seg(o, P0[2], P0[3], TR[0], TR[1]), seg(o, P0[2], V.lerp(P0[6], P0[7], 0.62), 0.0140, 0.0105)); };
    const u0 = 0.0400 + obj.r; let n0 = 0.12; while (n0 > 0.03 && palm([u0, 0, n0 - 0.0002]) > 0.0006) n0 -= 0.0002;
    const o = [u0, 0, n0], h = { f: OPEN_H.f.map((a) => a.slice()), th: OPEN_H.th.map((a) => V.norm(a)), sp: OPEN_H.sp }, N = 400, EPS = 0.0004;
    const link = (P, b, R, i) => seg(o, P[b + i], P[b + 1 + i], R[i] * 1.06, R[i + 1]);
    for (let k = 0; k < 4; k++) { // fingers: bend every joint until the links beyond it touch
      const go = [1, 1, 1], da = [1.15 / N, 1.55 / N, 1.05 / N];
      for (let s = 0; s < N && (go[0] || go[1] || go[2]); s++) for (let i = 0; i < 3; i++) if (go[i]) { h.f[k][i] += da[i]; const P = joints(h); let m = 9; for (let j = i; j < 3; j++) m = Math.min(m, link(P, 7 + k * 5, FR[k], j)); if (m < EPS) { h.f[k][i] -= da[i]; go[i] = 0; } }
    }
    const go = [1, 1, 1], st = [0, 0, 0];
    for (let s = 0; s < N && (go[0] || go[1] || go[2]); s++) for (let i = 0; i < 3; i++) if (go[i]) {
      const old = h.th[i]; st[i] += 1 / N; h.th[i] = V.norm(V.lerp(V.norm(OPEN_H.th[i]), V.norm(WRAP_TH[i]), st[i])); const P = joints(h); let m = 9; for (let j = i; j < 3; j++) m = Math.min(m, link(P, 2, TR, j)); if (m < EPS) { h.th[i] = old; go[i] = 0; }
    }
    return { o, h };
  }

  /* ---------- layout on the bench and the timeline ---------- */
  const A = [-0.14, 0.004, 0.0], B = [0.20, 0.035, -0.14], SPARE = [[-0.275, 0.004, -0.066], [-0.275, 0.004, 0.066]];
  const YA = 0.50, YB = 0.10, REST = [0.215, 0.118, 0.215], REST_O = { r: 0.20, p: -0.20, y: 0.16 };
  const HALF = 8.4, T = HALF * 2, GRAB = 3.05, DROP = 5.95;
  const episodes = OBJECTS.map((obj, i) => {
    const g = solve(obj), oA = { ...GRIP, y: YA }, oB = { ...GRIP, y: YB };
    const wrist = (P, o) => V.sub(V.add(P, [0, obj.hg, 0]), V.frame([0, 0, 0], frame(o, 1), g.o)), WA = wrist(A, oA), WB = wrist(B, oB), nA = frame(oA, 1).n, nB = frame(oB, 1).n;
    const off = (W, n, k, y) => V.add(W, [-n[0] * k, y, -n[2] * k]);
    /* hand shapes: 0 relaxed, 1 open, 2 closed on the part. s = comes to rest here */
    const K = [
      { t: 0.0, w: REST, o: REST_O, h: 0, s: 1 }, { t: 0.55, w: REST, o: REST_O, h: 0, s: 1 },
      { t: 1.60, w: off(WA, nA, 0.105, 0.050), o: oA, h: 1, d: 1 }, { t: 2.10, w: off(WA, nA, 0.055, 0.012), o: oA, h: 1 },
      { t: 2.60, w: WA, o: oA, h: 1, s: 1 }, { t: GRAB, w: WA, o: oA, h: 2, s: 1 },
      { t: 3.60, w: off(WA, nA, 0, 0.055), o: oA, h: 2 }, { t: 4.45, w: V.add(V.lerp(WA, WB, 0.5), [0, 0.150, 0.02]), o: { ...GRIP, y: (YA + YB) / 2 }, h: 2 },
      { t: 5.35, w: off(WB, nB, 0, 0.060), o: oB, h: 2 }, { t: DROP - 0.02, w: WB, o: oB, h: 2, s: 1 }, { t: DROP, w: WB, o: oB, h: 2, s: 1 },
      { t: 6.40, w: WB, o: oB, h: 1, s: 1 }, { t: 6.75, w: off(WB, nB, 0.052, 0.004), o: oB, h: 1 }, { t: 7.05, w: off(WB, nB, 0.102, 0.026), o: oB, h: 1, d: -1 }, { t: 7.50, w: V.add(off(WB, nB, 0.098, 0.056), [0, 0, 0.110]), o: { r: 1.05, p: -0.10, y: YB }, h: 1 },
      { t: 8.15, w: REST, o: REST_O, h: 0, s: 1 }, { t: HALF, w: REST, o: REST_O, h: 0, s: 1 }
    ];
    /* smooth pass through the way points: slopes from the neighbours, zero where the hand rests. d: 1 aims at the next point, -1 comes straight from the last */
    const ch = (k) => [k.w[0], k.w[1], k.w[2], k.o.r, k.o.p, k.o.y];
    K.forEach((k, j) => { k.v = ch(k); const a = K[j - (k.d === 1 ? 0 : 1)], b = K[j + (k.d === -1 ? 0 : 1)]; k.m = k.s ? [0, 0, 0, 0, 0, 0] : ch(b).map((x, c) => (x - ch(a)[c]) / (b.t - a.t)); });
    return { i, obj, K, grip: g, shapes: [REST_H, OPEN_H, g.h] };
  });
  const C = (Math.PI * 2) / T; // every small sway repeats with the loop
  const fold = (t) => { t = ((t % T) + T) % T; return t < HALF ? t : T - t; };

  function sample(ep, x) {
    const K = ep.K; let i = 0; while (i < K.length - 2 && x >= K[i + 1].t) i++;
    const a = K[i], b = K[i + 1], D = b.t - a.t, s = clamp((x - a.t) / D, 0, 1), s2 = s * s, s3 = s2 * s, h0 = 2 * s3 - 3 * s2 + 1, h1 = (s3 - 2 * s2 + s) * D, h2 = 3 * s2 - 2 * s3, h3 = (s3 - s2) * D;
    const c = a.v.map((p, k) => p * h0 + a.m[k] * h1 + b.v[k] * h2 + b.m[k] * h3), e = s * s * (3 - 2 * s);
    return { w: [c[0], c[1], c[2]], o: { r: c[3], p: c[4], y: c[5] }, a: a.h, b: b.h, e };
  }

  /* left hand: flat on the bench beside the tray; its height is set so that it just touches */
  const LEFT = (() => {
    const f = frame({ r: 0.10, p: 0.02, y: 0.10 }, -1), J = joints(FLAT_H); let lo = 9;
    J.forEach((l, i) => { const k = i < 6 ? -1 : ((i - 6) / 5) | 0, j = (i - 6) % 5, r = i === 1 || i === 2 ? 0.0178 : i < 6 ? TR[Math.max(0, i - 2)] : j < 2 ? 0.0145 : FR[k][j - 1] * 1.06; lo = Math.min(lo, V.frame([0, 0, 0], f, l)[1] - r); });
    for (const x of [0.002, 0.034, 0.066]) lo = Math.min(lo, V.frame([0, 0, 0], f, [x, -0.030, 0.012])[1] - 0.0145);
    const w = [-0.415, -lo + 0.001, 0.19]; return { f, P: J.map((l) => V.frame(w, f, l)) };
  })();

  function pose(ep, t) {
    const x = fold(t), s = sample(ep, x), obj = ep.obj;
    /* a slight natural sway, none while the hand is near a surface */
    const near = Math.min(Math.abs(x - 2.6) - 0.7, Math.abs(x - 6.15) - 0.75), k = clamp(near / 0.5, 0, 1) * 0.0016, wR = V.add(s.w, [Math.sin(t * C * 6) * k, Math.sin(t * C * 7 + 1) * k, Math.sin(t * C * 5 + 2) * k]);
    const fR = frame(s.o, 1), h = blendH(ep.shapes[s.a], ep.shapes[s.b], s.e), R = joints(h).map((l) => V.frame(wR, fR, l));
    const held = x > GRAB && x < DROP, tcp = V.frame(wR, fR, ep.grip.o), base = held ? V.sub(tcp, [0, obj.hg, 0]) : x <= GRAB ? A : B;
    const close = s.a === 2 ? (s.b === 2 ? 1 : 1 - s.e) : s.b === 2 ? s.e : 0;
    /* gaze leads the hand a little */
    const go = sample(ep, fold(t + 0.35)).w, gz = V.lerp(go, [-0.02, 0, 0.0], 0.35), hp = [0.02 + go[0] * 0.08, 0.60 + 0.003 * Math.sin(t * C * 5), 0.40 + 0.005 * Math.sin(t * C * 2)];
    return { t, x, R, L: LEFT.P, fR, fL: LEFT.f, wR, close, tcp, contact: held, head: { p: hp, f: V.norm(V.sub(gz, hp)) }, obj: { k: obj.k, r: obj.r, base, yaw: held ? s.o.y : x <= GRAB ? YA : YB } };
  }

  VX.sim = { T, HALF, BONES, episodes, pose, FR, TR, A, B, SPARE, YA };
})();
