/* main.js — shell (menu, phone menu, footer), copy in two languages, project brief form.
   Every page sets <body data-page="home|data|body|trust|work">. Figures live in their own files. */
(function () {
  const VX = window.VX, C = window.VX_CONTENT, S = C.site, H = S.hrefs, t = VX.t;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const html = document.documentElement, PAGE = document.body.dataset.page || 'home';
  if (VX.STATIC) html.classList.add('static');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plain = (s) => String(s).replace(/<br>/g, VX.lang === 'zh' ? '' : ' ');

  /* ---------- language ---------- */
  const qp = new URLSearchParams(location.search).get('lang');
  let saved = null; try { saved = localStorage.getItem('vx-lang'); } catch (e) {}
  VX.lang = qp === 'zh' || qp === 'en' ? qp : saved === 'zh' ? 'zh' : 'en';
  let zhFont = false;
  function loadZh() {
    if (zhFont) return; zhFont = true;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap'; document.head.appendChild(l);
  }

  /* `why` is a part of the home page, the others are pages */
  const sub = (id, s) => (H[id] === (PAGE === 'home' ? H.home : H[PAGE]) ? '' : H[id]) + '#' + s.id;
  const url = (id) => (id === 'why' ? sub('why', C.en.pages.why.subs[0]) : H[id]);

  /* ---------- shell ---------- */
  $('#nav').innerHTML = `
    <a class="brand" href="${H.home}" aria-label="Vertex">${window.VX_LOGO}</a>
    <nav class="menu" id="menu"></nav>
    <div class="nav-r"><button class="lang js-lang" type="button" data-t="nav.lang"></button><a class="btn small" href="${H.work}" data-t="nav.cta"></a>
    <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="sheet"><span id="burgerT"></span></button></div>`;
  const sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.id = 'sheet'; sheet.innerHTML = '<div id="sheetPages"></div><button class="lang js-lang" type="button" data-t="nav.lang"></button>'; $('#nav').after(sheet);
  $('#foot').innerHTML = `<div class="wrap foot">
      <a class="foot-logo" href="${H.home}" aria-label="Vertex">${window.VX_LOGO}</a><nav class="foot-map" id="footMap"></nav>
      <div class="foot-b"><p><a href="${S.parent}" target="_blank" rel="noopener" data-t="foot.company"></a><span data-t="foot.rights"></span></p><p><a class="js-mail" href="#"></a><button class="lang js-lang" type="button" data-t="nav.lang"></button></p></div></div>`;

  /* ---------- copy ---------- */
  const each = (sel, fn) => $$(sel).forEach(fn);
  function render() {
    const L = VX.lang, P = t('pages'); html.lang = L === 'zh' ? 'zh-CN' : 'en'; if (L === 'zh') loadZh();
    document.title = PAGE === 'home' ? t('meta.title') : `${plain(P[PAGE].name)} · Vertex`;
    const md = $('meta[name="description"]'); if (md) md.content = PAGE === 'home' ? t('meta.desc') : P[PAGE].lede;
    each('[data-t]', (el) => { el.textContent = plain(t(el.dataset.t)); });
    each('[data-th]', (el) => { el.innerHTML = t(el.dataset.th); });
    each('[data-lines]', (el) => { el.innerHTML = t(el.dataset.lines).map((s) => `<span>${esc(s)}</span>`).join(L === 'zh' ? '' : ' '); });
    each('[data-each]', (el) => { const v = t(el.dataset.each); $$('[data-i]', el).forEach((c) => { c.textContent = v[+c.dataset.i]; }); });
    each('[data-rows]', (el) => { el.innerHTML = t(el.dataset.rows).map((r) => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join(''); });
    each('[data-steps]', (el) => { el.innerHTML = t(el.dataset.steps).map((r) => `<li><h3>${esc(r[0])}</h3><p>${esc(r[1])}</p></li>`).join(''); });
    each('[data-ctl]', (el) => { el.innerHTML = t(el.dataset.ctl).map((g) => `<div class="cg" role="group" aria-label="${esc(g.name)}"><span>${esc(g.name)}</span>${g.opts.map((o) => `<button type="button" data-g="${g.k}" data-k="${o[0]}">${esc(o[1])}</button>`).join('')}</div>`).join(''); });
    $('#burgerT').textContent = t(open ? 'nav.close' : 'nav.menu');
    const subs = (id) => P[id].subs.map((s) => `<a href="${sub(id, s)}">${esc(s.t)}</a>`).join('');
    $('#menu').innerHTML = S.menu.map((id) => `<div class="mi${id === PAGE ? ' on' : ''}"><a href="${url(id)}"${id === PAGE ? ' aria-current="page"' : ''}>${esc(P[id].name)}</a><div class="dd"><div>${subs(id)}</div></div></div>`).join('');
    const all = [...S.menu, 'work'];
    $('#sheetPages').innerHTML = all.map((id) => `<div class="sp"><a class="sp-a" href="${url(id)}">${esc(P[id].name)}</a><div>${subs(id)}</div></div>`).join('');
    $('#footMap').innerHTML = all.map((id) => `<div><a class="fm" href="${url(id)}">${esc(P[id].name)}</a>${subs(id)}</div>`).join('');
    const ph = $('#ph');
    if (ph) ph.innerHTML = `<h1>${P[PAGE].title}</h1><div><p class="lede">${esc(P[PAGE].lede)}</p>${P[PAGE].subs.length ? `<nav class="subnav">${subs(PAGE)}</nav>` : ''}</div>`;
    const nx = $('#next');
    if (nx) { const id = S.order[S.order.indexOf(PAGE) + 1] || 'work'; nx.innerHTML = `<a href="${H[id]}"><span>${esc(t('nav.next'))}</span><b>${esc(P[id].name)}</b><em>${esc(P[id].line)}</em></a>`; }
    const sv = $('#services'); if (sv) sv.innerHTML = S.order.map((id) => `<a href="${H[id]}"><b>${esc(P[id].name)}</b><span>${esc(P[id].line)}</span><img src="assets/svc-${id}.jpg" alt="" loading="lazy" width="600" height="338"></a>`).join('');
    each('.js-mail', (a) => { a.textContent = S.email; a.href = `mailto:${S.email}`; });
    each('.js-invest', (a) => { a.href = `mailto:${S.email}?subject=${encodeURIComponent('Vertex · ' + t('foot.invest'))}`; });
    form(); VX.onLang.forEach((fn) => fn(L));
  }
  each('.js-lang', (b) => b.addEventListener('click', () => { VX.lang = VX.lang === 'en' ? 'zh' : 'en'; try { localStorage.setItem('vx-lang', VX.lang); } catch (e) {} render(); }));

  /* ---------- project brief: choices become an e-mail draft ---------- */
  const picked = {};
  function form() {
    const f = $('#sheetForm'); if (!f) return; const F = t('form');
    f.innerHTML = F.rows.map((r, i) => `<fieldset><legend>${esc(r.name)}</legend><div>${r.opts.map((o, j) => `<button type="button" data-r="${i}" data-o="${j}" aria-pressed="${!!(picked[i] && picked[i].has(j))}">${esc(o)}</button>`).join('')}</div></fieldset>`).join(''); mail();
  }
  function mail() {
    const F = t('form'), zh = VX.lang === 'zh', body = F.rows.map((r, i) => `${r.name}${zh ? '：' : ': '}${picked[i] && picked[i].size ? [...picked[i]].sort((a, b) => a - b).map((j) => r.opts[j]).join(zh ? '、' : ', ') : F.none}`).join('\n') + `\n\n${F.extra}\n`;
    $('#mailBtn').href = `mailto:${S.email}?subject=${encodeURIComponent('Vertex · ' + F.subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
  }
  const sf = $('#sheetForm');
  if (sf) sf.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const r = +b.dataset.r, o = +b.dataset.o, s = (picked[r] = picked[r] || new Set()); s.has(o) ? s.delete(o) : s.add(o); b.setAttribute('aria-pressed', String(s.has(o))); mail(); });

  /* ---------- phone menu, menu background ---------- */
  let open = false; const burger = $('#burger');
  function setOpen(o) { open = o; html.classList.toggle('sheet-open', o); burger.setAttribute('aria-expanded', String(o)); $('#burgerT').textContent = t(o ? 'nav.close' : 'nav.menu'); }
  burger.addEventListener('click', () => setOpen(!open));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(false); if (document.activeElement && document.activeElement.closest('.dd')) document.activeElement.blur(); } });
  addEventListener('resize', () => { if (open && innerWidth > 1020) setOpen(false); });
  const film = $('#acts'), nav = $('#nav');
  const onScroll = () => nav.classList.toggle('solid', scrollY > (film ? film.offsetHeight - 90 : 20));
  addEventListener('scroll', onScroll, { passive: true });
  /* rows of services take light from both sides at the pointer */
  const sv = $('#services'); if (sv) sv.addEventListener('pointermove', (e) => { const a = e.target.closest('a'); if (a) a.style.setProperty('--x', ((e.clientX - a.getBoundingClientRect().left) / a.clientWidth * 100).toFixed(1) + '%'); });

  render(); onScroll();
  if (location.hash && document.getElementById(location.hash.slice(1))) requestAnimationFrame(() => document.getElementById(location.hash.slice(1)).scrollIntoView());
})();
