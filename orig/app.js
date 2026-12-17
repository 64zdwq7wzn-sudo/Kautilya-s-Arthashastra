(function (root) {
  const STAGES = ['collected', 'stored', 'recorded', 'reviewed'];
  const SAMPLE = 100; // a sample amount: the text gives no totals

  // How each effect makes the books differ from what really happened, from the fraud's stage onwards.
  const EFFECTS = {
    short: { book: 80 },
    inflate: { book: 120 },
    fictitious: { truth: 0, book: 100 },
    delay: { note: 'entered 30 days late' },
    substitute: { note: 'lower-value goods substituted' },
  };

  function simulate(fraud, controls, on) {
    const at = STAGES.indexOf(fraud.stage);
    const fx = EFFECTS[fraud.effect] || {};
    const ledger = STAGES.map((stage, i) => {
      const row = { stage, truth: SAMPLE, book: SAMPLE, note: '' };
      if (at >= 0 && i >= at) {
        if ('truth' in fx) row.truth = fx.truth;
        if ('book' in fx) row.book = fx.book;
        if (fx.note) row.note = fx.note;
      }
      return row;
    });
    let caught = null;
    const ordered = controls
      .filter(c => on.has(c.id) && (c.catches || []).includes(fraud.n) && STAGES.indexOf(c.stage) >= at)
      .sort((a, b) => STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (ordered.length) caught = { control: ordered[0].id, stage: ordered[0].stage };
    return { ledger, caught };
  }

  function coverage(frauds, controls) {
    const out = {};
    for (const f of frauds) {
      const at = STAGES.indexOf(f.stage);
      out[f.n] = controls.filter(c => (c.catches || []).includes(f.n) && STAGES.indexOf(c.stage) >= at).map(c => c.id).sort();
    }
    return out;
  }

  function slipped(frauds, controls, on) {
    return frauds.filter(f => simulate(f, controls, on).caught === null).map(f => f.n);
  }

  const api = { STAGES, SAMPLE, simulate, coverage, slipped };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KTE = api;
})(typeof window !== 'undefined' ? window : this);

// Shared UI helpers. Each interactive part owns its state and one render(); parts talk only through location.hash.
(function () {
  const KT = window.KT;
  const byId = (list, key = 'id') => Object.assign(Object.create(null), Object.fromEntries(list.map(x => [x[key], x])));
  const IDX = {
    verse: () => byId(KT.verses), term: () => byId(KT.terms), role: () => byId(KT.roles),
    record: () => byId(KT.records), control: () => byId(KT.controls),
  };

  // h('div', {class: 'x', onclick: fn}, child, 'text', [more])
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    const add = c => { if (c === null || c === undefined || c === false) return; if (Array.isArray(c)) c.forEach(add); else el.append(c instanceof Node ? c : document.createTextNode(String(c))); };
    kids.forEach(add);
    return el;
  }

  // part(): own state, one render, shallow-merged updates.
  // A control that keeps focus across re-renders carries data-k; after render the same key gets focus back.
  function part(root, state, render) {
    const set = patch => {
      Object.assign(state, patch);
      const a = document.activeElement, k = a && a.dataset ? a.dataset.k : null;
      const inside = k && root.contains(a);
      render(root, state, set);
      if (inside) { const el = root.querySelector('[data-k="' + CSS.escape(k) + '"]'); if (el && el !== document.activeElement) el.focus({ preventScroll: true }); }
    };
    render(root, state, set);
    return { get: () => state, set };
  }

  const go = (view, arg) => { location.hash = '#' + view + (arg !== undefined && arg !== null && arg !== '' ? '/' + arg : ''); };
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROMAN = { 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII' };
  // Chapter titles as Kangle's edition prints them (Part I, pp. 40-45).
  const CH_TITLE = { 5: 'संनिधातृनिचयकर्म', 6: 'समाहर्तृसमुदयप्रस्थापनम्', 7: 'अक्षपटले गाणनिक्याधिकारः', 8: 'समुदयस्य युक्तापहृतस्य प्रत्यानयनम्' };
  // Bilingual head: Devanagari line over the English, with its source code.
  const vhead = (tag, deva, code, en) => h(tag, { class: 'bh' }, h('span', { class: 'deva', lang: 'sa' }, deva, code ? h('span', { class: 'code num' }, code) : null), h('span', { class: 'en' }, en));
  const STAGE = {
    collected: { en: 'Collected', sa: 'समाहर्ता', desk: 'Administrator', ch: 6 },
    stored: { en: 'Stored', sa: 'संनिधाता', desk: 'Director of Stores', ch: 5 },
    recorded: { en: 'Recorded', sa: 'अक्षपटल', desk: 'Records office', ch: 7 },
    reviewed: { en: 'Reviewed', sa: 'कोशपूर्वाः', desk: 'Inquiry', ch: 8 },
  };
  function phEv(name, props) { try { if (window.__ph && window.posthog) window.posthog.capture(name, props || {}); } catch (e) { /* analytics must never break the page */ } }

  // Scroll reveal: content is visible by default; .rv only animates in when motion is allowed.
  let io = null;
  function reveal(...els) {
    if (reduced() || !('IntersectionObserver' in window)) return;
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.flat().forEach(el => { if (el) { el.classList.add('rv'); io.observe(el); } });
  }
  // Tooltip for SVG parts and compact controls.
  let tipEl = null;
  function tip(el, text) {
    const show = () => {
      tipEl = tipEl || document.body.appendChild(h('div', { class: 'tip', role: 'tooltip' }));
      tipEl.textContent = text;
      const r = el.getBoundingClientRect();
      tipEl.classList.add('on');
      const w = tipEl.offsetWidth;
      tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      tipEl.style.top = Math.max(8, r.top - tipEl.offsetHeight - 10) + 'px';
    };
    const hide = () => tipEl && tipEl.classList.remove('on');
    el.addEventListener('mouseenter', show); el.addEventListener('focus', show);
    el.addEventListener('mouseleave', hide); el.addEventListener('blur', hide);
  }
  const COIN = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="cg2" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFF1C4"/><stop offset=".45" stop-color="#E8B44A"/><stop offset="1" stop-color="#9A6A12"/></radialGradient></defs><path d="M33 3l13 4 10 9 5 13-2 14-7 11-12 6-14-1-11-7-7-12-1-13 5-12 10-9z" fill="url(#cg2)" stroke="#7A5208" stroke-width="1.2"/><g fill="none" stroke="#6B4606" stroke-width="2" stroke-linecap="round"><circle cx="24" cy="24" r="4"/><path d="M24 15v3M24 30v3M15 24h3M30 24h3M18 18l2 2M28 28l2 2M30 18l-2 2M18 30l2-2"/><path d="M40 36l0-6M40 36l5 3M40 36l-5 3M40 36l5-3M40 36l-5-3M40 36l0 6"/><circle cx="40" cy="30" r="1.6"/><circle cx="45" cy="39" r="1.6"/><circle cx="35" cy="39" r="1.6"/><circle cx="40" cy="42" r="1.6"/><circle cx="45" cy="33" r="1.6"/><circle cx="35" cy="33" r="1.6"/><path d="M20 44c3-3 6-3 9 0M42 18c2 1 4 3 4 6"/></g></svg>';
  const coin = cls => h('span', { class: cls || 'coin', 'aria-hidden': 'true', html: COIN });
  // Press feedback on every .btn.
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.btn');
    if (!b || reduced()) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
    const s = h('span', { class: 'ripple', style: `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px` });
    b.append(s); setTimeout(() => s.remove(), 650);
  });
  // Reading progress in the top bar.
  const prog = () => { const bar = document.querySelector('.progress'); if (!bar) return; const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`; };
  addEventListener('scroll', prog, { passive: true }); addEventListener('resize', prog);

  window.KTV = window.KTV || {};
  window.KTU = Object.assign(window.KTU || {}, { h, part, go, reduced, byId, IDX, ROMAN, CH_TITLE, vhead, STAGE, phEv, reveal, tip, coin, prog });
})();

// Verse card (the citation slip) and the "Our reading" label.
(function () {
  const { h } = KTU;
  // The e-text marks compound members with "."; show them as middle dots, as the e-text splits them.
  const showSa = sa => sa.replace(/(\S)\.(?=\S)/g, '$1·');

  function verseCard(id, open) {
    const v = KTU.IDX.verse()[id];
    if (!v) return h('p', { class: 'empty' }, `${id}: not in this pilot's verse file.`);
    const lead = v.kangle || v.sham;
    const rows = [h('dt', {}, 'Sanskrit'), h('dd', { class: 'sa', lang: 'sa-Latn' }, showSa(v.sa))];
    if (v.kangle) rows.push(h('dt', {}, 'Kangle (1963)'), h('dd', {}, v.kangle));
    if (v.sham) rows.push(h('dt', {}, 'Shamasastry (1915)'), h('dd', {}, v.sham));
    return h('details', { class: 'verse', open: !!open, 'data-verse': id },
      h('summary', {}, h('span', { class: 'vid num' }, v.id), h('span', {}, h('span', { class: 'q' }, lead), h('span', { class: 'cue' }, v.kangle ? 'Sanskrit · Kangle · Shamasastry' : 'Sanskrit · Shamasastry')), h('span', { class: 'chev', 'aria-hidden': 'true', html: '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' })),
      h('div', { class: 'body' },
        h('dl', {}, rows),
        v.diff ? h('p', { class: 'note diff' }, h('b', {}, 'The translations differ. '), v.diff) : null,
        v.var ? h('p', { class: 'note var' }, h('b', {}, 'Edition note. '), v.var) : null));
  }

  function readingLabel(verses) {
    return h('span', { class: 'reading' }, 'Our reading', h('span', {}, '· based on ' + verses.join(', ')));
  }

  const verseList = (ids, open) => ids.map(id => verseCard(id, open));
  Object.assign(KTU, { verseCard, readingLabel, verseList, showSa });
})();

// Term links: known IAST terms in prose become buttons that open a short definition.
(function () {
  const { h } = KTU;
  let pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; document.removeEventListener('keydown', esc); } }
  function esc(e) { if (e.key === 'Escape') { const b = pop && pop._from; closePop(); if (b) b.focus(); } }

  function openTerm(btn, t) {
    closePop();
    pop = h('div', { class: 'pop', role: 'dialog', tabindex: '-1', 'aria-label': t.iast },
      h('h4', {}, h('span', { class: 'gdeva', lang: 'sa' }, t.deva + ' '), h('i', {}, t.iast)),
      h('p', {}, t.def),
      t.modern ? h('p', { class: 'modern' }, h('b', {}, 'Modern comparison: '), t.modern) : null,
      h('a', { href: '#glossary/' + t.id }, 'Open in the glossary'));
    pop._from = btn;
    document.body.append(pop);
    const r = btn.getBoundingClientRect();
    const left = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - pop.offsetWidth - 8);
    pop.style.left = Math.max(8, left) + 'px';
    pop.style.top = (window.scrollY + r.bottom + 6) + 'px';
    document.addEventListener('keydown', esc);
    pop.focus({ preventScroll: true });
    KTU.phEv('term_opened', { term: t.id });
  }
  document.addEventListener('click', e => { if (pop && !pop.contains(e.target) && !e.target.closest('.term')) closePop(); });
  window.addEventListener('hashchange', closePop);

  // Wrap the first mention of each term in el's text.
  function linkTerms(el) {
    const terms = KT.terms.slice().sort((a, b) => b.iast.length - a.iast.length);
    const seen = new Set();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('button,a,.term,.sa,summary .vid') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      for (const t of terms) {
        if (seen.has(t.id)) continue;
        const i = node.data.indexOf(t.iast);
        if (i < 0) continue;
        const after = node.splitText(i); after.splitText(t.iast.length);
        const b = h('button', { class: 'term', type: 'button', onclick: () => openTerm(b, t) }, t.iast);
        after.replaceWith(b); seen.add(t.id); break;
      }
    }
    return el;
  }
  Object.assign(KTU, { linkTerms, openTerm, closePop });
})();

// Money trail: a hero map where the coin loops through the four desks, then the scroll story where
// one payment moves as an office file and is stamped at each desk.
(function () {
  const { h, part, STAGE, ROMAN } = KTU;
  const STAMPS = { collected: 'Assessed', stored: 'Received', recorded: 'Entered', reviewed: 'Audited' };
  const SVG = 'http://www.w3.org/2000/svg';
  const s = (tag, attrs, ...kids) => { const el = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v); kids.forEach(k => el.append(k)); return el; };
  const txt = (attrs, t) => { const e = s('text', attrs); e.textContent = t; return e; };

  // The four desks on a loop; the coin travels the loop (SVG animateMotion), unless motion is reduced.
  function heroMap(stops, roles, jump) {
    const P = [[90, 95], [410, 120], [395, 400], [110, 385]];
    const d = 'M90 95 C 220 30, 300 40, 410 120 S 470 320, 395 400 S 200 470, 110 385 S 30 170, 90 95 Z';
    const svg = s('svg', { viewBox: '0 0 500 500', role: 'group', 'aria-label': 'The four desks a payment passes' });
    svg.innerHTML = '<defs><linearGradient id="gpath" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#F6D58A"/><stop offset=".6" stop-color="#E8B44A"/><stop offset="1" stop-color="#46C99B"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#E8B44A" stop-opacity=".35"/><stop offset="1" stop-color="#E8B44A" stop-opacity="0"/></radialGradient></defs>';
    svg.append(s('circle', { cx: 250, cy: 250, r: 150, fill: 'url(#glow)' }));
    const dv = s('text', { x: 250, y: 262, 'text-anchor': 'middle', style: 'font:400 54px "Tiro Devanagari Sanskrit";fill:rgba(246,213,138,.55)' }); dv.textContent = 'कोशः'; svg.append(dv);
    svg.append(s('path', { id: 'loop', class: 'coinpath', d }));
    stops.forEach((st, i) => {
      const [x, y] = P[i];
      const g = s('g', { class: 'node', tabindex: '0', role: 'button' });
      g.append(s('circle', { class: 'halo', cx: x, cy: y, r: 34, 'stroke-width': 1.5 }),
        s('circle', { cx: x, cy: y, r: 20, fill: '#141c40', stroke: '#E8B44A', 'stroke-width': 2 }),
        txt({ x, y: y + 6, 'text-anchor': 'middle', style: 'font:700 16px Mukta;fill:#F6D58A' }, i + 1));
      const below = y > 250;
      const ty = below ? y + 58 : y - 70;
      g.append(txt({ class: 'dv', x, y: ty, 'text-anchor': 'middle' }, STAGE[st.stage].sa),
        txt({ x, y: ty + 19, 'text-anchor': 'middle' }, STAGE[st.stage].en),
        txt({ class: 'sub', x, y: ty + 36, 'text-anchor': 'middle' }, roles[st.role].name.replace('Superintendent of ', '')));
      g.addEventListener('click', () => jump(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(i); } });
      svg.append(g);
    });
    const c = s('g', { class: 'mapcoin' });
    const inner = s('g', { transform: 'translate(-22 -22) scale(.69)' });
    inner.innerHTML = KTU.coin().innerHTML.replace(/<\/?svg[^>]*>/g, '');
    c.append(inner);
    if (!KTU.reduced()) c.append(s('animateMotion', { dur: '14s', repeatCount: 'indefinite', rotate: '0' }, s('mpath', { href: '#loop' })));
    else c.setAttribute('transform', `translate(${P[0][0]} ${P[0][1]})`);
    svg.append(c);
    return h('div', { class: 'map' }, svg);
  }

  KTV.trail = function (root) {
    const stops = KT.trail;
    const roles = KTU.IDX.role(), recs = KTU.IDX.record(), terms = KTU.IDX.term();
    let panelEls = [];
    const jump = i => { panelEls[i].scrollIntoView({ behavior: KTU.reduced() ? 'auto' : 'smooth', block: 'start' }); ui.set({ stage: i }); };

    const hero = h('section', { class: 'hero', 'aria-label': 'Introduction' },
      h('span', { class: 'wm', 'aria-hidden': 'true' }),
      h('div', {},
        KTU.vhead('h2', 'कोशपूर्वाः सर्वारम्भाः', 'KA 2.8.1', 'Follow one payment'),
        h('p', { class: 'lede' }, 'In Book II a payment of revenue passes four desks: assessed, received into the stores, entered in the records office and audited. Follow it, then try the forty ways an officer can steal it.'),
        h('p', { class: 'cta' },
          h('button', { class: 'btn primary', type: 'button', onclick: () => jump(0) }, 'Start the trail'),
          h('a', { class: 'btn', href: '#fraud-lab' }, 'Try to steal it')),
        h('ul', { class: 'facts' },
          h('li', {}, h('b', { class: 'num' }, '4'), 'desks'),
          h('li', {}, h('b', { class: 'num' }, KT.frauds.length), 'ways to embezzle'),
          h('li', {}, h('b', { class: 'num' }, KT.controls.length), 'controls'),
          h('li', {}, h('b', { class: 'num' }, KT.verses.length), 'verses cited'))),
      heroMap(stops, roles, i => jump(i)));
    root.append(hero);

    const deskList = h('ol', {});
    const rail = h('span', { class: 'rail', 'aria-hidden': 'true' }, h('i', {}));
    const stampsBox = h('div', { class: 'stamps' });
    const route = h('aside', { class: 'route glass', 'aria-label': 'The four desks' },
      h('div', { style: 'position:relative' }, rail, deskList),
      h('div', { class: 'file', 'aria-live': 'polite' },
        h('p', { class: 'ft' }, KTU.coin(), 'File: one payment of revenue'),
        stampsBox));
    const panels = h('div', { class: 'panels' });
    root.append(h('div', { class: 'trail' }, route, panels));

    panelEls = stops.map((st, i) => {
      const r = roles[st.role], rec = st.record ? recs[st.record] : null;
      const t = r.term ? terms[r.term] : null;
      return h('article', { class: 'panel glass', id: 'stop-' + st.stage, 'data-i': i },
        KTU.vhead('h3', KTU.CH_TITLE[st.ch], 'KA 2.' + st.ch, `${i + 1}. ${STAGE[st.stage].en}`),
        h('p', { class: 'meta' },
          h('span', {}, 'Official ', h('b', {}, r.name), t ? [' (', h('button', { class: 'term', type: 'button', onclick: e => KTU.openTerm(e.currentTarget, t) }, t.iast), ')'] : null),
          rec ? h('span', {}, 'Register ', h('b', {}, rec.name)) : null,
          h('span', {}, 'Chapter ', h('b', {}, ROMAN[st.ch]))),
        h('p', {}, st.text),
        st.reading ? h('p', {}, KTU.readingLabel(st.verses)) : null,
        KTU.verseList(st.verses),
        i === stops.length - 1 ? h('p', { class: 'next' },
          h('a', { class: 'btn primary', href: '#fraud-lab' }, 'Now try to steal it'),
          h('a', { class: 'btn', href: '#processes' }, 'Step through the procedures')) : null);
    });
    panels.append(...panelEls);
    KTU.reveal(panelEls);

    const reached = new Set();
    const sent = new Set();
    const ui = part(route, { stage: 0 }, (el, st) => {
      const fresh = !reached.has(st.stage);
      reached.add(st.stage);
      if (!sent.has(st.stage)) { sent.add(st.stage); KTU.phEv('trail_stage', { stage: stops[st.stage].stage }); }
      rail.firstChild.style.transform = `scaleY(${st.stage / (stops.length - 1)})`;
      panelEls.forEach((p, i) => p.classList.toggle('cur', i === st.stage));
      deskList.replaceChildren(...stops.map((x, i) => h('li', {},
        h('button', {
          class: 'desk' + (reached.has(i) && i !== st.stage ? ' done' : ''), type: 'button', 'data-k': 'desk-' + i,
          'aria-current': i === st.stage ? 'step' : null,
          onclick: () => jump(i),
        }, h('span', { class: 'dot num', 'aria-hidden': 'true' }, i + 1),
          h('span', {}, h('span', { class: 'dn' }, STAGE[x.stage].en), h('span', { class: 'dr' }, roles[x.role].name))))));
      const showAll = KTU.reduced();
      stampsBox.replaceChildren(...stops.map((x, i) => {
        const on = i <= st.stage || showAll;
        return h('span', { class: 'stamp' + (on ? '' : ' off') + (on && fresh && i === st.stage && !showAll ? ' slam' : ''), 'aria-hidden': on ? null : 'true' },
          STAMPS[x.stage], h('small', {}, 'Ch. ' + ROMAN[x.ch]));
      }));
    });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(entries => {
        if (!root.isConnected) { obs.disconnect(); return; }
        for (const e of entries) if (e.isIntersecting) {
          const i = Number(e.target.dataset.i);
          if (i !== ui.get().stage) ui.set({ stage: i });
        }
      }, { rootMargin: '-40% 0px -55% 0px' });
      panelEls.forEach(p => obs.observe(p));
    }
    return { route() {} };
  };
})();

// Procedures: each chapter's process as swimlanes, stepped through one step at a time.
(function () {
  const { h, part, ROMAN } = KTU;
  const SVG = 'http://www.w3.org/2000/svg';
  const s = (tag, attrs, ...kids) => { const el = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v); kids.forEach(k => el.append(k)); return el; };
  const LABEL_W = 250, COL_W = 92, LANE_H = 56, BOX = 40;

  KTV.processes = function (root, arg) {
    const P = KT.processes, roles = KTU.IDX.role(), recs = KTU.IDX.record();
    let timer = null;

    function parse(a) {
      const [pid, step] = (a || '').split('/');
      const proc = P.find(p => p.id === pid);
      if (!proc) return { pid: P[0].id, step: 1 };
      const n = Number(step);
      return { pid: proc.id, step: Number.isInteger(n) && n >= 1 && n <= proc.steps.length ? n : 1 };
    }
    const setHash = st => history.replaceState(null, '', `#processes/${st.pid}/${st.step}`);

    root.append(
      KTU.vhead('h2', 'अध्यक्षप्रचारः', 'KA 2', 'Procedures'),
      h('p', { class: 'lede' }, "Each chapter's work as a procedure: who acts, in what order, and which register they write. Step through it, or play it."));
    const tabs = h('div', { class: 'ptabs', role: 'group', 'aria-label': 'Choose a chapter' });
    const pends = h('p', { class: 'pends' });
    const lanes = h('div', { class: 'lanes glass' });
    const player = h('div', { class: 'player' });
    const card = h('div', { class: 'stepcard glass', 'aria-live': 'polite' });
    let lastKey = '', prevTok = null;
    root.append(tabs, pends, lanes, player, card);

    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

    const ui = part(root, Object.assign(parse(arg), { playing: false }), (el, st, set) => {
      const proc = P.find(p => p.id === st.pid);
      const n = proc.steps.length;
      const go = patch => { const next = Object.assign({}, st, patch); setHash(next); set(patch); };

      tabs.replaceChildren(...P.map(p => h('button', {
        type: 'button', 'data-k': 'ptab-' + p.id, 'aria-pressed': String(p.id === st.pid),
        onclick: () => { stop(); go({ pid: p.id, step: 1, playing: false }); },
      }, `Ch. ${ROMAN[p.ch]} · ${p.name}`)));

      pends.replaceChildren(h('span', {}, h('b', {}, 'Starts: '), proc.start), h('span', {}, h('b', {}, 'Ends: '), proc.end));

      // Swimlanes: one row per role, in order of first appearance; one box per step.
      const laneRoles = [...new Set(proc.steps.map(x => x.role))];
      const W = LABEL_W + n * COL_W + 24, H = laneRoles.length * LANE_H;
      const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'group', 'aria-label': `${proc.name}: ${n} steps across ${laneRoles.length} officials` });
      laneRoles.forEach((r, i) => {
        svg.append(s('rect', { class: 'lane' + (i % 2 ? ' alt' : ''), x: 0, y: i * LANE_H, width: W, height: LANE_H }));
        const t = s('text', { class: 'lane-label', x: 12, y: i * LANE_H + LANE_H / 2 + 4 }); t.textContent = roles[r].name; svg.append(t);
      });
      const pos = x => ({ cx: LABEL_W + (x.n - 1) * COL_W + COL_W / 2, cy: laneRoles.indexOf(x.role) * LANE_H + LANE_H / 2 });
      proc.steps.slice(1).forEach((x, i) => {
        const a = pos(proc.steps[i]), b = pos(x);
        svg.append(s('path', { class: 'flow' + (x.n <= st.step ? ' past' : ''), d: `M${a.cx + BOX / 2} ${a.cy} H${(a.cx + b.cx) / 2} V${b.cy} H${b.cx - BOX / 2}` }));
      });
      proc.steps.forEach(x => {
        const { cx, cy } = pos(x);
        const g = s('g', { class: 'step' + (x.n === st.step ? ' on' : x.n < st.step ? ' past' : ''), tabindex: '0', role: 'button', 'data-k': 'step-' + x.n, 'aria-label': `Step ${x.n}: ${x.action}` });
        g.append(s('rect', { x: cx - BOX / 2, y: cy - BOX / 2, width: BOX, height: BOX, rx: 3 }));
        const t = s('text', { x: cx, y: cy + 5, 'text-anchor': 'middle' }); t.textContent = x.n; g.append(t);
        const pick = () => { stop(); go({ step: x.n, playing: false }); };
        g.addEventListener('click', pick);
        KTU.tip(g, `${x.n}. ${x.action} (${roles[x.role].name})`);
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
        svg.append(g);
      });
      // The token: a gold coin that sits on the current step and glides between steps.
      const cur = pos(proc.steps[st.step - 1]);
      const tok = s('circle', { class: 'token', r: 6, cx: 0, cy: 0, style: `transform:translate(${cur.cx}px,${cur.cy - BOX / 2 - 9}px)` });
      svg.append(tok);
      lanes.replaceChildren(svg);
      const to = `translate(${cur.cx}px,${cur.cy - BOX / 2 - 9}px)`;
      if (prevTok && prevTok !== to && !KTU.reduced() && tok.animate) tok.animate([{ transform: prevTok }, { transform: to }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
      prevTok = to;

      const play = () => {
        stop();
        if (st.step >= n) go({ step: 1 });
        set({ playing: true });
        KTU.phEv('process_played', { process: st.pid });
        timer = setInterval(() => {
          if (!root.isConnected) { stop(); return; }
          const cur = ui.get();
          const p2 = P.find(p => p.id === cur.pid);
          if (cur.step >= p2.steps.length) { stop(); set({ playing: false }); return; }
          const next = cur.step + 1;
          setHash({ pid: cur.pid, step: next });
          set({ step: next, playing: next < p2.steps.length });
          if (next >= p2.steps.length) stop();
        }, 2500);
      };
      player.replaceChildren(
        h('button', { class: 'btn', type: 'button', 'data-k': 'prev', 'aria-label': 'Previous step', disabled: st.step <= 1, onclick: () => { stop(); go({ step: st.step - 1, playing: false }); } }, '← Previous'),
        st.playing
          ? h('button', { class: 'btn primary', type: 'button', 'data-k': 'play', onclick: () => { stop(); set({ playing: false }); } }, 'Pause')
          : h('button', { class: 'btn primary', type: 'button', 'data-k': 'play', onclick: play }, 'Play'),
        h('button', { class: 'btn', type: 'button', 'data-k': 'next', 'aria-label': 'Next step', disabled: st.step >= n, onclick: () => { stop(); go({ step: st.step + 1, playing: false }); } }, 'Next →'),
        h('span', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `width:${(st.step / n) * 100}%` })),
        h('span', { class: 'pos num' }, `Step ${st.step} of ${n}`));

      const x = proc.steps[st.step - 1];
      const rec = x.record ? recs[x.record] : null;
      card.setAttribute('data-step', `${st.pid}/${st.step}`);
      const key = `${st.pid}/${st.step}`;
      if (key !== lastKey && lastKey && !KTU.reduced()) { card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap'); }
      lastKey = key;
      card.replaceChildren(...[
        h('p', { class: 'who' }, roles[x.role].name, rec ? ' · writes the ' + rec.name.toLowerCase() : '', ' · Chapter ', ROMAN[proc.ch]),
        h('h3', {}, x.action),
        x.reading ? h('p', {}, KTU.readingLabel(x.verses)) : null,
        KTU.verseList(x.verses)].flat().filter(Boolean));
    });

    return { route(a) { stop(); ui.set(Object.assign(parse(a), { playing: false })); } };
  };
})();

// Fraud Lab: pick one of the forty ways, switch controls on or off, and watch the payment cross the four
// desks: where the books split from the truth, which desk flags it, and how much of the forty slips through.
(function () {
  const { h, part, STAGE } = KTU;
  const EFFECT = {
    short: 'The books show less than really came in.',
    inflate: 'The books show more than really happened.',
    fictitious: 'The books record something that never happened.',
    delay: 'The amount is right but the date is not.',
    substitute: 'The amount is right but the item, source or person is not.',
  };

  KTV['fraud-lab'] = function (root, arg) {
    const F = KT.frauds, C = KT.controls, roles = KTU.IDX.role(), ctlById = KTU.IDX.control();
    const parse = a => { const n = Number(a || ''); return Number.isInteger(n) && n >= 1 && n <= F.length ? n : 1; };
    const cats = [...new Set(F.map(f => f.category))];
    let lastN = null;

    root.append(
      KTU.vhead('h2', 'युक्तापहृतस्य प्रत्यानयनम्', 'KA 2.8', 'Fraud Lab'),
      h('p', { class: 'lede' }, 'Chapter VIII lists forty ways an officer can embezzle. Pick one, run it through the four desks, then switch controls off and watch what slips through. Which control catches which method is our reading of the text.'));

    const select = n => { history.replaceState(null, '', '#fraud-lab/' + n); ui.set({ n }); };
    const picker = h('select', { id: 'method', 'aria-describedby': 'method-help' },
      cats.map(c => h('optgroup', { label: c }, F.filter(f => f.category === c).map(f => h('option', { value: String(f.n) }, `${f.n}. ${f.desc}`)))));
    picker.addEventListener('change', () => select(Number(picker.value)));
    const filters = h('div', { class: 'mfilter', role: 'group', 'aria-label': 'Filter methods by category' });
    const grid = h('div', { class: 'mgrid', role: 'group', 'aria-label': 'The forty methods' });
    const methodHead = h('div', { class: 'method-head' });
    const left = h('div', { class: 'desk-panel glass pick' },
      h('h3', {}, h('label', { for: 'method' }, 'Pick a method')),
      picker, h('p', { id: 'method-help', class: 'modern' }, 'Numbered in the order KA 2.8.21 lists them. A red underline marks a method that slips through with the controls now in force.'),
      filters, grid, methodHead);

    const boxes = C.map(c => h('input', { type: 'checkbox', role: 'switch', value: c.id, checked: true }));
    const ctlBox = h('fieldset', { class: 'ctl' }, h('legend', {}, 'Controls in force'));
    C.forEach((c, i) => ctlBox.append(h('label', {}, boxes[i], h('span', {}, h('span', { class: 'cid' }, c.id + ' '), c.name, h('span', { class: 'cst' }, ' · ' + STAGE[c.stage].en)))));
    ctlBox.append(h('div', { class: 'ctl-tools' },
      h('button', { class: 'btn', type: 'button', onclick: () => { ui.set({ on: new Set(C.map(c => c.id)) }); KTU.phEv('controls_changed', { on: C.length }); } }, 'Switch all on'),
      h('button', { class: 'btn', type: 'button', onclick: () => { ui.set({ on: new Set() }); KTU.phEv('controls_changed', { on: 0 }); } }, 'Switch all off')));
    boxes.forEach(b => b.addEventListener('change', () => {
      const on = new Set(ui.get().on); b.checked ? on.add(b.value) : on.delete(b.value);
      ui.set({ on }); KTU.phEv('controls_changed', { on: on.size });
    }));
    const ctlPanel = h('div', { class: 'desk-panel glass ctls' }, h('h3', {}, 'Set the controls'), ctlBox);

    const right = h('div', { class: 'result' });
    const status = h('p', { class: 'sr', role: 'status' });
    root.append(h('div', { class: 'lab' }, left, right, ctlPanel), status);

    let prevBars = null;
    const ui = part(root, { n: parse(arg), on: new Set(C.map(c => c.id)), cat: 'All' }, (el, st, set) => {
      const f = F[st.n - 1];
      const r = KTE.simulate(f, C, st.on);
      const slippedList = KTE.slipped(F, C, st.on);
      const slipSet = new Set(slippedList);
      const slam = KTU.reduced() ? '' : ' slam';
      picker.value = String(st.n);
      boxes.forEach(b => { b.checked = st.on.has(b.value); });

      filters.replaceChildren(...['All', ...cats].map(c => h('button', {
        class: 'chip', type: 'button', 'data-k': 'cat-' + c, 'aria-pressed': String(st.cat === c), onclick: () => set({ cat: c }),
      }, c)));
      grid.replaceChildren(...F.filter(x => st.cat === 'All' || x.category === st.cat).map(x => h('button', {
        class: 'mcard' + (slipSet.has(x.n) ? ' slip' : ''), type: 'button', 'data-k': 'm-' + x.n, 'aria-pressed': String(x.n === st.n),
        onclick: () => select(x.n),
      }, h('b', { class: 'num' }, x.n), h('span', {}, x.desc, slipSet.has(x.n) ? h('span', { class: 'sr' }, ' (slips through)') : null))));
      methodHead.replaceChildren(
        h('p', { class: 'mdesc' }, h('b', { class: 'num' }, f.n + '. '), f.desc),
        h('p', {}, h('span', { class: 'sa', lang: 'sa-Latn' }, f.iast)),
        h('p', { class: 'modern' }, h('b', {}, f.category), ' · targets the ', STAGE[f.stage].en.toLowerCase(), ' stage · ', EFFECT[f.effect]));

      // The four desks: truth and books as bars that grow from their last values; the catching desk gets the stamp.
      const pct = v => Math.max(4, v / 120 * 100);
      const desks = h('div', { class: 'desks' }, r.ledger.map((x, i) => {
        const hit = r.caught && r.caught.stage === x.stage;
        const div = x.book !== x.truth || !!x.note;
        return h('div', { class: 'dk' + (hit ? ' hit' : '') + (div ? ' div' : '') },
          hit ? h('span', { class: 'stamp jade flag' + slam }, 'Flagged') : null,
          h('span', { class: 'dkn' }, `${i + 1}. ${STAGE[x.stage].en}`),
          h('span', { class: 'dkr' }, STAGE[x.stage].desk),
          h('span', { class: 'bars', 'aria-hidden': 'true' },
            h('i', { class: 't', style: `height:${pct(prevBars ? prevBars[i][0] : x.truth)}%`, 'data-h': pct(x.truth) }),
            h('i', { class: 'b', style: `height:${pct(prevBars ? prevBars[i][1] : x.book)}%`, 'data-h': pct(x.book) })),
          h('span', { class: 'vals num' }, `${x.truth} / ${x.book}`), x.note ? h('span', { class: 'dkr' }, x.note) : null);
      }));
      prevBars = r.ledger.map(x => [x.truth, x.book]);
      requestAnimationFrame(() => requestAnimationFrame(() => desks.querySelectorAll('.bars i').forEach(b => { b.style.height = b.dataset.h + '%'; })));

      const rows = r.ledger.map((x, i) => h('tr', { class: (x.book !== x.truth || x.note ? 'diverge' : '') + (r.caught && r.caught.stage === x.stage ? ' flag' : '') },
        h('th', { scope: 'row' }, `${i + 1}. ${STAGE[x.stage].en}`, h('span', { class: 'modern' }, ' · ' + STAGE[x.stage].desk)),
        h('td', { class: 'n truth' }, x.truth), h('td', { class: 'n book' }, x.book), h('td', {}, x.note || '')));
      const table = h('table', { class: 'statement' },
        h('caption', {}, 'Statement of one payment. Figures are a sample amount of 100 paṇas; the text gives no totals.'),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Desk'), h('th', { scope: 'col' }, 'What happened'), h('th', { scope: 'col' }, 'What the books say'), h('th', { scope: 'col' }, 'Note'))),
        h('tbody', {}, rows));

      const ctl = r.caught ? ctlById[r.caught.control] : null;
      const verdict = ctl
        ? h('div', { class: 'verdict' }, h('span', { class: 'stamp jade' + slam }, 'Flagged', h('small', {}, STAGE[r.caught.stage].en)),
            h('p', {}, h('b', {}, `Caught at the ${STAGE[r.caught.stage].en.toLowerCase()} stage`), ` by ${ctl.id}: ${ctl.name}.`))
        : h('div', { class: 'verdict missed' }, h('span', { class: 'stamp red' + slam }, 'Missed'),
            h('p', {}, h('b', {}, 'Missed. '), 'No control in force catches this method; the file passes every desk.'));
      status.textContent = `Method ${f.n}. ` + (ctl ? `Caught at the ${STAGE[r.caught.stage].en.toLowerCase()} stage by ${ctl.id}.` : 'Missed: no control in force catches it.') + ` ${slippedList.length} of 40 slip through.`;

      const cov = h('div', { class: 'cov' },
        h('h3', {}, 'Coverage of all forty methods'),
        h('p', { class: 'slipped' }, 'With these controls, ', h('b', {}, `${slippedList.length} of 40`), ' methods slip through.'),
        h('div', { class: 'dots', role: 'group', 'aria-label': 'All forty methods: green is caught, red slips through' },
          F.map(x => {
            const b = h('button', { type: 'button', class: slipSet.has(x.n) ? 'slip' : '', 'data-k': 'd-' + x.n, 'aria-pressed': String(x.n === st.n), 'aria-label': `Method ${x.n}: ${x.desc}, ${slipSet.has(x.n) ? 'slips through' : 'caught'}`, onclick: () => select(x.n) }, x.n);
            KTU.tip(b, `${x.n}. ${x.desc}`);
            return b;
          })),
        h('p', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--jade)' }), 'caught'), h('span', {}, h('i', { style: 'background:var(--red)' }), 'slips through')));

      const why = ctl
        ? h('div', { class: 'why' },
            h('h3', {}, 'Why this control catches it'),
            KTU.linkTerms(h('p', {}, `${ctl.name}. ${ctl.type === 'prevent' ? 'A preventive control' : 'A detective control'} owned by the ${roles[ctl.owner].name}`, roles[ctl.owner].term ? ` (${KTU.IDX.term()[roles[ctl.owner].term].iast})` : '', `, under COSO "${ctl.coso}".`)),
            h('p', {}, KTU.readingLabel(ctl.verses)),
            ctl.modern ? h('p', { class: 'modern' }, h('b', {}, 'Modern comparison: '), ctl.modern) : null,
            KTU.verseList(ctl.verses))
        : h('div', { class: 'why' }, h('h3', {}, 'What would catch it'),
            h('p', {}, (() => { const c2 = KTE.coverage(F, C)[f.n]; return c2.length ? 'Switch on ' + c2.join(', ') + '.' : 'No control in these chapters is set against it.'; })()),
            h('p', { class: 'modern' }, h('b', {}, 'Modern comparison: '), 'a gap in the control matrix.'));

      right.replaceChildren(
        h('div', { class: 'run glass' },
          h('p', { class: 'legend' }, h('span', {}, h('i', { style: 'background:#8FA2FF' }), 'what happened'), h('span', {}, h('i', { style: 'background:var(--gold)' }), 'what the books say'), h('span', {}, h('i', { style: 'background:var(--red)' }), 'books split from the truth')),
          desks, verdict, table),
        h('div', { class: 'run glass', style: 'margin-top:1rem' }, cov),
        h('div', { class: 'run glass', style: 'margin-top:1rem' },
          h('h3', { style: 'margin-top:0' }, 'The method in the text'), KTU.readingLabel(f.verses), ' ', h('span', { class: 'modern' }, 'Category, stage and effect are our classification.'),
          KTU.verseCard('KA 2.8.21'), why));
      if (lastN !== f.n) { lastN = f.n; KTU.phEv('fraud_tried', { n: f.n, caught: !!ctl }); }
    });

    return { route(a) { ui.set({ n: parse(a) }); } };
  };
})();

// Glossary and verse index, plus the method page.
(function () {
  const { h, part } = KTU;
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  KTV.glossary = function (root, arg) {
    const T = KT.terms, byId = KTU.IDX.term();
    const parse = a => (a && byId[a] ? a : null);
    root.append(KTU.vhead('h2', 'निबन्धपुस्तकम्', 'KA 2.7.1', 'Glossary and verses'),
      h('p', { class: 'lede' }, 'The technical terms of Chapters V–VIII with our definitions, and every verse this pilot cites. Type with or without diacritics.'));
    const q = h('input', { type: 'search', id: 'gl-q', placeholder: 'Search terms, e.g. nivi', 'aria-label': 'Search terms' });
    const list = h('ul', { 'aria-label': 'Terms' });
    const detail = h('div', { class: 'gl-detail glass', 'aria-live': 'polite' });
    root.append(h('div', { class: 'gl' }, h('div', {}, q, list), detail));
    root.append(h('h3', {}, 'Verse index'),
      h('p', { class: 'modern' }, `${KT.verses.length} verses of Kangle's edition are cited in this pilot.`),
      h('ul', { class: 'vindex' }, KT.verses.map(v => h('li', {}, h('button', { type: 'button', onclick: () => ui.set({ termId: null, verseId: v.id }) }, v.id)))));

    const ui = part(root, { query: '', termId: parse(arg), verseId: null }, (el, st, set) => {
      const hits = T.filter(t => !st.query || fold(t.iast + ' ' + t.def + ' ' + t.id).includes(fold(st.query)));
      list.replaceChildren(...(hits.length ? hits.map(t => h('li', {}, h('button', {
        type: 'button', 'data-k': 'term-' + t.id, 'aria-current': t.id === st.termId ? 'true' : null,
        onclick: () => { history.replaceState(null, '', '#glossary/' + t.id); set({ termId: t.id, verseId: null }); KTU.phEv('term_opened', { term: t.id }); },
      }, h('span', { class: 'gdeva', lang: 'sa' }, t.deva), h('i', {}, t.iast), h('small', {}, t.def.split(':')[0].split('.')[0])))) : [h('li', { class: 'empty' }, 'No term matches.')]));
      if (st.verseId) {
        detail.replaceChildren(h('h3', { style: 'margin-top:0' }, st.verseId), KTU.verseCard(st.verseId, true));
      } else if (st.termId) {
        const t = byId[st.termId];
        detail.replaceChildren(...[h('h3', { class: 'bh', style: 'margin-top:0' }, h('span', { class: 'deva', lang: 'sa' }, t.deva), h('i', { class: 'en' }, t.iast)), h('p', {}, t.def),
          t.modern ? h('p', { class: 'modern' }, h('b', {}, 'Modern comparison: '), t.modern) : null,
          KTU.verseList(t.verses)].flat().filter(Boolean));
      } else {
        detail.replaceChildren(h('p', { class: 'hint' }, 'Choose a term or a verse to read it here.'));
      }
    });
    q.addEventListener('input', () => ui.set({ query: q.value }));
    return { route(a) { q.value = ''; ui.set({ query: '', termId: parse(a), verseId: null }); } };
  };

  KTV.method = function (root) {
    const src = KT.sources;
    const sec = (...kids) => h('section', { class: 'glass' }, ...kids);
    const grid = h('div', { class: 'mgrid2' },
      sec(h('h3', {}, 'Sources'),
      h('ul', {},
        h('li', {}, h('b', {}, 'Sanskrit: '), src.sanskrit.edition + '. Taken from the SARIT e-text (', h('a', { href: src.sanskrit.site }, 'SARIT'), ', ', src.sanskrit.licence, ') and checked by eye against ', src.sanskrit.checkedAgainst, '.'),
        h('li', {}, h('b', {}, 'Kangle: '), src.kangle.edition + '.'),
        h('li', {}, h('b', {}, 'Shamasastry: '), src.shamasastry.edition + '. ', h('a', { href: src.shamasastry.url }, 'Read it on Wikisource'), '.'))),
      sec(h('h3', {}, 'How the text is shown'),
      h('ul', {},
        h('li', {}, 'Every fact carries its verse number in Kangle\'s numbering (KA book.chapter.verse) and a short quote. No chapter is reproduced in full; each quote is 40 words or fewer.'),
        h('li', {}, 'Where Kangle and Shamasastry differ in substance, both are shown with a one-line note. Fines are the main case: Kangle reads daśabandha and pañcabandha as one-tenth and one-fifth; Shamasastry as ten and five times.'),
        h('li', {}, 'The Sanskrit is the e-text\'s analysed form: words are split at sandhi and compound members are marked with a middle dot (·).'),
        h('li', {}, 'The e-text follows Kangle\'s second edition (1969); the 1960 print was used to check it. Differences found are shown as edition notes.'))),
      sec(h('h3', {}, 'What is our reading'),
      h('p', {}, 'Anything the text does not state outright is labelled ', h('span', { class: 'reading' }, 'Our reading'), ' with the verses it rests on: the grouping of the forty methods, which stage each targets, which control catches which method, and a few steps that join stated steps. Modern equivalents are comparisons, not claims about Kautilya.')),
      sec(h('h3', {}, 'The business analysis behind it'),
      h('p', {}, 'The site is built from one data model (verses, terms, roles, records, processes, rules, frauds, controls) that a checker validates on every build: a fact citing a missing verse stops the build. From the same data the pilot drafts three business analysis artefacts for Chapters V–VIII: as-is process maps, a rules catalogue and a risk and control matrix.')),
      sec(h('h3', {}, 'Scope'),
      h('p', {}, 'This pilot covers Book II, Chapters V–VIII. Chapters IX–XII (inspection of officers, edicts, examination of gems and mines) follow.')));
    root.append(KTU.vhead('h2', 'कौटिलीयम् अर्थशास्त्रम्', null, 'Method'),
      h('p', { class: 'lede' }, 'How this pilot reads the text, what it shows, and what is our own reading.'), grid);
    KTU.reveal([...grid.children]);
  };
})();

// Router: #trail, #processes/<id>/<step>, #fraud-lab/<n>, #glossary/<termId>, #method. Unknown -> #trail.
(function () {
  const { h } = KTU;
  const TITLES = { trail: 'Follow one payment', processes: 'Procedures', 'fraud-lab': 'Fraud Lab', glossary: 'Glossary and verses', method: 'Method' };
  const VIEWS = { trail: 'v-trail', processes: 'v-processes', 'fraud-lab': 'v-fraudlab', glossary: 'v-glossary', method: 'v-method' };
  window.KTV = window.KTV || {};
  const main = document.getElementById('view');
  let current = null;

  function route() {
    let raw;
    try { raw = decodeURIComponent(location.hash.slice(1)); } catch (e) { raw = ''; }
    const [view, ...rest] = raw.split('/');
    if (!Object.hasOwn(VIEWS, view)) { history.replaceState(null, '', '#trail'); return route(); }
    document.querySelectorAll('nav.tabs a').forEach(a => { if (a.getAttribute('href') === '#' + view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const arg = rest.join('/');
    // Same view, new argument: let the view update in place.
    if (current && current.view === view && current.api && current.api.route) { current.api.route(arg); moveInd(); return; }
    const first = current === null;
    const sec = h('section', { id: VIEWS[view], class: 'view' });
    main.replaceChildren(sec);
    const api = Object.hasOwn(KTV, view) ? KTV[view](sec, arg) : (sec.append(h('h2', {}, TITLES[view])), null);
    current = { view, api };
    KTU.phEv('view_opened', { view });
    window.scrollTo(0, 0);
    moveInd(); KTU.prog();
    if (!first) main.focus({ preventScroll: true });
  }
  // Sliding indicator under the current tab.
  function moveInd() {
    const ind = document.querySelector('nav.tabs .ind'), a = document.querySelector('nav.tabs a[aria-current="page"]');
    if (!ind || !a) return;
    ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`;
  }
  window.addEventListener('resize', moveInd);
  document.fonts && document.fonts.ready.then(moveInd);
  window.addEventListener('hashchange', route);
  // Skip link: move focus to the content without touching the route.
  const skip = document.querySelector('.skip');
  if (skip) skip.addEventListener('click', e => { e.preventDefault(); main.focus(); });
  route();
})();
