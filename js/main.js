/* main.js — shell (menu, phone menu, footer), copy in two languages, project brief form.
   Every page sets <body data-page="home|data|body|trust|work">. Figures live in their own files. */
(function () {
  const VX = window.VX, C = window.VX_CONTENT, S = C.site, H = S.hrefs, t = VX.t;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const html = document.documentElement, PAGE = document.body.dataset.page || 'home';
  if (VX.STATIC) html.classList.add('static');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- language ---------- */
  const qp = new URLSearchParams(location.search).get('lang');
  /* The site opens in English. A choice of Chinese lasts for this visit only (one browser tab). */
  const keep = (l) => { try { sessionStorage.setItem('vx-lang', l); localStorage.removeItem('vx-lang'); } catch (e) {} };
  let saved = null; try { saved = sessionStorage.getItem('vx-lang'); } catch (e) {}
  VX.lang = qp === 'zh' || qp === 'en' ? qp : saved === 'zh' ? 'zh' : 'en'; keep(VX.lang);

  /* `why` is a part of the home page, the others are pages */
  const sub = (id, s) => (H[id] === (PAGE === 'home' ? H.home : H[PAGE]) ? '' : H[id]) + '#' + s.id;
  const url = (id) => (id === 'why' ? sub('why', C.en.pages.why.subs[0]) : H[id]);

  /* ---------- shell ---------- */
  $('#nav').innerHTML = `
    <a class="brand" href="${H.home}" aria-label="Vertex">${window.VX_LOGO}</a>
    <nav class="menu" id="menu"></nav>
    <div class="nav-r"><a class="btn small" href="${H.work}" data-t="nav.cta"></a>
    <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="sheet"><span id="burgerT"></span></button></div>`;
  const sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.id = 'sheet'; sheet.innerHTML = '<div id="sheetPages"></div>'; $('#nav').after(sheet);
  $('#foot').innerHTML = `<div class="wrap foot">
      <a class="foot-logo" href="${H.home}" aria-label="Vertex">${window.VX_LOGO}</a><nav class="foot-map" id="footMap"></nav>
      <div class="foot-b"><p><a href="${S.parent}" target="_blank" rel="noopener" data-t="foot.company"></a><span data-t="foot.rights"></span></p><p><a class="js-mail" href="#"></a><button class="lang js-lang" type="button" data-t="nav.lang"></button></p></div></div>`;

  /* ---------- copy ---------- */
  const each = (sel, fn) => $$(sel).forEach(fn);
  function render() {
    const L = VX.lang, P = t('pages'); html.lang = L === 'zh' ? 'zh-CN' : 'en';
    document.title = PAGE === 'home' ? t('meta.title') : `${P[PAGE].name} · Vertex`;
    const md = $('meta[name="description"]'); if (md) md.content = PAGE === 'home' ? t('meta.desc') : P[PAGE].lede;
    each('[data-t]', (el) => { el.textContent = t(el.dataset.t); });
    each('[data-lines]', (el) => { el.innerHTML = t(el.dataset.lines).map((s) => `<span>${esc(s)}</span>`).join(L === 'zh' ? '' : ' '); });
    each('[data-rows]', (el) => { el.innerHTML = t(el.dataset.rows).map((r) => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join(''); });
    each('.js-lang', (b) => { b.lang = L === 'zh' ? 'en' : 'zh-CN'; });
    $('#burgerT').textContent = t(open ? 'nav.close' : 'nav.menu');
    const subs = (id) => P[id].subs.map((s) => `<a href="${sub(id, s)}">${esc(s.t)}</a>`).join('');
    $('#menu').innerHTML = S.menu.map((id) => `<div class="mi${id === PAGE ? ' on' : ''}"><a href="${url(id)}"${id === PAGE ? ' aria-current="page"' : ''}>${esc(P[id].name)}</a><div class="dd"><div>${subs(id)}</div></div></div>`).join('');
    const all = [...S.menu, 'work'];
    $('#sheetPages').innerHTML = all.map((id) => `<div class="sp"><a class="sp-a" href="${url(id)}">${esc(P[id].name)}</a><div>${subs(id)}</div></div>`).join('');
    $('#footMap').innerHTML = all.map((id) => `<div><a class="fm" href="${url(id)}">${esc(P[id].name)}</a>${subs(id)}</div>`).join('');
    const ph = $('#ph');
    if (ph) ph.innerHTML = `<h1>${esc(P[PAGE].title)}</h1><p class="lede">${esc(P[PAGE].lede)}</p>`;
    const nx = $('#next');
    if (nx) { const id = S.order[S.order.indexOf(PAGE) + 1] || 'work'; nx.innerHTML = `<a href="${H[id]}"><span>${esc(t('nav.next'))}</span><b>${esc(P[id].name)}</b></a>`; }
    const sv = $('#services'); if (sv) sv.innerHTML = S.order.map((id) => `<a href="${H[id]}"><img src="assets/svc-${id}.jpg" alt="" loading="lazy" width="960" height="640"><b>${esc(P[id].name)}</b><span>${esc(P[id].line)}</span></a>`).join('');
    each('.js-mail', (a) => { a.textContent = S.email; a.href = `mailto:${S.email}`; });
    each('.js-invest', (a) => { a.href = `mailto:${S.email}?subject=${encodeURIComponent('Vertex · ' + t('foot.invest'))}`; });
    form(); VX.onLang.forEach((fn) => fn(L));
  }
  each('.js-lang', (b) => b.addEventListener('click', () => { VX.lang = VX.lang === 'en' ? 'zh' : 'en'; keep(VX.lang); render(); scrollTo(0, 0); }));

  /* ---------- project brief: a sentence and a few choices become an e-mail draft or copied text ---------- */
  const picked = {}, sf = $('#sheetForm'), mb = $('#mailBtn'), cb = $('#copyBtn'), say = $('#formSay'); let asked = '', back = 0;
  const MAX = 1900; // Windows browsers silently drop mail links beyond about 2,000 characters
  function form() {
    if (!sf) return; const F = t('form');
    sf.innerHTML = `<label class="ask"><b>${esc(F.ask)}</b><textarea id="ask" rows="3" maxlength="1500" placeholder="${esc(F.hint)}">${esc(asked)}</textarea></label>`
      + F.rows.map((r, i) => `<fieldset><legend>${esc(r.name)}</legend><div>${r.opts.map((o, j) => `<button type="button" data-r="${i}" data-o="${j}" aria-pressed="${!!(picked[i] && picked[i].has(j))}">${esc(o)}</button>`).join('')}</div></fieldset>`).join('');
    say.textContent = ''; mail();
  }
  function brief() {
    const F = t('form'), zh = VX.lang === 'zh', c = zh ? '：' : ': ';
    const rows = F.rows.map((r, i) => (picked[i] && picked[i].size ? r.name + c + [...picked[i]].sort((x, y) => x - y).map((j) => r.opts[j]).join(zh ? '、' : ', ') : '')).filter(Boolean).join('\n');
    return [`${F.ask}\n${asked.trim()}`, rows, F.extra + '\n'].filter(Boolean).join('\n\n');
  }
  const link = (body) => `mailto:${S.email}?subject=${encodeURIComponent('Vertex · ' + t('form.subject'))}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
  function mail() { const l = link(brief()); mb.dataset.long = l.length > MAX ? '1' : ''; mb.href = l.length > MAX ? link(t('form.paste') + '\n') : l; }
  async function copy() {
    const text = brief();
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    const x = document.createElement('textarea'); x.value = text; x.style.cssText = 'position:fixed;opacity:0'; document.body.append(x); x.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} x.remove(); return ok;
  }
  if (sf) {
    sf.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const r = +b.dataset.r, o = +b.dataset.o, s = (picked[r] = picked[r] || new Set()); s.has(o) ? s.delete(o) : s.add(o); b.setAttribute('aria-pressed', String(s.has(o))); mail(); });
    sf.addEventListener('input', (e) => { if (e.target.id === 'ask') { asked = e.target.value; mail(); } });
    mb.addEventListener('click', () => { if (mb.dataset.long) copy().then((ok) => { say.textContent = t(ok ? 'form.long' : 'form.failed'); }); else say.textContent = ''; });
    cb.addEventListener('click', async () => {
      const ok = await copy(); say.textContent = ok ? '' : t('form.failed'); if (!ok) return;
      cb.textContent = t('form.copied'); clearTimeout(back); back = setTimeout(() => { cb.textContent = t('form.copy'); }, 2200);
    });
  }

  /* ---------- phone menu ---------- */
  let open = false; const burger = $('#burger');
  function setOpen(o) { open = o; html.classList.toggle('sheet-open', o); burger.setAttribute('aria-expanded', String(o)); $('#burgerT').textContent = t(o ? 'nav.close' : 'nav.menu'); }
  burger.addEventListener('click', () => setOpen(!open));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(false); if (document.activeElement && document.activeElement.closest('.dd')) document.activeElement.blur(); } });
  addEventListener('resize', () => { if (open && innerWidth > 1020) setOpen(false); });
  render();
  if (location.hash && document.getElementById(location.hash.slice(1))) requestAnimationFrame(() => document.getElementById(location.hash.slice(1)).scrollIntoView());
})();
