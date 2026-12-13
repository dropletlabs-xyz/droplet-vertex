/* main.js — shell (nav, submenus, mobile menu, footer), copy (i18n), reveal, progress chain.
   Every page sets <body data-page="home|data|body|trust|work">; the shell is built here once. */
(function () {
  const VX = window.VX, C = window.VX_CONTENT, S = C.site, H = S.hrefs;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const html = document.documentElement;
  const PAGE = document.body.dataset.page || 'home';
  VX.GATES_X = [0.26, 0.50, 0.74];
  if (VX.STATIC) html.classList.add('static');

  /* ---------- language ---------- */
  const qp = new URLSearchParams(location.search).get('lang');
  let saved = null; try { saved = localStorage.getItem('vx-lang'); } catch (e) {}
  VX.lang = qp === 'zh' || qp === 'en' ? qp : saved === 'zh' ? 'zh' : 'en';

  let zhFont = false;
  function loadZh() {
    if (zhFont) return; zhFont = true;
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;600&display=swap';
    document.head.appendChild(l);
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plain = (s) => String(s).replace(/<br>/g, ' ');

  /* ---------- shell (built once) ---------- */
  const MARK = '<svg class="vmark" viewBox="80 14 352 410" aria-hidden="true"><path d="M256 55 L356.8 155.2 A142.5 142.5 0 1 1 155.2 155.2 Z" fill="none" stroke="currentColor" stroke-width="30"/><circle cx="256" cy="55" r="48" fill="#050505"/><circle cx="256" cy="55" r="33" fill="var(--sig)"/></svg>';
  const CARET = '<svg class="cv" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

  $('#nav').innerHTML = `
    <a class="brand" href="${H.home}" aria-label="Droplet Vertex">${MARK}<span class="brand-t"><i>Droplet</i><b>Vertex</b></span></a>
    <nav class="menu" id="menu" aria-label="Pages"></nav>
    <div class="nav-r">
      <button class="lang js-lang" type="button" data-t="nav.lang"></button>
      <a class="parent" href="${S.parent}" target="_blank" rel="noopener"><span data-t="nav.parent"></span><span class="ne">↗</span></a>
      <a class="nav-cta${PAGE === 'work' ? ' on' : ''}" href="${PAGE === 'home' ? '#contact' : H.work + '#contact'}"><span data-t="nav.work"></span><i class="arr">→</i></a>
      <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="sheet"><span class="bt" id="burgerT"></span><span class="bi" aria-hidden="true"><i></i><i></i></span></button>
    </div>`;

  const sheet = document.createElement('div');
  sheet.className = 'sheet'; sheet.id = 'sheet';
  sheet.innerHTML = `<div class="sheet-in wrap"><a class="sp-home" href="${H.home}" data-t="nav.home"></a><div id="sheetPages"></div>
    <div class="sheet-foot"><button class="lang js-lang" type="button" data-t="nav.lang"></button><a class="parent" href="${S.parent}" target="_blank" rel="noopener"><span data-t="nav.parent"></span> ↗</a></div></div>`;
  $('#nav').after(sheet);

  $('#foot').innerHTML = `
    <div class="wrap foot-g">
      <div class="foot-art"><canvas id="dropCanvas" aria-hidden="true"></canvas></div>
      <div class="foot-info">
        <a class="dl-lock" href="${S.parent}" target="_blank" rel="noopener" aria-label="Droplet Labs"><img src="assets/logo-horizontal-dark-t.png" alt="Droplet Labs"></a>
        <p class="foot-co" data-t="foot.company"></p>
        <div class="foot-map" id="footMap"></div>
        <p class="foot-links"><a href="${S.parent}" target="_blank" rel="noopener"><span data-t="foot.visit"></span> ↗</a><a id="footMail" href="#"></a></p>
        <div class="foot-bot mono"><span data-t="foot.rights"></span><span class="fb-r"><button class="lang js-lang" type="button" data-t="nav.lang"></button><a href="#top" data-t="foot.top"></a></span></div>
      </div>
    </div>`;

  const chainEl = document.createElement('aside');
  chainEl.className = 'chain'; chainEl.id = 'chain'; chainEl.setAttribute('aria-hidden', 'true');
  chainEl.innerHTML = '<svg id="chainSvg" width="64" height="320"></svg>';
  document.body.appendChild(chainEl);

  /* ---------- render all copy ---------- */
  function render() {
    const t = VX.t, L = VX.lang, P = t('pages'), order = S.order;
    html.lang = L === 'zh' ? 'zh' : 'en';
    if (L === 'zh') loadZh();
    document.title = PAGE === 'home' ? t('meta.title') : `${plain(P[PAGE].name)} · Droplet Vertex`;
    const md = $('meta[name="description"]'); if (md) md.content = t('meta.desc');

    $$('[data-t]').forEach((el) => { const v = t(el.dataset.t); if (typeof v === 'string') el.textContent = v; });
    $$('[data-th]').forEach((el) => { const v = t(el.dataset.th); if (typeof v === 'string') el.innerHTML = v; });
    $('#burgerT').textContent = t(sheetOpen ? 'nav.close' : 'nav.menu');

    // desktop menu with submenus (Work with us is the CTA button)
    $('#menu').innerHTML = order.filter((id) => id !== 'work').map((id) => {
      const p = P[id], on = id === PAGE;
      return `<div class="mi${on ? ' on' : ''}"><a class="mi-a" href="${H[id]}"${on ? ' aria-current="page"' : ''}>${esc(p.name)}${CARET}</a>
        <div class="dd"><div class="dd-in"><p class="dd-h"><span class="doto">${p.n}</span>${esc(p.note)}</p>${p.subs.map((s, i) =>
          `<a href="${H[id]}#${s.id}"><span class="n">0${i + 1}</span><span class="t">${esc(s.t)}</span><span class="d">${esc(s.d)}</span></a>`).join('')}</div></div></div>`;
    }).join('');

    // mobile sheet + footer map
    $('#sheetPages').innerHTML = order.map((id) => {
      const p = P[id];
      return `<div class="sp${id === PAGE ? ' on' : ''}"><a class="sp-a" href="${H[id]}"><span class="n doto">${p.n}</span><span class="t">${esc(p.name)}</span></a>
        <div class="sp-s">${p.subs.map((s) => `<a href="${H[id]}#${s.id}">${esc(s.t)}</a>`).join('')}</div></div>`;
    }).join('');
    $('#footMap').innerHTML = order.map((id) => {
      const p = P[id];
      return `<div><a class="fm-h" href="${H[id]}">${esc(p.name)}</a>${p.subs.map((s) => `<a href="${H[id]}#${s.id}">${esc(s.t)}</a>`).join('')}</div>`;
    }).join('');

    // sub-page header + next-page band
    const ph = $('#pheadIn');
    if (ph) {
      const p = P[PAGE];
      ph.innerHTML = `<p class="crumb mono"><a href="${H.home}">Droplet Vertex</a><span class="sl">/</span><span>${esc(p.name)}</span></p>
        <div class="ph-g"><div class="ph-c"><h1 class="ph-t disp">${p.title}</h1><p class="ph-l">${esc(p.lede)}</p></div><span class="ph-n doto" aria-hidden="true">${p.n}</span></div>
        <nav class="subnav" aria-label="${esc(plain(p.name))}">${p.subs.map((s, i) =>
          `<a href="#${s.id}"><span class="n">0${i + 1}</span><span class="t">${esc(s.t)}</span><span class="d">${esc(s.d)}</span><i aria-hidden="true">↓</i></a>`).join('')}</nav>`;
    }
    const nx = $('#next');
    if (nx) {
      const id = order[(order.indexOf(PAGE) + 1) % order.length], p = P[id];
      nx.innerHTML = `<a class="next-a" href="${H[id]}"><span class="next-l mono">${esc(t('nav.next'))} · ${p.n}</span><span class="next-t disp"><span>${esc(p.name)}</span><i aria-hidden="true">→</i></span><span class="next-d">${esc(p.line)}</span></a>`;
    }

    // home: hero title (line-masked) + index rows
    const h1 = $('#heroTitle');
    if (h1) {
      const wasIn = h1.classList.contains('in');
      h1.innerHTML = t('hero.title').map((s) => `<span class="ln"><span>${esc(s)}</span></span>`).join('');
      if (wasIn) h1.classList.add('in');
    }
    const rows = $('#rows');
    if (rows) rows.innerHTML = ['data', 'body', 'trust'].map((id) => {
      const p = P[id];
      return `<a class="row" href="${H[id]}"><span class="n doto">${p.n}</span><span class="tt"><span class="nm disp">${esc(p.name)}</span><span class="ln">${esc(p.line)}</span></span><span class="st mono">${esc(p.stat)}</span><span class="ar" aria-hidden="true">→</span></a>`;
    }).join('');

    // data page
    const spec = $('#specList');
    if (spec) spec.innerHTML = t('episode.spec').map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');

    // body page
    const bm = $('#bodyModes');
    if (bm) bm.innerHTML = t('body.modes').map((m, i) =>
      `<li><button type="button" role="tab" data-k="${m.k}" aria-selected="${i === VX.bodyMode ? 'true' : 'false'}"><span class="mi-n">0${i}</span><span class="mn">${esc(m.name)}</span><span class="mt mono">${esc(m.note)}</span></button></li>`).join('');

    // trust page
    const gl = $('#gateLabels');
    if (gl) {
      gl.innerHTML = t('quality.gates').map((g, i) =>
        `<div class="gl" style="left:${VX.GATES_X[i] * 100}%"><span class="n">${g.n}</span><span class="nm">${esc(g.name)}</span><span class="nt">${esc(g.note)}</span></div>`).join('') +
        `<div class="gl out"><span class="nm">${esc(t('quality.out'))} →</span></div>`;
      $('#gateList').innerHTML = t('quality.gates').map((g) => `<li><span class="n">${g.n}</span><span class="nm mono">${esc(g.name)}</span><span class="nt">${esc(g.note)}</span></li>`).join('');
    }
    const pl = $('#proofLines');
    if (pl) pl.innerHTML = t('proof.lines').map((s) => `<li>${esc(s)}</li>`).join('');

    // work page + home contact
    const tiers = $('#tierList');
    if (tiers) tiers.innerHTML = t('work.tiers').map((x) =>
      `<div class="tier"><span class="n">${x.n}</span><span class="nm">${esc(x.name)}</span><p class="nt">${esc(x.note)}</p><span class="tm">${esc(x.term)}</span></div>`).join('');
    const mail = S.email;
    const doors = $('#doors');
    if (doors) doors.innerHTML = t('work.doors').map((d, i) =>
      `<a class="door" href="mailto:${mail}?subject=${encodeURIComponent(d.subject)}"><span class="who">${esc(d.who)}</span><span class="crd">0${i + 1} / 03</span><span class="act"><span>${esc(d.act)}</span><i>↗</i></span></a>`).join('');
    $$('.js-mail').forEach((a) => { a.textContent = mail; a.href = `mailto:${mail}`; });
    const fm = $('#footMail'); fm.textContent = mail; fm.href = `mailto:${mail}`;

    VX.onLang.forEach((fn) => fn(L));
    observeReveal();
  }

  function setLang(l) {
    VX.lang = l;
    try { localStorage.setItem('vx-lang', l); } catch (e) {}
    render();
  }
  $$('.js-lang').forEach((b) => b.addEventListener('click', () => setLang(VX.lang === 'en' ? 'zh' : 'en')));

  /* ---------- mobile menu ---------- */
  let sheetOpen = false;
  const burger = $('#burger');
  function setSheet(open) {
    sheetOpen = open;
    html.classList.toggle('sheet-open', open);
    burger.setAttribute('aria-expanded', String(open));
    $('#burgerT').textContent = VX.t(open ? 'nav.close' : 'nav.menu');
  }
  burger.addEventListener('click', () => setSheet(!sheetOpen));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setSheet(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheetOpen) setSheet(false); });
  addEventListener('resize', () => { if (sheetOpen && innerWidth > 980) setSheet(false); });

  /* ---------- reveal ---------- */
  const REVEAL = '.sec .shead, .sec .h2, .sec .body, .fig, .legend, .seg, .same, .modes, .lines, .gcp, .tier, .door, .spec-g, .raw, .foot-co, .foot-map, .row, .more, .mail-line';
  let io = null;
  function observeReveal() {
    const els = $$(REVEAL).filter((el) => !el.classList.contains('in'));
    els.forEach((el) => el.classList.add('rv'));
    if (VX.STATIC || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    if (!io) io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el, i) => { el.style.transitionDelay = el.matches('.tier, .door, .row') ? `${(i % 3) * 0.08}s` : ''; io.observe(el); });
  }

  /* ---------- nav state ---------- */
  const nav = $('#nav');
  const secs = $$('main > section[id]');
  let active = 0;
  function onScroll() {
    nav.classList.toggle('scrolled', scrollY > 30);
    const y = innerHeight * 0.42;
    let a = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < y) a = i; });
    if (a !== active) { active = a; drawChain(); }
    chainEl.classList.toggle('on', scrollY > innerHeight * 0.5);
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- progress chain: a little kinematic chain that flexes with scroll speed ---------- */
  const svg = $('#chainSvg');
  const N = secs.length, LINK = N > 4 ? 38 : 46;
  const ang = new Float32Array(N), vel = new Float32Array(N);
  let sv = 0, lastY = scrollY, running = false;
  const NS = 'http://www.w3.org/2000/svg';
  const segs = [], nodes = [];
  for (let i = 1; i < N; i++) { const l = document.createElementNS(NS, 'line'); l.setAttribute('stroke-width', '1'); svg.appendChild(l); segs.push(l); }
  for (let i = 0; i < N; i++) {
    const r = document.createElementNS(NS, 'rect');
    r.style.pointerEvents = 'auto'; r.style.cursor = 'pointer';
    r.addEventListener('click', () => secs[i].scrollIntoView({ behavior: 'smooth' }));
    svg.appendChild(r); nodes.push(r);
  }
  function drawChain() {
    let x = 40, y = 6, a = 0;
    const P = [[x, y]];
    for (let i = 1; i < N; i++) { a += ang[i]; x += Math.sin(a) * LINK; y += Math.cos(a) * LINK; P.push([x, y]); }
    for (let i = 1; i < N; i++) { const l = segs[i - 1]; l.setAttribute('x1', P[i - 1][0]); l.setAttribute('y1', P[i - 1][1]); l.setAttribute('x2', P[i][0]); l.setAttribute('y2', P[i][1]); l.setAttribute('stroke', i <= active ? '#62615C' : '#252523'); }
    nodes.forEach((r, i) => {
      const s = i === active ? 8 : 6;
      r.setAttribute('width', s); r.setAttribute('height', s);
      r.setAttribute('x', P[i][0] - s / 2); r.setAttribute('y', P[i][1] - s / 2);
      r.setAttribute('fill', i === active ? '#5BC8F5' : i < active ? '#EDECE7' : '#050505');
      r.setAttribute('stroke', i === active ? '#5BC8F5' : i < active ? '#EDECE7' : '#3A3936');
    });
  }
  function chainStep() {
    const y = scrollY; sv = VX.mix(sv, y - lastY, 0.25); lastY = y;
    let settled = Math.abs(sv) < 0.05;
    for (let i = 1; i < N; i++) {
      const target = VX.clamp(-sv * 0.0022 * (0.4 + i / N), -0.42, 0.42);
      vel[i] += (target - ang[i]) * 0.10 - vel[i] * 0.16;
      ang[i] += vel[i];
      if (Math.abs(vel[i]) > 1e-4 || Math.abs(target - ang[i]) > 1e-3) settled = false;
    }
    drawChain();
    if (!settled) requestAnimationFrame(chainStep); else running = false;
  }
  addEventListener('scroll', () => { if (!running) { running = true; requestAnimationFrame(chainStep); } }, { passive: true });

  /* ---------- boot ---------- */
  VX.bodyMode = 0;
  VX.PAGE = PAGE;
  render();
  onScroll(); drawChain();
  const goIn = () => { const h = $('#heroTitle'); if (h) h.classList.add('in'); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(goIn, 60)); else setTimeout(goIn, 200);
  setTimeout(goIn, 1200);
  VX.render = render;
})();
