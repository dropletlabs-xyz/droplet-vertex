/* core.js — shared math, camera, canvas and loop helpers for every figure. */
(function () {
  const VX = (window.VX = window.VX || {});

  /* ---------- vectors ---------- */
  const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
    // local (a along u, b along v, c along n) -> world
    frame: (o, f, l) => [
      o[0] + f.u[0] * l[0] + f.v[0] * l[1] + f.n[0] * l[2],
      o[1] + f.u[1] * l[0] + f.v[1] * l[1] + f.n[1] * l[2],
      o[2] + f.u[2] * l[0] + f.v[2] * l[1] + f.n[2] * l[2]
    ],
    rotY: (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; },
    rotX: (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
  };
  VX.V = V;

  VX.clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  VX.smooth = (t) => { t = VX.clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }; // minimum-jerk
  VX.ease = (t) => { t = VX.clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  VX.mix = (a, b, t) => a + (b - a) * t;
  VX.hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- camera ---------- */
  // Returns a projector for a pinhole camera. focal is in px.
  VX.camera = function (eye, target, fovDeg, w, h, cx, cy, upHint) {
    const f = V.norm(V.sub(target, eye));
    let r = V.cross(f, upHint || [0, 1, 0]);
    if (V.len(r) < 1e-6) r = [1, 0, 0];
    r = V.norm(r);
    const u = V.cross(r, f);
    const focal = (h / 2) / Math.tan((fovDeg * Math.PI) / 360);
    cx = cx == null ? w / 2 : cx; cy = cy == null ? h / 2 : cy;
    return {
      eye, f, r, u, focal,
      p(pt) {
        const dx = pt[0] - eye[0], dy = pt[1] - eye[1], dz = pt[2] - eye[2];
        const z = dx * f[0] + dy * f[1] + dz * f[2];
        if (z < 0.02) return null;
        const x = dx * r[0] + dy * r[1] + dz * r[2];
        const y = dx * u[0] + dy * u[1] + dz * u[2];
        return [cx + (x / z) * focal, cy - (y / z) * focal, z, focal / z];
      }
    };
  };
  VX.orbitEye = (target, yaw, pitch, dist) => [
    target[0] + dist * Math.cos(pitch) * Math.sin(yaw),
    target[1] + dist * Math.sin(pitch),
    target[2] + dist * Math.cos(pitch) * Math.cos(yaw)
  ];

  /* ---------- canvas ---------- */
  VX.fit = function (cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(cv.clientWidth)), h = Math.max(1, Math.round(cv.clientHeight));
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  };

  /* ---------- animation loop: runs only while the element is near the viewport ---------- */
  VX.STATIC = /[?&]static\b/.test(location.search);
  VX.animate = function (el, fn) {
    let vis = false, id = 0, last = 0;
    const tick = (ts) => {
      id = 0;
      if (!vis || document.hidden) { last = 0; return; }
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 1 / 60;
      last = ts;
      fn(dt, ts / 1000);
      if (!VX.STATIC) id = requestAnimationFrame(tick);
    };
    const kick = () => { if (vis && !id) id = requestAnimationFrame(tick); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { vis = es[es.length - 1].isIntersecting; kick(); }, { rootMargin: '160px 0px' }).observe(el);
    } else { vis = true; kick(); }
    document.addEventListener('visibilitychange', kick);
    return { kick, draw: () => fn(0, performance.now() / 1000) };
  };

  /* ---------- i18n access ---------- */
  VX.lang = 'en';
  VX.t = function (key, lang) {
    const src = window.VX_CONTENT[lang || VX.lang] || window.VX_CONTENT.en;
    return key.split('.').reduce((o, k) => (o == null ? o : o[k]), src);
  };
  VX.onLang = [];

  /* ---------- colours (read once from CSS) ---------- */
  VX.C = { bg: '#050505', ink: '#EDECE7', dim: '#A3A19B', mute: '#62615C', faint: '#3A3936', line: '#191918', line2: '#2A2A27', sig: '#5BC8F5', sig2: '#2E9FD6', hot: '#FF5B2E' };
  VX.rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  VX.MONO = '"Martian Mono", Consolas, "SF Mono", Menlo, monospace';

  /* ---------- SHA-256 (sync, small) ---------- */
  VX.sha256 = function (msg) {
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const bytes = new TextEncoder().encode(msg);
    const l = bytes.length, bitLen = l * 8;
    const total = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(total); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(total - 4, bitLen >>> 0); dv.setUint32(total - 8, Math.floor(bitLen / 4294967296));
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const W = new Uint32Array(64);
    const rr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < total; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rr(W[i - 15], 7) ^ rr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rr(W[i - 2], 17) ^ rr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25), ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) | 0;
        const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22), mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H = [H[0] + a, H[1] + b, H[2] + c, H[3] + d, H[4] + e, H[5] + f, H[6] + g, H[7] + h].map((x) => x | 0);
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  };

  /* ---------- formatting ---------- */
  VX.f3 = (x) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(3);
  VX.tc = (t, fps = 30) => {
    const fr = Math.floor(t * fps), s = Math.floor(fr / fps), f = fr % fps;
    const p = (n) => String(n).padStart(2, '0');
    return `00:${p(Math.floor(s / 60))}:${p(s % 60)}:${p(f)}`;
  };
})();
