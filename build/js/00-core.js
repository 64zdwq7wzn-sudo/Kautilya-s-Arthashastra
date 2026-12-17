// Simulation engine. Pure functions; the Node test harness loads this same block.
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

  // A control can only catch a method at or after the stage where the method happens.
  const eligible = (c, f) => (c.catches || []).includes(f.n) && STAGES.indexOf(c.stage) >= STAGES.indexOf(f.stage);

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
      .filter(c => on.has(c.id) && eligible(c, fraud))
      .sort((a, b) => STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (ordered.length) caught = { control: ordered[0].id, stage: ordered[0].stage };
    return { ledger, caught, backups: ordered.slice(1).map(c => c.id) };
  }

  function coverage(frauds, controls) {
    const out = {};
    for (const f of frauds) out[f.n] = controls.filter(c => eligible(c, f)).map(c => c.id).sort();
    return out;
  }

  function slipped(frauds, controls, on) {
    return frauds.filter(f => simulate(f, controls, on).caught === null).map(f => f.n);
  }

  // For each method: how many controls now in force could catch it.
  function depth(frauds, controls, on) {
    const out = {};
    for (const f of frauds) out[f.n] = controls.filter(c => on.has(c.id) && eligible(c, f)).length;
    return out;
  }

  const api = { STAGES, SAMPLE, EFFECTS, eligible, simulate, coverage, slipped, depth };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KTE = api;
})(typeof window !== 'undefined' ? window : this);

// Shared UI helpers. Each interactive part owns its state and one render(); views talk only through location.hash.
(function () {
  const KT = window.KT;
  const byId = (list, key = 'id') => Object.assign(Object.create(null), Object.fromEntries(list.map(x => [x[key], x])));
  const memo = f => { let v; return () => v || (v = f()); };
  const IDX = {
    verse: memo(() => byId(KT.verses)), term: memo(() => byId(KT.terms)), role: memo(() => byId(KT.roles)),
    record: memo(() => byId(KT.records)), control: memo(() => byId(KT.controls)), chapter: memo(() => byId(KT.chapters, 'n')),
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
  const SVGNS = 'http://www.w3.org/2000/svg';
  const s = (tag, attrs, ...kids) => { const el = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v); kids.forEach(k => el.append(k)); return el; };
  const stxt = (attrs, t) => { const e = s('text', attrs); e.textContent = t; return e; };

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
  const ROMAN = Object.fromEntries(KT.chapters.map(c => [c.n, c.roman]));
  // Chapter titles in Devanagari as Kangle's edition prints them (Part I).
  const CH_TITLE = Object.fromEntries(KT.chapters.map(c => [c.n, c.deva]));
  const chOf = id => { const m = /^KA 2\.(\d+)\./.exec(id); return m ? Number(m[1]) : null; };

  // Bilingual head: Devanagari line over the English, with its source code.
  const vhead = (tag, deva, code, en, mark) => h(tag, { class: 'bh' },
    h('span', { class: 'deva', lang: 'sa' }, mark ? h('span', { class: 'mark', 'aria-hidden': 'true', html: ICON.lotusSeal }) : null, deva, code ? h('span', { class: 'code num', lang: 'en' }, code) : null),
    h('span', { class: 'en' }, en));
  const STAGE = {
    collected: { en: 'Collected', sa: 'समाहर्ता', iast: 'samāhartṛ', desk: 'Administrator', ch: 6, verb: 'Assessed' },
    stored: { en: 'Stored', sa: 'संनिधाता', iast: 'saṃnidhātṛ', desk: 'Director of Stores', ch: 5, verb: 'Received' },
    recorded: { en: 'Recorded', sa: 'अक्षपटल', iast: 'akṣapaṭala', desk: 'Records office', ch: 7, verb: 'Entered' },
    reviewed: { en: 'Reviewed', sa: 'कोशपूर्वाः', iast: 'kośapūrvāḥ', desk: 'Inquiry', ch: 8, verb: 'Audited' },
  };
  function phEv(name, props) { try { if (window.__ph && window.posthog) window.posthog.capture(name, props || {}); } catch (e) { /* analytics must never break the page */ } }

  // Line icons, drawn for this site. All are decorative; buttons carry their own text or aria-label.
  const ICON = {
    chev: '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    speaker: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a7.6 7.6 0 010 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/></g></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M19.5 14.6A8 8 0 019.4 4.5a8 8 0 1010.1 10.1z" fill="currentColor"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><rect x="2.5" y="8" width="19" height="8" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="7" cy="12" r="1.1" fill="currentColor"/><circle cx="17" cy="12" r="1.1" fill="currentColor"/><path d="M9.5 12h5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
    compare: '<svg viewBox="0 0 24 24"><path d="M12 3v18M5 7h14M5 7l-2.5 6a3 3 0 005 0zM19 7l-2.5 6a3 3 0 005 0z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 2.8l7.5 3v6c0 4.6-3.2 8-7.5 9.4C7.7 19.8 4.5 16.4 4.5 11.8v-6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gap: '<svg viewBox="0 0 24 24"><path d="M12 2.8l7.5 3v6c0 4.6-3.2 8-7.5 9.4C7.7 19.8 4.5 16.4 4.5 11.8v-6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.4" stroke-linejoin="round"/><path d="M12 8v5M12 16v.1" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    lotusSeal: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12" r="7.4" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="0 2.3" stroke-linecap="round"/><path d="M12 7.5c1.6 1.5 1.6 3.6 0 5.6-1.6-2-1.6-4.1 0-5.6zM7.6 11.2c2 .1 3.4 1.1 4.4 2.9-2 .4-3.7-.6-4.4-2.9zM16.4 11.2c-2 .1-3.4 1.1-4.4 2.9 2 .4 3.7-.6 4.4-2.9zM8.5 15.6h7" fill="currentColor" stroke="currentColor" stroke-width=".6" stroke-linejoin="round"/></svg>',
  };
  // Stage seals: a stamped roundel with the stage's tool. collected: the assessor's balance; stored: the strong-room door;
  // recorded: a palm-leaf register; reviewed: the inspector's eye.
  const GLYPH = {
    collected: '<path d="M32 21v22M22 25h20M22 25l-4 9h8zM42 25l-4 9h8zM26 43h12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    stored: '<path d="M21 43V28l11-7 11 7v15z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M28 43v-9h8v9" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="32" cy="29" r="1.8" fill="currentColor"/>',
    recorded: '<rect x="17" y="24" width="30" height="7.5" rx="3.7" fill="none" stroke="currentColor" stroke-width="2.1"/><rect x="19" y="34" width="26" height="6.5" rx="3.2" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="22.5" cy="27.8" r="1.2" fill="currentColor"/><circle cx="41.5" cy="27.8" r="1.2" fill="currentColor"/><path d="M26 27.8h12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    reviewed: '<path d="M18 32s5-8 14-8 14 8 14 8-5 8-14 8-14-8-14-8z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><circle cx="32" cy="32" r="4.2" fill="currentColor"/>',
    source: '<path d="M19 42l8-14 5 7 4-5 9 12z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><circle cx="40" cy="24" r="2.6" fill="currentColor"/>',
  };
  function seal(stage, label) {
    return h('span', { class: 'seal-ico', 'aria-hidden': label ? null : 'true', role: label ? 'img' : null, 'aria-label': label || null, html:
      `<svg viewBox="0 0 64 64" width="100%" height="100%"><circle cx="32" cy="32" r="30" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/><circle cx="32" cy="32" r="25.5" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="0 4.1" stroke-linecap="round"/><g color="var(--accent-2)">${GLYPH[stage] || ''}</g></svg>` });
  }

  // Scroll reveal: content is visible by default; .rv only animates in when motion is allowed.
  let io = null;
  function reveal(...els) {
    if (reduced() || !('IntersectionObserver' in window)) return;
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    els.flat().forEach(el => { if (el) { el.classList.add('rv'); io.observe(el); } });
  }
  // Tooltip for SVG parts and compact controls. It repeats an accessible name; it never carries the only copy of information.
  let tipEl = null;
  function tip(el, text) {
    const show = () => {
      tipEl = tipEl || document.body.appendChild(h('div', { class: 'tip', role: 'tooltip' }));
      tipEl.textContent = typeof text === 'function' ? text() : text;
      const r = el.getBoundingClientRect();
      tipEl.classList.add('on');
      const w = tipEl.offsetWidth;
      tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      const above = r.top - tipEl.offsetHeight - 10;
      tipEl.style.top = (above > 8 ? above : r.bottom + 10) + 'px';
    };
    const hide = () => tipEl && tipEl.classList.remove('on');
    el.addEventListener('mouseenter', show); el.addEventListener('focus', show);
    el.addEventListener('mouseleave', hide); el.addEventListener('blur', hide);
  }
  addEventListener('scroll', () => tipEl && tipEl.classList.remove('on'), { passive: true });

  const COIN = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="cg2" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFF1C4"/><stop offset=".45" stop-color="#E0AE4C"/><stop offset="1" stop-color="#8E6214"/></radialGradient></defs><path d="M33 3l13 4 10 9 5 13-2 14-7 11-12 6-14-1-11-7-7-12-1-13 5-12 10-9z" fill="url(#cg2)" stroke="#6E4A0C" stroke-width="1.2"/><g fill="none" stroke="#6B4606" stroke-width="2" stroke-linecap="round"><circle cx="24" cy="24" r="4"/><path d="M24 15v3M24 30v3M15 24h3M30 24h3M18 18l2 2M28 28l2 2M30 18l-2 2M18 30l2-2"/><path d="M40 36l0-6M40 36l5 3M40 36l-5 3M40 36l5-3M40 36l-5-3M40 36l0 6"/><circle cx="40" cy="30" r="1.6"/><circle cx="45" cy="39" r="1.6"/><circle cx="35" cy="39" r="1.6"/><circle cx="40" cy="42" r="1.6"/><circle cx="45" cy="33" r="1.6"/><circle cx="35" cy="33" r="1.6"/><path d="M20 44c3-3 6-3 9 0M42 18c2 1 4 3 4 6"/></g></svg>';
  const coin = cls => h('span', { class: cls || 'coin', 'aria-hidden': 'true', html: COIN });
  const icon = (name, cls) => h('span', { class: 'ico ' + (cls || ''), 'aria-hidden': 'true', html: ICON[name] });

  // One polite live region for announcements that are not tied to a view (copy, speech).
  let live = null;
  function announce(msg) {
    live = live || document.body.appendChild(h('p', { class: 'sr', role: 'status', 'aria-live': 'polite' }));
    live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30);
  }

  // Press feedback on every .btn.
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.btn');
    if (!b || reduced() || b.disabled) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
    const sp = h('span', { class: 'ripple', style: `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px` });
    b.append(sp); setTimeout(() => sp.remove(), 650);
  });
  // Reading progress in the top bar.
  const prog = () => { const bar = document.querySelector('.progress'); if (!bar) return; const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`; };
  addEventListener('scroll', prog, { passive: true }); addEventListener('resize', prog);

  // Theme: dark archive (default) or light reading room. Stored only in this browser.
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('kt-theme', t); } catch (e) { /* private mode */ }
    const b = document.querySelector('.theme-btn');
    if (b) {
      b.innerHTML = t === 'dark' ? ICON.sun : ICON.moon;
      b.setAttribute('aria-label', t === 'dark' ? 'Switch to the light reading-room theme' : 'Switch to the dark archive theme');
      b.setAttribute('aria-pressed', String(t === 'light'));
    }
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#10132A' : '#F2EAD8');
  }
  const themeBtn = document.querySelector('.theme-btn');
  if (themeBtn) {
    setTheme(document.documentElement.getAttribute('data-theme') || 'dark');
    themeBtn.addEventListener('click', () => { const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; setTheme(next); announce(next === 'dark' ? 'Dark archive theme' : 'Light reading-room theme'); phEv('theme', { theme: next }); });
  }

  // replaceChildren that, like h(), flattens arrays and drops null/false.
  const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(k => k !== null && k !== undefined && k !== false));
  window.KTV = window.KTV || {};
  window.KTU = Object.assign(window.KTU || {}, { fill, h, s, stxt, part, go, reduced, byId, IDX, ROMAN, CH_TITLE, chOf, vhead, STAGE, phEv, reveal, tip, coin, icon, ICON, seal, prog, announce });
})();

// Pronunciation: the written guide is generated from the IAST at build time. Listening uses the browser's own
// Hindi (or Sanskrit, where installed) voice reading the Devanagari: an approximation, labelled as such.
// Speech engines are unreliable in known ways, so playback works around each one:
//  - the voice list can be empty until 'voiceschanged' fires, so a click waits briefly for it;
//  - Chrome drops speak() issued straight after cancel(), so a word that has not started is retried;
//  - an online voice can fail, so the device's own voices are tried first and the next voice on failure;
//  - some phones list no Hindi voice yet still speak lang 'hi-IN', so that is the last thing tried;
//  - Chrome stops an utterance that is garbage-collected, so the current one is kept referenced.
(function () {
  const { h } = KTU;
  const ok = typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  let voices = [];
  const load = () => { try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; } };
  if (ok) { load(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', load); }
  const LANGS = [/^sa(-|_|$)/i, /^hi(-|_|$)/i, /^(mr|ne)(-|_|$)/i];
  // Every usable voice, best first: Sanskrit, then Hindi, then Marathi/Nepali; the device's own voices before online ones.
  const candidates = () => {
    const out = [];
    for (const re of LANGS) {
      const m = voices.filter(v => re.test(v.lang || ''));
      out.push(...m.filter(v => v.localService !== false), ...m.filter(v => v.localService === false));
    }
    return out;
  };
  const NOTE = 'Pronunciation guide: plain English letters, syllables split by hyphens. aa as in father, ee as in see, oo as in moon, ay as in say, oh as in go, ri for the vowel ṛ, sh for both ś and ṣ, ch as in church. Retroflex ṭ ḍ ṇ are written as plain t d n, and stress is not marked: the IAST spelling is the exact form.';

  let current = null; // the utterance now playing, kept referenced (see above)
  let gen = 0;        // bumped on every click, so a superseded attempt stops retrying

  // One attempt: resolves true once the word starts, false if the engine fails or stays silent.
  function attempt(text, voice, wait) {
    return new Promise(res => {
      let done = false, started = false;
      const finish = r => { if (!done) { done = true; clearTimeout(timer); res(r); } };
      const u = new SpeechSynthesisUtterance(text);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'hi-IN';
      u.rate = 0.75;
      u.onstart = () => { started = true; finish(true); };
      u.onend = () => { if (current === u) current = null; finish(true); }; // some engines skip onstart for short words
      u.onerror = e => { if (current === u) current = null; if (!started) finish(false); };
      current = u;
      const timer = setTimeout(() => finish(false), wait);
      try { if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); } catch (e) {}
      try { speechSynthesis.resume(); } catch (e) {}
      try { speechSynthesis.speak(u); } catch (e) { finish(false); }
    });
  }
  const voicesReady = () => new Promise(res => {
    load(); if (voices.length) return res();
    let t;
    const fin = () => { clearTimeout(t); try { speechSynthesis.removeEventListener('voiceschanged', fin); } catch (e) {} load(); res(); };
    try { speechSynthesis.addEventListener('voiceschanged', fin); } catch (e) {}
    t = setTimeout(fin, 2000);
  });

  async function play(t, b, say) {
    const my = ++gen;
    load();
    // When the voices are already known, the first speak() runs inside the click itself (iOS needs that).
    if (!voices.length) { await voicesReady(); if (my !== gen) return; }
    const list = candidates();
    // Each voice gets two tries (the second covers Chrome's dropped speak), then lang-only as a last resort.
    const plan = [];
    for (const v of list) plan.push([v, v.localService === false ? 3000 : 1200], [v, 3000]);
    plan.push([null, 3000]);
    for (const [v, wait] of plan) {
      if (my !== gen) return;
      if (await attempt(t.deva, v, wait)) {
        if (my !== gen) return;
        b.classList.add('speaking');
        const u = current;
        const off = () => b.classList.remove('speaking');
        if (u) { const e = u.onend, r = u.onerror; u.onend = ev => { off(); e && e(ev); }; u.onerror = ev => { off(); r && r(ev); }; } else off();
        say('');
        KTU.announce(`Playing ${t.iast}${v ? ' with the ' + v.name + ' voice' : ''}. This is an approximation.`);
        KTU.phEv('pronounce', { term: t.id });
        return;
      }
    }
    if (my !== gen) return;
    try { speechSynthesis.cancel(); } catch (e) {}
    say(list.length
      ? 'Your device has a Hindi voice, but it did not play this word. Try again, or use the written guide: ' + t.pron + '.'
      : 'No Hindi or Sanskrit voice is installed in this browser, so nothing can be played. Use the written guide: ' + t.pron + '.');
  }

  function sayBtn(t, compact) {
    if (!ok) return null; // no speech engine: show the written guide only, never a dead button
    const b = h('button', { class: 'say', type: 'button', 'aria-label': `Listen to ${t.iast} (approximate, read by your device's Hindi voice)` },
      KTU.icon('speaker'), compact ? null : 'Listen');
    const say = msg => {
      const box = b.closest('.pronbox'), note = box && box.querySelector('.say-msg');
      if (note) note.textContent = msg;
      if (msg) { KTU.announce(msg); b.setAttribute('title', msg); } else b.removeAttribute('title');
    };
    b.addEventListener('click', () => { play(t, b, say); });
    return b;
  }
  // The pronunciation line used in the glossary and the term popover.
  function pronLine(t, compact) {
    return h('div', { class: 'pronbox' },
      h('p', { class: 'row', style: 'margin:.2rem 0' },
        h('span', { class: 'pron', 'aria-label': 'Say it: ' + t.pron }, t.pron), sayBtn(t, compact)),
      h('p', { class: 'say-msg pron-note', role: 'status' }));
  }
  Object.assign(KTU, { sayBtn, pronLine, PRON_NOTE: NOTE, ttsAvailable: ok });
})();

// Verse card (the citation slip) and the "Our reading" label.
(function () {
  const { h } = KTU;
  // The e-text marks compound members with "."; show them as middle dots.
  const showSa = sa => sa.replace(/(\S)\.(?=\S)/g, '$1·');

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = h('textarea', { style: 'position:fixed;opacity:0' }); ta.value = text; document.body.append(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } ta.remove(); return ok;
    }
  }

  function verseCard(id, open) {
    const v = KTU.IDX.verse()[id];
    if (!v) return h('p', { class: 'empty' }, `${id}: not in this project's verse file.`);
    const lead = v.kangle || v.sham;
    const rows = [h('dt', {}, 'Sanskrit (IAST)'), h('dd', { class: 'sa', lang: 'sa-Latn' }, showSa(v.sa))];
    if (v.kangle) rows.push(h('dt', {}, 'Kangle (1963)'), h('dd', {}, v.kangle));
    if (v.sham) rows.push(h('dt', {}, 'Shamasastry (1915)'), h('dd', {}, v.sham, v.shamRef ? h('span', { class: 'cue' }, v.shamRef) : null));
    const cite = `Arthaśāstra ${v.id.replace('KA ', '')} (Kangle's numbering). ${v.kangle ? 'Tr. Kangle 1963: "' + v.kangle + '"' : ''}`;
    const copyBtn = h('button', { type: 'button' }, 'Copy citation');
    copyBtn.addEventListener('click', async () => { const ok = await copyText(cite); copyBtn.textContent = ok ? 'Copied' : 'Copy failed'; KTU.announce(ok ? 'Citation copied' : 'Could not copy'); setTimeout(() => { copyBtn.textContent = 'Copy citation'; }, 1600); });
    return h('details', { class: 'verse', open: !!open, 'data-verse': id },
      h('summary', {}, h('span', { class: 'vid num' }, v.id), h('span', { style: 'min-width:0' }, h('span', { class: 'q' }, lead), h('span', { class: 'cue' }, (v.kangle ? 'Sanskrit · Kangle · Shamasastry' : 'Sanskrit · Shamasastry') + ' · Chapter ' + KTU.ROMAN[v.ch])), h('span', { class: 'chev', 'aria-hidden': 'true', html: KTU.ICON.chev })),
      h('div', { class: 'body' },
        h('dl', {}, rows),
        v.diff ? h('p', { class: 'note diff' }, h('b', {}, 'The translations differ. '), v.diff) : null,
        v.var ? h('p', { class: 'note var' }, h('b', {}, 'Edition note. '), v.var) : null,
        h('div', { class: 'tools' },
          h('a', { href: '#chapters/' + v.ch }, 'Chapter ' + KTU.ROMAN[v.ch] + ' overview'),
          h('a', { href: '#glossary/v/' + encodeURIComponent(v.id) }, 'Verse index'),
          copyBtn)));
  }

  function readingLabel(verses) {
    return h('span', { class: 'reading' }, 'Our reading', verses && verses.length ? h('span', {}, '· based on ' + verses.join(', ')) : null);
  }
  // A verse reference that opens its slip inline, under the row it sits in.
  function vchips(ids, holder) {
    return ids.map(id => {
      const b = h('button', { class: 'vchip num', type: 'button', 'aria-expanded': 'false' }, id);
      b.addEventListener('click', () => {
        const box = holder || b.closest('li,.cell,.layer,p,div');
        const open = b.getAttribute('aria-expanded') === 'true';
        const ex = box && box.querySelector(`:scope > .inline-verse[data-for="${CSS.escape(id)}"]`);
        if (open && ex) { ex.remove(); b.setAttribute('aria-expanded', 'false'); return; }
        const card = KTU.verseCard(id, true); card.classList.add('inline-verse'); card.setAttribute('data-for', id);
        (box || b.parentElement).append(card); b.setAttribute('aria-expanded', 'true');
      });
      return b;
    });
  }

  const verseList = (ids, open) => ids.map(id => verseCard(id, open));
  Object.assign(KTU, { verseCard, readingLabel, verseList, showSa, vchips, copyText });
})();

// Term links: known IAST terms in prose become buttons that open a short definition.
(function () {
  const { h } = KTU;
  let pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; document.removeEventListener('keydown', esc); } }
  function esc(e) { if (e.key === 'Escape') { const b = pop && pop._from; closePop(); if (b) b.focus(); } }

  function openTerm(btn, t) {
    closePop();
    pop = h('div', { class: 'pop', role: 'dialog', tabindex: '-1', 'aria-label': t.iast + ': ' + t.en },
      h('h4', {}, h('span', { lang: 'sa', class: 'dv' }, t.deva), ' ', h('i', { class: 'sa' }, t.iast)),
      KTU.pronLine(t, true),
      h('p', {}, h('b', {}, t.en + '. '), t.def),
      t.modern ? h('p', { class: 'muted small' }, h('b', {}, 'Modern comparison (ours): '), t.modern) : null,
      h('p', { class: 'row' }, h('a', { href: '#glossary/' + t.id }, 'Open in the glossary'), h('button', { class: 'btn small', type: 'button', onclick: () => { const b = pop._from; closePop(); b && b.focus(); } }, 'Close')));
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
  const termBtn = t => { const b = h('button', { class: 'term', type: 'button', onclick: () => openTerm(b, t) }, t.iast); return b; };

  // Wrap the first mention of each term in el's text.
  function linkTerms(el) {
    const terms = KT.terms.slice().sort((a, b) => b.iast.length - a.iast.length);
    const seen = new Set();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('button,a,.term,.sa,summary .vid,.dv') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      for (const t of terms) {
        if (seen.has(t.id) || t.iast.length < 3) continue;
        const i = node.data.indexOf(t.iast);
        if (i < 0) continue;
        const after = node.splitText(i); after.splitText(t.iast.length);
        after.replaceWith(termBtn(t)); seen.add(t.id); break;
      }
    }
    return el;
  }
  Object.assign(KTU, { linkTerms, openTerm, closePop, termBtn });
})();
