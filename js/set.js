/* set.js — everything that can stand on the stage: hands, robots, people, props, sets and film gear.
   A "group" G has the same cap / box calls as the stage, moved and turned into place. Units are metres.
   Bench top is y = 0, the floor is y = FLOOR. The operator stands at +z and faces -z. */
(function () {
  const VX = window.VX, V = VX.V, Q = VX.Q, SIM = VX.sim;
  const FLOOR = -0.92;
  const TAU = Math.PI * 2, clamp = VX.clamp, mix = VX.mix;

  /* light colours, linear: a tungsten lamp and daylight. Together they make white. */
  const WARM = [1.0, 0.57, 0.25], COOL = [0.33, 0.56, 1.0], WHITE = [1.0, 0.97, 0.92];

  const M = {
    skin: { c: [0.62, 0.60, 0.58], r: 0.55, id: 1 }, skinL: { c: [0.62, 0.60, 0.58], r: 0.55, id: 2 },
    cloth: { c: [0.045, 0.047, 0.052], r: 0.9, id: 5 }, cloth2: { c: [0.12, 0.125, 0.135], r: 0.9, id: 5 },
    shell: { c: [0.58, 0.58, 0.57], r: 0.38, id: 1 }, joint: { c: [0.05, 0.05, 0.055], r: 0.35, id: 1, m: 0.2 }, dark: { c: [0.15, 0.16, 0.19], r: 0.34, id: 1, m: 0.45 }, bright: { c: [0.66, 0.68, 0.72], r: 0.28, id: 1, m: 0.6 }, steel: { c: [0.55, 0.56, 0.58], r: 0.3, id: 1, m: 0.9 },
    part: { c: [0.72, 0.72, 0.72], r: 0.32, id: 3, m: 0.75 }, partD: { c: [0.10, 0.10, 0.11], r: 0.4, id: 3, m: 0.3 }, carton: { c: [0.46, 0.35, 0.24], r: 0.85, id: 3 }, glass: { c: [0.5, 0.55, 0.55], r: 0.12, id: 3, m: 0.3 },
    fix: { c: [0.16, 0.165, 0.18], r: 0.42, id: 4, m: 0.5 }, tray: { c: [0.10, 0.105, 0.12], r: 0.6, id: 4 },
    bench: { c: [0.23, 0.235, 0.24], r: 0.46, id: 5 }, leg: { c: [0.07, 0.07, 0.075], r: 0.45, id: 5, m: 0.4 },
    floor: { c: [0.085, 0.086, 0.09], r: 0.55, id: 6 }, wall: { c: [0.20, 0.20, 0.205], r: 0.85, id: 6 }, wall2: { c: [0.13, 0.132, 0.14], r: 0.7, id: 6 }, wood: { c: [0.22, 0.155, 0.10], r: 0.6, id: 6 },
    gear: { c: [0.028, 0.028, 0.03], r: 0.42, id: 6, m: 0.2 }, gear2: { c: [0.09, 0.09, 0.095], r: 0.4, id: 6, m: 0.5 }, box2: { c: [0.34, 0.26, 0.18], r: 0.9, id: 7 }, bin: { c: [0.10, 0.16, 0.26], r: 0.6, id: 8 }
  };
  const glow = (col, e) => ({ c: col, r: 1, e, id: 0 });

  /* a moved / turned group */
  function group(S, o, yaw, s) {
    s = s == null ? 1 : s; const c = Math.cos(yaw || 0), n = Math.sin(yaw || 0), q = Q.axis([0, 1, 0], yaw || 0);
    const T = (p) => [o[0] + (p[0] * c + p[2] * n) * s, o[1] + p[1] * s, o[2] + (-p[0] * n + p[2] * c) * s];
    return { T, q, cap: (a, b, ra, rb, m, f) => S.cap(T(a), T(b), ra * s, rb * s, m, f), box: (p, h, k, r, m) => S.box(T(p), [h[0] * s, h[1] * s, h[2] * s], k ? Q.mul(q, k) : q, r * s, m) };
  }

  /* two-bone joint: root a, end b, lengths, hint for the bend */
  function elbow(a, b, l1, l2, hint) {
    let d = V.sub(b, a), D = V.len(d); const dir = V.norm(d); D = clamp(D, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
    const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    let h = V.sub(hint, V.mul(dir, V.dot(hint, dir))); h = V.norm(h);
    return V.add(V.add(a, V.mul(dir, x)), V.mul(h, y));
  }

  /* ---------- human hand and arm ---------- */
  const FR = SIM.FR; // gloved fingers, shared with the grip solver
  function hand(G, P, m, fr) {
    if (fr) { // the body of the palm
      const at = (a, b, c) => V.frame(P[1], fr, [a, b, c]), q = Q.frame(fr.u, fr.v, V.cross(fr.u, fr.v));
      G.box(at(0.051, -0.002, 0.0035), [0.037, 0.0360, 0.0126], q, 0.0125, m); G.box(at(0.030, 0.000, 0.004), [0.036, 0.0295, 0.0145], q, 0.0144, m); G.box(at(0.034, -0.024, 0.009), [0.032, 0.0125, 0.0135], q, 0.0124, m);
    }
    const mid = (a, b, t) => V.lerp(P[a], P[b], t == null ? 0.5 : t);
    for (let f = 0; f < 4; f++) {
      const b = 6 + f * 5, r = FR[f];
      G.cap(P[b], P[b + 1], 0.0135, r[0] * 1.17, m);
      G.cap(P[b + 1], P[b + 2], r[0] * 1.08, r[1], m); G.cap(P[b + 2], P[b + 3], r[1] * 1.03, r[2], m); G.cap(P[b + 3], P[b + 4], r[2] * 1.02, r[3], m);
      if (f < 3) for (const k of [0.3, 0.5, 0.7]) G.cap(mid(b, b + 5, k), V.lerp(mid(b + 1, b + 6, k), P[1], 0.10), 0.0136, 0.0116, m);
    }
    G.cap(P[1], P[2], 0.0175, 0.0165, m); G.cap(P[2], P[3], 0.0160, 0.0122, m); G.cap(P[3], P[4], 0.0126, 0.0112, m); G.cap(P[4], P[5], 0.0113, 0.0098, m);
    G.cap(P[2], mid(6, 7, 0.62), 0.0140, 0.0105, m);
    G.cap(P[1], mid(6, 7, 0.4), 0.0170, 0.0140, m); G.cap(P[1], mid(16, 17, 0.4), 0.0175, 0.0145, m); G.cap(P[1], mid(21, 22, 0.35), 0.0160, 0.0135, m);
  }
  function sleeve(G, wrist, shoulder, side, m, skin) {
    const el = elbow(shoulder, wrist, 0.30, 0.275, [side * 0.55, -1, 0.15]);
    const d = V.norm(V.sub(el, wrist));
    G.cap(wrist, V.add(wrist, V.mul(d, 0.07)), 0.0205, 0.0250, skin);
    G.cap(V.add(wrist, V.mul(d, 0.055)), V.add(wrist, V.mul(d, 0.068)), 0.0345, 0.0350, M.cloth2, 0.2);
    G.cap(V.add(wrist, V.mul(d, 0.066)), el, 0.0325, 0.0440, m); G.cap(el, shoulder, 0.0450, 0.0580, m);
    return el;
  }
  const SH = [[0.20, 0.36, 0.60], [-0.20, 0.36, 0.60]];
  function operator(G, p, o) {
    o = o || {};
    hand(G, p.R, M.skin, p.fR); hand(G, p.L, M.skinL, p.fL);
    sleeve(G, p.R[1], SH[0], 1, M.cloth, M.skin); sleeve(G, p.L[1], SH[1], -1, M.cloth, M.skinL);
    if (!o.body) return;
    const t = p.t || 0, sw = Math.sin(t * 0.7) * 0.006, b = 0.03;
    G.cap([SH[1][0], SH[1][1] - 0.01, SH[1][2]], [SH[0][0], SH[0][1] - 0.01, SH[0][2]], 0.062, 0.062, M.cloth);
    G.cap([sw, 0.27, 0.62], [0, -0.02, 0.645], 0.145, 0.120, M.cloth); G.cap([0.05, 0.25, 0.60], [0.04, 0.0, 0.63], 0.115, 0.100, M.cloth); G.cap([-0.05, 0.25, 0.60], [-0.04, 0.0, 0.63], 0.115, 0.100, M.cloth);
    G.cap([sw, 0.36, 0.60], [sw, 0.47, 0.565], 0.048, 0.046, M.skin);
    const hd = [sw + 0.02, 0.565, 0.545], gz = V.norm(V.sub(V.lerp(p.R[0], [0, 0, 0], 0.4), hd)), up = V.norm(V.sub([0, 1, 0], V.mul(gz, gz[1])));
    G.cap(V.add(hd, V.add(V.mul(gz, 0.012), V.mul(up, -0.045))), V.add(hd, V.mul(up, 0.035)), 0.066, 0.085, M.skin);
    G.cap(V.add(hd, V.add(V.mul(gz, -0.024), V.mul(up, 0.050))), V.add(hd, V.add(V.mul(gz, -0.010), V.mul(up, 0.058))), 0.086, 0.080, M.cloth2);
    // head-mounted camera
    const rt = V.norm(V.cross(gz, up)), cb = V.add(hd, V.add(V.mul(gz, 0.078), V.mul(up, 0.096)));
    G.box(cb, [0.034, 0.013, 0.014], Q.frame(rt, up, V.mul(gz, -1)), 0.006, M.gear2);
    for (const s of [-1, 1]) G.cap(V.add(cb, V.add(V.mul(rt, 0.025 * s), V.mul(gz, 0.012))), V.add(cb, V.add(V.mul(rt, 0.025 * s), V.mul(gz, 0.026))), 0.010, 0.010, M.gear, 0.1);
    for (const s of [-1, 1]) { G.cap([0.085 * s, b - 0.06, 0.65], [0.10 * s, -0.48, 0.63 + 0.02 * s], 0.088, 0.062, M.cloth); G.cap([0.10 * s, -0.48, 0.63 + 0.02 * s], [0.105 * s, FLOOR + 0.07, 0.67 + 0.03 * s], 0.060, 0.044, M.cloth); G.cap([0.105 * s, FLOOR + 0.04, 0.68 + 0.03 * s], [0.12 * s, FLOOR + 0.035, 0.55 + 0.03 * s], 0.042, 0.036, M.gear); }
  }

  /* ---------- robot end effectors and arm ---------- */
  function dexHand(G, P, fr, m, j) {
    m = m || M.shell; j = j || M.joint; const side = fr.v, n = fr.n, u = fr.u;
    const at = (a, b, c) => V.frame(P[1], fr, [a, b, c]);
    G.box(at(0.050, -0.002, -0.004), [0.040, 0.037, 0.013], Q.frame(u, side, V.cross(u, side)), 0.006, m);
    G.box(at(0.050, -0.002, 0.011), [0.034, 0.030, 0.007], Q.frame(u, side, V.cross(u, side)), 0.004, j);
    G.cap(at(-0.050, 0, -0.002), at(0.012, 0, -0.002), 0.027, 0.027, m, 0.12); G.cap(at(-0.056, 0, -0.002), at(-0.050, 0, -0.002), 0.030, 0.030, j, 0.1);
    const link = (a, b, w, t, last, ax) => {
      const d = V.sub(b, a), L = V.len(d), x = V.mul(d, 1 / L); let y = V.norm(V.sub(ax, V.mul(x, V.dot(ax, x)))); const z = V.cross(x, y);
      G.box(V.lerp(a, b, 0.5), [L * 0.5 - (last ? 0.002 : 0.0045), w, t], Q.frame(x, y, z), Math.min(w, t) * 0.55, m);
      G.cap(V.add(a, V.mul(y, -w * 1.06)), V.add(a, V.mul(y, w * 1.06)), t * 1.02, t * 1.02, j, 0.12);
      if (last) G.cap(V.lerp(a, b, 0.72), V.add(b, V.mul(x, 0.004)), t * 0.98, t * 0.80, j);
    };
    for (let f = 0; f < 4; f++) { const b = 6 + f * 5, w = 0.0088 - (f === 3 ? 0.0012 : 0); link(P[b + 1], P[b + 2], w, 0.0088, 0, side); link(P[b + 2], P[b + 3], w * 0.95, 0.0080, 0, side); link(P[b + 3], P[b + 4], w * 0.9, 0.0072, 1, side); }
    const ta = V.norm(V.cross(V.sub(P[3], P[2]), V.sub(P[4], P[3]))), tx = V.len(ta) > 0.5 ? ta : side;
    link(P[2], P[3], 0.0105, 0.0105, 0, tx); link(P[3], P[4], 0.0095, 0.0092, 0, tx); link(P[4], P[5], 0.0088, 0.0080, 1, tx);
  }
  const tcpOf = (p) => p.tcp;
  function gripper(G, p, r, m) {
    m = m || M.shell; const T = tcpOf(p, r); const a = V.norm([p.fR.n[0], p.fR.n[1] * 0.25, p.fR.n[2]]); // approach
    const j = V.norm(V.cross(a, [0, 1, 0])), up = V.cross(j, a), k = p.close, op = mix(r + 0.030, r + 0.0014, k);
    const at = (x, y, z) => V.add(V.add(V.add(T, V.mul(a, x)), V.mul(j, y)), V.mul(up, z)), qf = Q.frame(a, j, V.cross(a, j));
    G.box(at(-0.115, 0, 0), [0.030, 0.060, 0.030], qf, 0.008, m); G.box(at(-0.082, 0, 0), [0.006, 0.072, 0.018], qf, 0.002, M.steel);
    for (const s of [-1, 1]) { G.box(at(-0.062, s * (op + 0.012), 0), [0.016, 0.012, 0.017], qf, 0.003, M.joint); G.box(at(-0.012, s * (op + 0.010), 0), [0.044, 0.006, 0.013], qf, 0.0025, m); G.box(at(0.006, s * (op + 0.002), 0), [0.024, 0.0032, 0.0125], qf, 0.001, M.joint); }
    G.cap(at(-0.160, 0, 0), at(-0.143, 0, 0), 0.036, 0.036, M.joint, 0.1);
    return { flange: at(-0.160, 0, 0), a };
  }
  function arm(G, base, flange, dir, m) {
    m = m || M.shell; const sh = V.add(base, [0, 0.155, 0]), wr = V.sub(flange, V.mul(dir, 0.095));
    const el = elbow(sh, wr, 0.38, 0.35, [0, 1, 0]);
    G.cap(base, V.add(base, [0, 0.02, 0]), 0.092, 0.092, M.joint, 0.1); G.cap(V.add(base, [0, 0.02, 0]), V.add(base, [0, 0.10, 0]), 0.068, 0.062, m, 0.15);
    const ax = V.norm(V.cross(V.sub(wr, sh), [0, 1, 0])), off = (p, k) => V.add(p, V.mul(ax, k));
    const hub = (p, r, w) => { G.cap(off(p, -w), off(p, w), r, r, m, 0.25); G.cap(off(p, w), off(p, w + 0.007), r * 0.80, r * 0.78, M.joint, 0.1); G.cap(off(p, -w - 0.007), off(p, -w), r * 0.78, r * 0.80, M.joint, 0.1); };
    hub(sh, 0.060, 0.062); G.cap(off(sh, 0.0), off(el, 0.0), 0.044, 0.038, m); hub(el, 0.050, 0.052);
    G.cap(el, V.lerp(el, wr, 0.92), 0.037, 0.031, m); hub(wr, 0.037, 0.038);
    G.cap(wr, V.lerp(wr, flange, 0.72), 0.032, 0.032, m, 0.4); G.cap(V.lerp(wr, flange, 0.70), flange, 0.035, 0.035, M.joint, 0.1);
  }

  /* ---------- props ---------- */
  function part(G, b, k, yaw) {
    const at = (y) => [b[0], b[1] + y, b[2]], qy = yaw ? Q.axis([0, 1, 0], yaw) : null;
    if (k === 'bottle') { G.cap(at(0), at(0.115), 0.032, 0.032, M.glass, 0.16); G.cap(at(0.112), at(0.150), 0.031, 0.013, M.glass, 0.4); G.cap(at(0.150), at(0.185), 0.0125, 0.0125, M.glass, 0.1); G.cap(at(0.178), at(0.205), 0.0155, 0.0155, M.partD, 0.1); return; }
    if (k === 'box') { G.box(at(0.06), [0.036, 0.06, 0.036], qy, 0.002, M.carton); G.box(at(0.1205), [0.036, 0.0006, 0.010], qy, 0.0003, M.partD); return; }
    G.cap(at(0), at(0.012), 0.0405, 0.0405, M.part, 0.08); G.cap(at(0.012), at(0.062), 0.0375, 0.0375, M.part, 0.05); G.cap(at(0.062), at(0.071), 0.0400, 0.0400, M.part, 0.08);
    G.cap(at(0.071), at(0.090), 0.0280, 0.0265, M.partD, 0.08); G.cap(at(0.090), at(0.096), 0.0170, 0.0170, M.part, 0.1);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU - (yaw || 0); G.cap([b[0] + Math.cos(a) * 0.0335, b[1] + 0.070, b[2] + Math.sin(a) * 0.0335], [b[0] + Math.cos(a) * 0.0335, b[1] + 0.0745, b[2] + Math.sin(a) * 0.0335], 0.0034, 0.0034, M.partD, 0.2); }
  }
  function bench(G, w, d, top) {
    w = w || 0.78; d = d || 0.40;
    G.box([0, -0.021, 0.02], [w, 0.021, d], null, 0.006, top || M.bench);
    for (const x of [-1, 1]) for (const z of [-1, 1]) G.box([x * (w - 0.05), (FLOOR - 0.042) / 2, 0.02 + z * (d - 0.05)], [0.024, (-0.042 - FLOOR) / 2, 0.024], null, 0.004, M.leg);
    for (const z of [-1, 1]) G.box([0, -0.70, 0.02 + z * (d - 0.05)], [w - 0.07, 0.018, 0.016], null, 0.003, M.leg);
    G.box([0, -0.068, 0.02 - d + 0.05], [w - 0.07, 0.026, 0.014], null, 0.003, M.leg);
  }
  function fixtures(G, k) {
    // tray on the A side, seat plate on the B side
    const x0 = -0.18, w = 0.150, d = 0.115;
    G.box([x0, 0.002, 0], [w, 0.002, d], null, 0.001, M.tray);
    for (const s of [-1, 1]) { G.box([x0 + s * w, 0.010, 0], [0.003, 0.010, d + 0.003], null, 0.0015, M.tray); G.box([x0, 0.010, s * d], [w, 0.010, 0.003], null, 0.0015, M.tray); }
    G.box([0.205, 0.0155, -0.14], [0.115, 0.0155, 0.085], null, 0.004, M.fix);
    G.cap([0.20, 0.030, -0.14], [0.20, 0.0345, -0.14], 0.050, 0.048, M.steel, 0.05);
    for (const [x, z] of [[0.105, -0.205], [0.305, -0.205], [0.105, -0.075], [0.305, -0.075]]) G.cap([x, 0.030, z], [x, 0.037, z], 0.0065, 0.0065, M.steel, 0.2);
    if (k) for (const p of SIM.SPARE) part(G, p, k, 0.3);
  }

  /* ---------- film gear ---------- */
  function lampHead(G, p, t, col, e, s) {
    s = s || 1; const b = VX.basis(p, t), at = (x, y, z) => V.add(V.add(V.add(p, V.mul(b.f, x * s)), V.mul(b.r, y * s)), V.mul(b.u, z * s)), q = Q.frame(b.r, b.u, V.mul(b.f, -1));
    G.cap(at(-0.34, 0, 0), at(-0.10, 0, 0), 0.085 * s, 0.105 * s, M.gear, 0.12); G.cap(at(-0.10, 0, 0), at(-0.03, 0, 0), 0.120 * s, 0.125 * s, M.gear, 0.06);
    G.cap(at(-0.030, 0, 0), at(-0.026, 0, 0), 0.112 * s, 0.112 * s, glow(col, e), 0.1);
    for (const [y, z] of [[0, 0.17], [0, -0.17]]) G.box(at(0.03, y, z), [0.13 * s, 0.004 * s, 0.075 * s], Q.mul(q, Q.axis([1, 0, 0], z > 0 ? 0.42 : -0.42)), 0.002, M.gear);
    for (const y of [-0.17, 0.17]) G.box(at(0.03, y, 0), [0.004 * s, 0.10 * s, 0.075 * s], Q.mul(q, Q.axis([0, 1, 0], y > 0 ? -0.42 : 0.42)), 0.002, M.gear);
  }
  function truss(G, a, b) {
    const d = V.norm(V.sub(b, a)), L = V.dist(a, b), u = [0, 1, 0], s = V.norm(V.cross(d, u)), k = 0.11, n = Math.round(L / 0.42);
    const c = [[k, k], [k, -k], [-k, -k], [-k, k]].map(([x, y]) => V.add(V.mul(s, x), V.mul(u, y)));
    c.forEach((o, i) => { G.cap(V.add(a, o), V.add(b, o), 0.017, 0.017, M.gear2, 0.2); for (let j = 0; j < n; j++) G.cap(V.add(V.lerp(a, b, j / n), o), V.add(V.lerp(a, b, (j + 1) / n), c[(i + 1) % 4]), 0.008, 0.008, M.gear2, 0.2); });
  }
  function camRig(G, p, t, live) {
    const b = VX.basis(p, t), at = (x, y, z) => V.add(V.add(V.add(p, V.mul(b.f, x)), V.mul(b.r, y)), V.mul(b.u, z)), q = Q.frame(b.r, b.u, V.mul(b.f, -1));
    G.box(at(-0.13, 0, 0), [0.052, 0.060, 0.105], q, 0.008, M.gear); G.box(at(-0.20, 0, 0.075), [0.030, 0.018, 0.07], q, 0.004, M.gear2); G.cap(at(-0.04, 0, 0), at(0.07, 0, 0), 0.046, 0.052, M.gear, 0.06); G.cap(at(0.07, 0, 0), at(0.10, 0, 0), 0.060, 0.062, M.gear2, 0.05);
    G.box(at(0.13, 0, 0.055), [0.066, 0.003, 0.035], q, 0.001, M.gear);
    G.cap(at(-0.02, 0.045, 0.055), at(-0.018, 0.045, 0.055), 0.006, 0.006, glow([1, 0.05, 0.02], live ? 5 : 0.2), 0.3);
    if (p[3] != null && p[3] > p[1]) { G.cap(at(-0.18, 0, 0), [p[0] - b.f[0] * 0.18, p[3], p[2] - b.f[2] * 0.18], 0.020, 0.020, M.gear2, 0.2); return; } // hung from above
    const h = [p[0] - b.f[0] * 0.12, p[1] - 0.075, p[2] - b.f[2] * 0.12], hub = [h[0], Math.max(FLOOR + 0.55, h[1] - 0.22), h[2]];
    G.cap(h, [h[0], h[1] - 0.05, h[2]], 0.045, 0.036, M.gear2, 0.2); G.cap([h[0], h[1] - 0.05, h[2]], hub, 0.022, 0.026, M.gear2, 0.2);
    const fl = p[3] == null ? FLOOR : p[3];
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; G.cap(hub, [h[0] + Math.cos(a) * 0.40, fl, h[2] + Math.sin(a) * 0.40], 0.017, 0.012, M.gear, 0.4); G.cap(V.lerp(hub, [h[0], fl, h[2]], 0.55), [h[0] + Math.cos(a) * 0.40 * 0.62, mix(hub[1], fl, 0.62), h[2] + Math.sin(a) * 0.40 * 0.62], 0.006, 0.006, M.gear2, 0.3); }
  }
  function flag(G, p, t, w, h) { // black flag / bounce panel on a stand
    const b = VX.basis(p, t), q = Q.frame(b.r, b.u, V.mul(b.f, -1));
    G.box(p, [w, h, 0.006], q, 0.003, M.gear); G.cap([p[0], p[1] - h * 0.2, p[2]], [p[0], FLOOR + 0.3, p[2]], 0.012, 0.014, M.gear2, 0.2);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; G.cap([p[0], FLOOR + 0.42, p[2]], [p[0] + Math.cos(a) * 0.36, FLOOR + 0.02, p[2] + Math.sin(a) * 0.36], 0.011, 0.009, M.gear2, 0.3); }
  }

  /* ---------- sets: a back wall at z = Z and a side wall, dressed three ways ---------- */
  const Z = 1.18, XW = -1.62, SB = 0.44;
  function walls(G) {
    const y = FLOOR + 1.22;
    for (let i = 0; i < 3; i++) G.box([-1.08 + i * 1.09, y, Z], [0.54, 1.22, 0.025], null, 0.004, M.wall);
    G.box([XW, y, 0.30], [0.025, 1.22, 0.88], null, 0.004, M.wall);
    for (let i = 0; i < 3; i++) { const x = -1.08 + i * 1.09; G.cap([x, y + 0.5, Z + 0.03], [x, FLOOR, Z + 0.85], 0.02, 0.02, M.wood, 0.2); G.box([x, FLOOR + 0.03, Z + 0.45], [0.03, 0.03, 0.42], null, 0.004, M.wood); }
  }
  const SETS = {
    line(G, o) { // assembly station: rack of bins, tool board
      const z = Z - 0.18;
      for (const x of [-1.5, -0.15, 1.45]) G.box([x, o - 0.05 + 0.12, z], [0.016, 0.86, 0.13], null, 0.003, M.leg);
      for (let r = 0; r < 3; r++) {
        const y = o + 0.12 + r * 0.29; G.box([-0.02, y, z], [1.48, 0.010, 0.15], null, 0.003, M.leg);
        for (let i = 0; i < 11; i++) { if (VX.hash(r * 13 + i) < 0.16) continue; const x = -1.36 + i * 0.268, h = 0.05 + 0.03 * VX.hash(i * 3 + r); G.box([x, y + 0.012 + h, z - 0.01], [0.105, h, 0.13], null, 0.010, VX.hash(i + r * 7) > 0.45 ? M.bin : M.tray); if (VX.hash(i * 5 + r) > 0.4) part(G, [x, y + 0.04 + h, z - 0.05], 'mug'); }
      }
      for (let i = 0; i < 5; i++) { const zz = -0.35 + i * 0.27; G.box([XW + 0.04, o + 0.42, zz], [0.006, 0.17, 0.115], null, 0.004, M.wall2); G.cap([XW + 0.075, o + 0.50, zz], [XW + 0.075, o + 0.32 + 0.05 * (i % 2), zz], 0.012, 0.008, M.steel, 0.4); }
    },
    kitchen(G, o, lv) {
      const z = Z - 0.30;
      G.box([0, o - 0.03, z], [1.55, 0.022, 0.27], null, 0.006, M.wood);
      for (let i = 0; i < 6; i++) G.box([-1.28 + i * 0.515, o - 0.48, z], [0.250, 0.42, 0.27], null, 0.006, M.wall2);
      for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) { G.box([-1.28 + i * 0.515, o + 0.72, Z - 0.19], [0.250, 0.24, 0.165], null, 0.006, M.wall2); G.cap([-1.10 + i * 0.515, o + 0.53, Z - 0.365], [-1.10 + i * 0.515, o + 0.63, Z - 0.365], 0.006, 0.006, M.steel, 0.5); }
      for (let r = 0; r < 4; r++) for (let i = 0; i < 20; i++) G.box([-1.5 + i * 0.158 + (r % 2) * 0.04, o + 0.055 + r * 0.082, Z - 0.030], [0.075, 0.037, 0.006], null, 0.003, M.bench);
      G.box([0, o + 0.70, Z - 0.03], [0.40, 0.28, 0.010], null, 0.004, glow(COOL, 0.55 * (lv == null ? 1 : lv))); G.box([0, o + 0.70, Z - 0.05], [0.012, 0.29, 0.014], null, 0.003, M.wall); G.box([0, o + 0.70, Z - 0.05], [0.41, 0.012, 0.014], null, 0.003, M.wall);
      G.cap([0.05, o, z + 0.10], [0.05, o + 0.24, z + 0.10], 0.012, 0.012, M.steel); G.cap([0.05, o + 0.24, z + 0.10], [0.05, o + 0.26, z - 0.08], 0.012, 0.010, M.steel);
      [[-0.62, 'bottle'], [-0.72, 'bottle'], [0.62, 'mug'], [0.76, 'mug'], [0.98, 'bottle'], [-1.1, 'box']].forEach(([x, k]) => part(G, [x, o - 0.008, z + 0.05], k));
      G.cap([-0.36, o, z + 0.02], [-0.36, o + 0.10, z + 0.02], 0.085, 0.095, M.steel, 0.06);
    },
    depot(G, o) { // storage racks with cartons
      const z = Z - 0.30;
      for (const x of [-1.52, -0.5, 0.52, 1.54]) for (const zz of [z - 0.24, z + 0.24]) G.box([x, o + 0.13, zz], [0.022, 1.05, 0.022], null, 0.003, M.bin);
      for (let r = 0; r < 3; r++) {
        const y = o - 0.55 + r * 0.62; G.box([0, y, z - 0.24], [1.54, 0.028, 0.014], null, 0.003, M.carton); G.box([0, y, z], [1.54, 0.008, 0.25], null, 0.002, M.leg);
        for (let i = 0; i < 7; i++) { const a = VX.hash(r * 17 + i * 3 + 2), h = 0.10 + 0.12 * a; if (a < 0.12) continue; const x = -1.30 + i * 0.43; G.box([x, y + 0.01 + h, z - 0.02], [0.17 + 0.03 * a, h, 0.19], Q.axis([0, 1, 0], (a - 0.5) * 0.12), 0.004, M.box2); G.box([x, y + 0.012 + h * 2, z - 0.02], [0.17 + 0.03 * a, 0.0006, 0.022], Q.axis([0, 1, 0], (a - 0.5) * 0.12), 0.0002, M.wall); }
      }
      for (let i = 0; i < 3; i++) G.box([XW + 0.30, FLOOR + 0.16 + i * 0.30, -0.10], [0.21, 0.145, 0.20], Q.axis([0, 1, 0], 0.06 * (i - 1)), 0.004, M.box2);
    }
  };

  /* ---------- a simple standing person and small stations, used for the network and the line ---------- */
  function person(G, t, seed) {
    const w = Math.sin(t * 1.1 + seed * 5) * 0.05, w2 = Math.cos(t * 0.9 + seed * 3) * 0.05, z = 0.60;
    G.cap([-0.17, 0.42, z], [0.17, 0.42, z], 0.062, 0.062, M.cloth2); G.cap([0, 0.36, z], [0, -0.02, z + 0.03], 0.135, 0.118, M.cloth2);
    G.cap([0, 0.58, z - 0.03], [0, 0.63, z - 0.03], 0.075, 0.084, M.skin); G.cap([0, 0.45, z], [0, 0.55, z - 0.02], 0.045, 0.045, M.skin);
    for (const s of [-1, 1]) {
      const h = [s * 0.14 + (s > 0 ? w : w2), 0.055 + Math.abs(s > 0 ? w2 : w) * 0.6, 0.255 + (s > 0 ? w2 : w) * 0.7], sh = [s * 0.20, 0.42, z], e = elbow(sh, h, 0.29, 0.28, [s * 0.6, -1, 0.1]);
      G.cap(sh, e, 0.052, 0.042, M.cloth2); G.cap(e, h, 0.040, 0.026, M.cloth2); G.cap(h, V.add(h, [0, -0.012, -0.075]), 0.026, 0.018, M.skin);
      G.cap([s * 0.08, -0.05, z + 0.03], [s * 0.10, FLOOR + 0.05, z + 0.06], 0.082, 0.046, M.cloth);
    }
  }
  function station(G, kind, t, seed) {
    G.box([0, -0.03, 0], [0.62, 0.03, 0.36], null, 0.006, M.bench); G.box([0, -0.48, 0], [0.56, 0.42, 0.30], null, 0.01, M.wall2);
    if (kind === 0) { G.box([0.30, 0.10, -0.10], [0.16, 0.10, 0.14], null, 0.01, M.tray); G.box([-0.30, 0.05, -0.08], [0.17, 0.05, 0.14], null, 0.006, M.box2); part(G, [0, 0, -0.06], 'mug'); }
    if (kind === 1) { G.box([0, 0.30, -0.22], [0.52, 0.30, 0.05], null, 0.008, M.wall2); for (let i = 0; i < 4; i++) G.box([-0.36 + i * 0.24, 0.07, -0.08], [0.09, 0.07, 0.10], null, 0.01, i % 2 ? M.bin : M.tray); }
    if (kind === 2) { G.box([0.20, 0.30, -0.10], [0.36, 0.30, 0.22], null, 0.02, M.wall); G.box([0.20, 0.32, 0.125], [0.22, 0.16, 0.006], null, 0.004, M.gear); G.box([-0.38, 0.05, 0], [0.13, 0.05, 0.14], null, 0.006, M.box2); }
    if (kind === 3) { const a = t * 0.8 + seed * 9, f = [Math.sin(a) * 0.26, 0.215 + 0.045 * Math.sin(a * 2), 0.10]; arm(G, [0, 0, -0.24], f, [0, -1, 0]); G.box(V.add(f, [0, -0.035, 0]), [0.045, 0.03, 0.02], null, 0.006, M.joint); for (let i = 0; i < 3; i++) G.box([-0.32 + i * 0.32, 0.04, 0.10], [0.07, 0.04, 0.07], null, 0.004, M.box2); }
    else person(G, t, seed);
  }

  /* gantry module of a capture line; w = half width, open = how far the frame has come down (0..1) */
  function gantry(G, w, h, m) {
    m = m || M.gear2; const y = FLOOR;
    for (const s of [-1, 1]) for (const z of [-0.42, 0.42]) { G.box([s * w, y + h / 2, z], [0.030, h / 2, 0.030], null, 0.006, m); G.box([s * w, y + 0.012, z], [0.075, 0.012, 0.075], null, 0.004, M.leg); }
    for (const z of [-0.42, 0.42]) G.box([0, y + h, z], [w + 0.03, 0.034, 0.030], null, 0.006, m);
    for (const s of [-1, 1]) { G.box([s * w, y + h, 0], [0.030, 0.034, 0.42], null, 0.006, m); G.box([s * w, y + 0.62, 0], [0.018, 0.018, 0.42], null, 0.004, m); }
  }

  /* humanoid upper body that repeats the operator's motion */
  function humanoid(G, p, o) {
    const m = (o && o.m) || M.shell, j = (o && o.j) || M.joint, z = 0.62;
    dexHand(G, p.R, p.fR, m, j); dexHand(G, p.L, p.fL, m, j);
    [[p.R, p.fR, SH[0], 1], [p.L, p.fL, SH[1], -1]].forEach(([P, fr, sh, sd]) => {
      const w = V.add(P[1], V.mul(fr.u, -0.058)), e = elbow(sh, w, 0.30, 0.26, [sd * 0.55, -1, 0.15]), d = V.norm(V.sub(e, w)), k = V.norm(V.sub(sh, e)), ax = V.norm(V.cross(d, k));
      G.cap(w, V.lerp(w, e, 0.86), 0.030, 0.042, m, 0.3); G.cap(V.lerp(w, e, 0.10), V.lerp(w, e, 0.16), 0.034, 0.035, j, 0.1);
      G.cap(V.add(e, V.mul(ax, -0.046)), V.add(e, V.mul(ax, 0.046)), 0.045, 0.045, j, 0.2); G.cap(V.lerp(e, sh, 0.16), V.lerp(e, sh, 0.84), 0.043, 0.054, m, 0.4);
      G.cap(V.add(sh, [-0.055 * sd, 0, 0]), V.add(sh, [0.040 * sd, 0, 0]), 0.066, 0.064, m, 0.5); G.cap(V.add(sh, [0.040 * sd, 0, 0]), V.add(sh, [0.050 * sd, 0, 0]), 0.046, 0.044, j, 0.1);
    });
    if (o && o.body === false) return;
    G.box([0, 0.26, z], [0.135, 0.150, 0.095], null, 0.045, m); G.box([0, 0.285, z - 0.094], [0.070, 0.050, 0.008], null, 0.006, j); G.cap([0, 0.12, z], [0, -0.02, z], 0.075, 0.085, j, 0.3); G.box([0, -0.08, z], [0.125, 0.065, 0.085], null, 0.035, m);
    G.cap([0, 0.40, z - 0.01], [0, 0.47, z - 0.02], 0.038, 0.038, j, 0.2);
    G.cap([0, 0.53, z - 0.035], [0, 0.585, z - 0.035], 0.078, 0.082, m); G.box([0, 0.552, z - 0.098], [0.062, 0.030, 0.022], null, 0.018, M.gear); G.box([0, 0.552, z - 0.119], [0.040, 0.0028, 0.002], null, 0.001, glow(COOL, 5));
    for (const sd of [-1, 1]) { G.cap([sd * 0.085, -0.13, z], [sd * 0.095, -0.48, z - 0.01], 0.070, 0.056, m, 0.4); G.cap([sd * 0.095 - 0.045, -0.50, z - 0.01], [sd * 0.095 + 0.045, -0.50, z - 0.01], 0.052, 0.052, j, 0.2); G.cap([sd * 0.095, -0.53, z - 0.005], [sd * 0.10, FLOOR + 0.10, z + 0.02], 0.052, 0.040, m, 0.3); G.box([sd * 0.10, FLOOR + 0.035, z - 0.03], [0.045, 0.034, 0.11], null, 0.018, j); }
  }

  /* ---------- one configurable take: set, light, view, object, moment ---------- */
  const TOP = { line: null, kitchen: { c: [0.30, 0.215, 0.14], r: 0.42, id: 5 }, depot: { c: [0.13, 0.14, 0.155], r: 0.6, id: 5 } };
  const OBJ = ['mug', 'bottle', 'box'];
  function scene(S, o) {
    const ep = SIM.episodes[o.ep || 0], p = SIM.pose(ep, o.t), G = group(S, [0, 0, 0], 0), ego = o.view === 'ego', top = o.view === 'top', side = o.view === 'side', k = OBJ[o.ep || 0];
    const W = o.w == null ? 1 : o.w, C = o.c == null ? 1 : o.c, A = o.k == null ? 1 : o.k; // warm, cool and fill levels
    S.box([0, FLOOR - 0.05, 0], [16, 0.05, 16], null, 0.01, M.floor);
    bench(G, 0.78, 0.40, TOP[o.set]); fixtures(G, k);
    part(G, p.obj.base, k, p.obj.yaw); operator(G, p, { body: !ego && !top });
    const back = group(S, [0, 0, ego ? 0.06 : SB], ego ? Math.PI : 0); walls(back); SETS[o.set](back, 0, A);
    const wash = [ego ? -1 : 1, V.lerp(WHITE, C < 0.1 ? WARM : WHITE, 0.7)];
    for (const x of [-1, 0, 1]) S.lamp(back.T([x * 1.02, 1.42, 0.62]), wash[1], 0.60 * A, 3.8, 0.3);
    S.lamp([0.3, 2.3, ego ? 1.0 : -1.9], COOL, 0.35 * A, 5, 0.3);
    const lz = ego ? 0.10 : -0.10, l0 = [1.5 + (o.sw || 0), 2.36, lz], l1 = [-1.5 + (o.sw || 0), 2.36, lz], aim = [0, 0, -0.05];
    let eye, tgt, fov = 40;
    if (ego) { eye = V.lerp(p.head.p, [0.02, 0.60, 0.40], 0.6); tgt = V.lerp(V.add(eye, V.mul(p.head.f, 0.62)), [0.0, 0.0, -0.10], 0.72); fov = 46; } else if (top) { eye = [0.0, 1.28, -0.06]; tgt = [0, 0, -0.02]; fov = 42; } else if (side) { eye = [-1.15, 0.34, -0.62]; tgt = [0.02, 0.10, 0.02]; fov = 34; } else { eye = [0.62, 0.52, -1.42]; tgt = [0.0, 0.17, 0.10]; fov = 40; }
    return { pose: p, f: { eye, tgt, fov, exp: 1.15, haze: ego || top ? 0.016 : 0.034, fog: [0.09, 4], amb: [0.014 * A + 0.003, 0.016 * A + 0.003, 0.021 * A + 0.004], time: o.t, lights: [{ p: l0, t: aim, ang: 13, soft: 0.45, c: WARM, k: 2.1 * W, blur: 0.0036 }, { p: l1, t: aim, ang: 13, soft: 0.45, c: COOL, k: 2.1 * C, blur: 0.0036 }] } };
  }
  const LIGHT = { both: [1, 1, 1], warm: [1.25, 0, 0.8], low: [0.16, 0.34, 0.16] };

  VX.set = { humanoid, scene, LIGHT, FLOOR, WARM, COOL, WHITE, M, glow, group, elbow, hand, operator, dexHand, gripper, arm, part, bench, fixtures, lampHead, truss, camRig, flag, walls, SETS, person, station, gantry, tcpOf, Z, SB };
})();
