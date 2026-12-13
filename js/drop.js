/* drop.js — footer: the droplet as a point cloud; its apex is the vertex. */
(function () {
  const VX = window.VX, V = VX.V, C = VX.C;
  const cv = document.getElementById('dropCanvas');
  if (!cv) return;
  const R2 = Math.SQRT2, TY = Math.SQRT1_2;
  const pts = [];
  const rings = 40;
  for (let k = 0; k <= rings; k++) {
    const y = -1 + (k / rings) * (R2 + 1);
    const rho = y <= TY ? Math.sqrt(Math.max(0, 1 - y * y)) : Math.max(0, R2 - y);
    const n = Math.max(1, Math.round(rho * 54));
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + k * 0.37; pts.push([Math.cos(a) * rho, y, Math.sin(a) * rho]); }
  }
  const apex = [0, R2, 0];
  let time = 0, px = 0, spx = 0;
  cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width) * 2 - 1; });
  cv.addEventListener('pointerleave', () => (px = 0));

  VX.animate(cv, (dt) => {
    time += dt; spx = VX.mix(spx, px, 0.05);
    const { ctx, w, h } = VX.fit(cv);
    ctx.clearRect(0, 0, w, h);
    const cam = VX.camera([0, 0.55, 5.4], [0, 0.18, 0], 34, w, h, w / 2, h / 2);
    const rot = time * 0.32 + spx * 0.9, tilt = -0.12;
    const drawn = [];
    for (const p of pts) {
      const q = cam.p(V.rotX(V.rotY(p, rot), tilt)); if (!q) continue;
      drawn.push(q);
    }
    for (const q of drawn) {
      const depth = VX.clamp((q[2] - 4.4) / 2.0, 0, 1);
      ctx.fillStyle = VX.rgba(C.ink, 0.12 + (1 - depth) * 0.6);
      const s = 1 + (1 - depth) * 1.1;
      ctx.fillRect(q[0] - s / 2, q[1] - s / 2, s, s);
    }
    const a = cam.p(V.rotX(apex, tilt));
    if (a) {
      const pulse = (time * 0.7) % 1;
      ctx.strokeStyle = VX.rgba(C.sig, 0.6 * (1 - pulse)); ctx.beginPath(); ctx.arc(a[0], a[1], 6 + pulse * 26, 0, 7); ctx.stroke();
      ctx.fillStyle = C.sig; ctx.fillRect(a[0] - 4, a[1] - 4, 8, 8);
      ctx.strokeStyle = VX.rgba(C.ink, 0.4); ctx.beginPath(); ctx.moveTo(a[0] + 8, a[1] - 4); ctx.lineTo(a[0] + 40, a[1] - 26); ctx.lineTo(a[0] + 70, a[1] - 26); ctx.stroke();
      ctx.font = `9px ${VX.MONO}`; ctx.fillStyle = C.ink; ctx.fillText('VERTEX', a[0] + 76, a[1] - 23);
      ctx.fillStyle = C.mute; ctx.fillText('apex · y = √2 r', a[0] + 76, a[1] - 10);
    }
  });
})();
