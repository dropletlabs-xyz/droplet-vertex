/* main.js — shell (menu, phone menu, footer), copy, enquiry form.
   Every page sets <body data-page="home|data|body|trust|work">. Figures live in their own files. */
(function () {
  const VX = window.VX, C = window.VX_CONTENT, S = C.site, H = S.hrefs, t = VX.t;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const html = document.documentElement, PAGE = document.body.dataset.page || 'home';
  if (VX.STATIC) html.classList.add('static');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* `why` is a part of the home page, the others are pages */
  const sub = (id, s) => (H[id] === (PAGE === 'home' ? H.home : H[PAGE]) ? '' : H[id]) + '#' + s.id;
  const url = (id) => (id === 'why' ? sub('why', C.copy.pages.why.subs[0]) : H[id]);

  /* ---------- shell ---------- */
  $('#nav').innerHTML = `
    <a class="brand" href="${H.home}" aria-label="Vertex">${window.VX_LOGO}</a>
    <nav class="menu" id="menu"></nav>
    <div class="nav-r"><a class="btn small" href="${H.work}" data-t="nav.cta"></a>
    <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="sheet"><span id="burgerT"></span></button></div>`;
  const sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.id = 'sheet'; sheet.innerHTML = '<div id="sheetPages"></div>'; $('#nav').after(sheet);
  $('#foot').innerHTML = `<div class="wrap foot">
      <a class="foot-logo" href="${H.home}" aria-label="Vertex">${window.VX_LOGO}</a><nav class="foot-map" id="footMap"></nav>
      <p class="foot-b" data-t="foot.rights"></p></div>`;

  /* ---------- copy ---------- */
  const each = (sel, fn) => $$(sel).forEach(fn);
  function render() {
    const P = t('pages');
    document.title = PAGE === 'home' ? t('meta.title') : `${P[PAGE].name} · Vertex`;
    const md = $('meta[name="description"]'); if (md) md.content = PAGE === 'home' ? t('meta.desc') : P[PAGE].lede;
    each('[data-t]', (el) => { el.textContent = t(el.dataset.t); });
    each('[data-lines]', (el) => { el.innerHTML = t(el.dataset.lines).map((s) => `<span>${esc(s)}</span>`).join(' '); });
    each('[data-rows]', (el) => { el.innerHTML = t(el.dataset.rows).map((r) => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join(''); });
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
  }

  /* ---------- enquiry form: sent to the address in S.form, which forwards it by e-mail ---------- */
  const paper = $('#enquiry');
  const FORM = new URLSearchParams(location.search).has('test') && location.hostname === 'localhost' ? 'http://localhost:8832/vertex' : S.form; // `?test` uses the local test server
  if (paper) {
    const F = t('form'), P = t('pages.work'), picked = F.rows.map(() => new Set());
    const field = (id, label, type, auto, opt) => `<label class="fld${id === 'email' ? ' wide' : ''}"><b>${esc(label)}${opt ? ` <i>(${esc(F.optional)})</i>` : ''}</b><input id="${id}" name="${id}" type="${type}" maxlength="200" autocomplete="${auto}"${opt ? '' : ' required'}></label>`;
    paper.innerHTML = `${FORM ? '' : `<p class="off" role="status">${esc(F.off)}</p>`}<div class="fields"${FORM ? '' : ' inert'}>
      <fieldset class="kind"><legend>${esc(F.kind.name)}</legend><div>${F.kind.opts.map((o, i) => `<button type="button" data-kind="${i}">${esc(o)}</button>`).join('')}</div></fieldset>
      <label class="ask"><b id="askT"></b><textarea id="ask" name="ask" rows="3" maxlength="3000" required></textarea></label>
      <div class="project">${F.rows.map((r, i) => `<fieldset><legend>${esc(r.name)}</legend><div>${r.opts.map((o, j) => `<button type="button" data-r="${i}" data-o="${j}" aria-pressed="false">${esc(o)}</button>`).join('')}</div></fieldset>`).join('')}
      <label class="ask more"><b>${esc(F.extra)} <i>(${esc(F.optional)})</i></b><textarea id="extra" name="extra" rows="2" maxlength="1500"></textarea></label></div>
      <div class="who-f">${field('email', F.email, 'email', 'email')}${field('name', F.name, 'text', 'name', 1)}${field('company', F.company, 'text', 'organization', 1)}</div>
      <label class="trap" aria-hidden="true">Reference <input id="ref" name="ref" tabindex="-1" autocomplete="off"></label>
      <p class="say" id="say" role="status"></p>
      <p class="cta"><button class="btn dark" id="send" type="submit">${esc(F.cta)}</button></p>
      <p class="safe">${esc(F.safe)}</p></div>`;
    const ask = $('#ask'), email = $('#email'), say = $('#say'), send = $('#send'), val = (id) => $('#' + id).value.trim();
    let kind = 0;
    const setKind = (k) => {
      kind = k; paper.classList.toggle('talk', k === 1); $$('.kind button', paper).forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
      $('#askT').textContent = k ? F.ask2 : F.ask; ask.placeholder = k ? F.hint2 : F.hint; tell(null, '');
      const h = k ? P.alt : P; $('#ph h1').textContent = h.title; $('#ph .lede').textContent = h.lede;
    };
    /* one message at a time: it stands above the button and marks the field it is about */
    const tell = (el, text) => { say.textContent = text; [ask, email].forEach((x) => { x.toggleAttribute('aria-invalid', x === el); x === el ? x.setAttribute('aria-describedby', 'say') : x.removeAttribute('aria-describedby'); }); if (el) el.focus(); };
    const good = (x) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(x);
    paper.addEventListener('click', (e) => {
      const b = e.target.closest('button[type=button]'); if (!b) return;
      if (b.dataset.kind) return setKind(+b.dataset.kind);
      if (!b.dataset.r) return; const set = picked[+b.dataset.r], o = +b.dataset.o; set.has(o) ? set.delete(o) : set.add(o); b.setAttribute('aria-pressed', String(set.has(o)));
    });
    paper.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) tell(null, ''); });
    paper.addEventListener('submit', async (e) => {
      e.preventDefault(); if (send.disabled || !FORM) return;
      if (!val('ask')) return tell(ask, kind ? F.needAsk2 : F.needAsk);
      if (!good(val('email'))) return tell(email, F.needEmail);
      const rows = kind ? [] : F.rows.map((r, i) => [r.name, r.opts.filter((_, j) => picked[i].has(j)).join(', ')]).filter((r) => r[1]);
      const body = { kind: kind ? 'partnership' : 'project', ask: val('ask'), rows, extra: kind ? '' : val('extra'), email: val('email'), name: val('name'), company: val('company'), ref: val('ref') };
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
      send.disabled = true; send.textContent = F.sending; tell(null, '');
      try {
        const r = await fetch(FORM, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal });
        if (!r.ok) throw r.status;
        paper.innerHTML = `<div class="sent" role="status"><h2 tabindex="-1">${esc(F.done)}</h2><p>${esc(F.doneText)} <b>${esc(body.email)}</b></p><p class="cta"><a class="btn dark" href="${H.work}">${esc(F.again)}</a></p></div>`;
        paper.scrollIntoView({ block: 'center' }); $('h2', paper).focus({ preventScroll: true });
      } catch (err) { send.disabled = false; send.textContent = F.cta; tell(null, err === 429 ? F.busy : F.failed); } finally { clearTimeout(timer); }
    });
    VX.enquiry = () => setKind(location.hash === '#partnership' ? 1 : 0);
  }

  /* ---------- phone menu ---------- */
  let open = false; const burger = $('#burger');
  function setOpen(o) { open = o; html.classList.toggle('sheet-open', o); burger.setAttribute('aria-expanded', String(o)); $('#burgerT').textContent = t(o ? 'nav.close' : 'nav.menu'); }
  burger.addEventListener('click', () => setOpen(!open));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(false); if (document.activeElement && document.activeElement.closest('.dd')) document.activeElement.blur(); } });
  addEventListener('resize', () => { if (open && innerWidth > 1020) setOpen(false); });
  render(); if (VX.enquiry) VX.enquiry();
  if (location.hash && document.getElementById(location.hash.slice(1))) requestAnimationFrame(() => document.getElementById(location.hash.slice(1)).scrollIntoView());
})();
