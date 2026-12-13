/* proof.js — Fig. 06: a day of clips hashed (real SHA-256) into a Merkle root that gets anchored. */
(function () {
  const VX = window.VX;
  const svg = document.getElementById('merkle');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; };
  const LEAF_Y = 410, L1_Y = 330, L2_Y = 250, ROOT_Y = 172, ANCHOR_Y = 58;
  const xs0 = Array.from({ length: 8 }, (_, i) => 56 + i * 75.4);
  const xs1 = [0, 1, 2, 3].map((i) => (xs0[2 * i] + xs0[2 * i + 1]) / 2);
  const xs2 = [0, 1].map((i) => (xs1[2 * i] + xs1[2 * i + 1]) / 2);
  const xr = (xs2[0] + xs2[1]) / 2;

  // static grid
  const grid = el('g', { opacity: '0.5' });
  for (let x = 20; x <= 620; x += 20) for (let y = 30; y <= 500; y += 20) el('rect', { x: x - 0.5, y: y - 0.5, width: 1, height: 1, fill: '#2A2A27' }, grid);

  const edgesG = el('g', {}), nodesG = el('g', {}), textG = el('g', {});
  function elbow(x1, y1, x2, y2) { const my = (y1 + y2) / 2; return { d: `M${x1} ${y1} V${my} H${x2} V${y2}`, len: Math.abs(y1 - my) + Math.abs(x1 - x2) + Math.abs(my - y2) }; }
  const edges = [];
  const mkEdge = (x1, y1, x2, y2, lvl) => { const e = elbow(x1, y1, x2, y2); const p = el('path', { d: e.d, fill: 'none', stroke: '#62615C', 'stroke-width': 1, 'stroke-dasharray': e.len, 'stroke-dashoffset': e.len }, edgesG); edges.push({ p, len: e.len, lvl }); };
  xs0.forEach((x, i) => mkEdge(x, LEAF_Y - 6, xs1[i >> 1], L1_Y + 7, 1));
  xs1.forEach((x, i) => mkEdge(x, L1_Y - 7, xs2[i >> 1], L2_Y + 7, 2));
  xs2.forEach((x) => mkEdge(x, L2_Y - 7, xr, ROOT_Y + 9, 3));
  const anchorEdge = el('path', { d: `M${xr} ${ROOT_Y - 9} V${ANCHOR_Y + 40}`, fill: 'none', stroke: '#5BC8F5', 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: 0 }, edgesG);

  const leaves = xs0.map((x) => ({
    sq: el('rect', { x: x - 4, y: LEAF_Y - 4, width: 8, height: 8, fill: '#EDECE7', opacity: 0 }, nodesG),
    lab: el('text', { x, y: LEAF_Y + 26, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#A3A19B', opacity: 0 }, textG),
    hash: el('text', { x, y: LEAF_Y + 42, 'text-anchor': 'middle', 'font-size': 9, fill: '#62615C', opacity: 0 }, textG)
  }));
  const mkNode = (x, y, s) => ({
    sq: el('rect', { x: x - s / 2, y: y - s / 2, width: s, height: s, fill: '#050505', stroke: '#EDECE7', 'stroke-width': 1, opacity: 0 }, nodesG),
    hash: el('text', { x: x + s / 2 + 7, y: y + 3.5, 'font-size': 9, fill: '#A3A19B', opacity: 0 }, textG)
  });
  const l1 = xs1.map((x) => mkNode(x, L1_Y, 10)), l2 = xs2.map((x) => mkNode(x, L2_Y, 11));
  const root = {
    halo: el('rect', { x: xr - 15, y: ROOT_Y - 15, width: 30, height: 30, fill: 'none', stroke: '#5BC8F5', 'stroke-width': 1, opacity: 0 }, nodesG),
    sq: el('rect', { x: xr - 7, y: ROOT_Y - 7, width: 14, height: 14, fill: '#5BC8F5', opacity: 0 }, nodesG),
    lab: el('text', { x: xr + 24, y: ROOT_Y - 2, 'font-size': 9.5, fill: '#EDECE7', opacity: 0, 'letter-spacing': '0.08em' }, textG),
    hash: el('text', { x: xr + 24, y: ROOT_Y + 12, 'font-size': 9, fill: '#5BC8F5', opacity: 0 }, textG)
  };
  const anchor = {
    box: el('rect', { x: xr - 150, y: ANCHOR_Y - 26, width: 300, height: 64, fill: '#050505', stroke: '#2A2A27', opacity: 0 }, nodesG),
    t1: el('text', { x: xr, y: ANCHOR_Y - 4, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#EDECE7', opacity: 0, 'letter-spacing': '0.1em' }, textG),
    t2: el('text', { x: xr, y: ANCHOR_Y + 14, 'text-anchor': 'middle', 'font-size': 9, fill: '#62615C', opacity: 0 }, textG)
  };
  const dayLab = el('text', { x: 20, y: 500, 'font-size': 9, fill: '#62615C' }, textG);

  let day = 0, data = null;
  function build() {
    const d = new Date(Date.UTC(2026, 11, 7 + day));
    const date = d.toISOString().slice(0, 10);
    const leafH = xs0.map((_, i) => {
      const id = 412 + day * 8 + i;
      return { id, h: VX.sha256(`clip-${String(id).padStart(4, '0')}|consent-C-${String(1200 + ((id * 37) % 300)).padStart(4, '0')}|${date}T${String(9 + i).padStart(2, '0')}:${String((i * 17) % 60).padStart(2, '0')}:00Z`) };
    });
    const h1 = [0, 1, 2, 3].map((i) => VX.sha256(leafH[2 * i].h + leafH[2 * i + 1].h));
    const h2 = [0, 1].map((i) => VX.sha256(h1[2 * i] + h1[2 * i + 1]));
    const hr = VX.sha256(h2[0] + h2[1]);
    data = { date, leafH, h1, h2, hr };
    const leafWord = VX.t('proof.leaf');
    leaves.forEach((L, i) => { L.lab.textContent = `${leafWord} ${String(leafH[i].id).padStart(4, '0')}`; L.hash.textContent = leafH[i].h.slice(0, 6); });
    l1.forEach((n, i) => (n.hash.textContent = h1[i].slice(0, 6)));
    l2.forEach((n, i) => (n.hash.textContent = h2[i].slice(0, 6)));
    root.lab.textContent = VX.t('proof.root').toUpperCase();
    root.hash.textContent = hr.slice(0, 16) + '…';
    anchor.t1.textContent = '✓ ' + VX.t('proof.anchor').toUpperCase();
    anchor.t2.textContent = `root ${hr.slice(0, 20)}…  ·  ${date}T23:59:59Z`;
    dayLab.textContent = `DAY ${date}  ·  SHA-256  ·  8 / 8`;
  }
  build();
  VX.onLang.push(build);

  const CYCLE = 10.5;
  let time = 0;
  const op = (e, a) => e.setAttribute('opacity', a.toFixed(3));
  VX.animate(svg.parentElement, (dt) => {
    time += dt;
    if (time > CYCLE) { time = 0; day++; build(); }
    const t = time;
    const fadeOut = 1 - VX.clamp((t - (CYCLE - 0.6)) / 0.6, 0, 1);
    leaves.forEach((L, i) => {
      const a = VX.clamp((t - i * 0.26) / 0.3, 0, 1) * fadeOut;
      op(L.sq, a); op(L.lab, a); op(L.hash, VX.clamp((t - i * 0.26 - 0.2) / 0.3, 0, 1) * fadeOut);
    });
    const lv = (start, dur) => VX.clamp((t - start) / dur, 0, 1);
    for (const e of edges) {
      const s = e.lvl === 1 ? lv(2.3, 0.8) : e.lvl === 2 ? lv(3.6, 0.7) : lv(4.7, 0.6);
      e.p.setAttribute('stroke-dashoffset', (e.len * (1 - VX.ease(s))).toFixed(1));
      op(e.p, fadeOut);
    }
    l1.forEach((n) => { const a = lv(3.0, 0.3) * fadeOut; op(n.sq, a); op(n.hash, a); });
    l2.forEach((n) => { const a = lv(4.2, 0.3) * fadeOut; op(n.sq, a); op(n.hash, a); });
    const ra = lv(5.3, 0.35) * fadeOut;
    op(root.sq, ra); op(root.lab, ra); op(root.hash, ra);
    const pulse = t > 5.3 ? 0.5 + 0.5 * Math.sin((t - 5.3) * 4) : 0;
    op(root.halo, ra * (0.25 + 0.5 * pulse));
    op(anchorEdge, lv(6.0, 0.4) * fadeOut);
    const aa = lv(6.4, 0.4) * fadeOut;
    op(anchor.box, aa); op(anchor.t1, aa); op(anchor.t2, aa);
    anchor.box.setAttribute('stroke', t > 6.6 ? '#5BC8F5' : '#2A2A27');
  });
})();
