// Glossary and verse index.
(function () {
  const { h, part, ROMAN } = KTU;
  const fold = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const letterOf = t => fold(t.iast).charAt(0).toUpperCase();

  KTV.glossary = function (root, arg) {
    const T = KT.terms.slice().sort((a, b) => fold(a.iast).localeCompare(fold(b.iast))), byId = KTU.IDX.term(), V = KTU.IDX.verse();
    const CATS = [...new Set(T.map(t => t.cat))].sort();
    const CHS = KT.chapters.map(c => c.n);
    const ALPHA = [...new Set(T.map(letterOf))].sort();
    const parse = a => {
      if (!a) return { termId: null, verseId: null };
      if (a.startsWith('v/')) { const id = decodeURIComponent(a.slice(2)); return { termId: null, verseId: V[id] ? id : null }; }
      return { termId: byId[a] ? a : null, verseId: null };
    };
    root.append(KTU.vhead('h2', 'निबन्धपुस्तकम्', 'KA 2.7.1', 'Glossary and verses', true),
      h('p', { class: 'lede' }, `${T.length} technical terms of Chapters V–XII with Devanagari, IAST, a pronunciation guide, our definitions and every verse they rest on. Search in English, IAST or Devanagari, with or without diacritics.`));

    const q = h('input', { type: 'search', id: 'gl-q', placeholder: 'Search: nivi, treasury, नीवी …', autocomplete: 'off', 'aria-describedby': 'gl-count' });
    const cat = h('select', { id: 'gl-cat' }, h('option', { value: 'all' }, 'All categories'), CATS.map(c => h('option', { value: c }, c)));
    const chs = h('select', { id: 'gl-ch' }, h('option', { value: 'all' }, 'All chapters'), CHS.map(n => h('option', { value: String(n) }, 'Chapter ' + ROMAN[n])));
    const alpha = h('div', { class: 'alpha', role: 'group', 'aria-label': 'Browse by first letter' });
    const count = h('p', { id: 'gl-count', class: 'small muted', role: 'status', style: 'margin:.2rem 0' });
    const list = h('div', { 'aria-label': 'Terms' });
    const detail = h('aside', { class: 'gl-detail card', 'aria-live': 'polite', 'aria-label': 'Selected term or verse' });
    const vfilter = h('div', { class: 'chips', role: 'group', 'aria-label': 'Verse index by chapter' });
    const vlist = h('div', { class: 'vindex' });
    root.append(h('div', { class: 'gl' },
      h('div', { style: 'min-width:0' },
        h('div', { class: 'gl-tools card tight' },
          h('label', { class: 'field', for: 'gl-q' }, 'Search terms', q),
          h('div', { class: 'cols', style: 'grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.6rem' },
            h('label', { class: 'field', for: 'gl-cat' }, 'Category', cat), h('label', { class: 'field', for: 'gl-ch' }, 'Chapter', chs)),
          alpha, count,
          h('p', { class: 'pron-note', style: 'margin:0' }, KTU.PRON_NOTE, KTU.ttsAvailable ? ' The Listen button uses your device’s Hindi voice where one is installed: an approximation, not a Sanskrit recitation.' : '')),
        list),
      detail));
    root.append(h('section', { class: 'card', style: 'margin-top:2rem', 'aria-labelledby': 'vi-h' },
      h('h3', { id: 'vi-h', style: 'margin-top:0' }, 'Verse index'),
      h('p', { class: 'muted' }, `${KT.verses.length} verses of Kangle's edition are cited on this site. Choose one to read it beside the glossary.`),
      vfilter, vlist));

    const ui = part(root, Object.assign({ query: '', cat: 'all', ch: 'all', letter: null, vch: 'all' }, parse(arg)), (el, st, set) => {
      const f = fold(st.query.trim());
      const pool = T.filter(t => (st.cat === 'all' || t.cat === st.cat) && (st.ch === 'all' || (t.ch || []).includes(Number(st.ch))) &&
        (!f || fold([t.iast, t.deva, t.en, t.def, t.id, t.pron, t.modern, t.sig].join(' ')).includes(f) || t.deva.includes(st.query.trim())));
      const hits = pool.filter(t => !st.letter || letterOf(t) === st.letter);
      const letters = new Set(pool.map(letterOf));
      KTU.fill(alpha, 
        h('button', { type: 'button', 'data-k': 'al-all', 'aria-pressed': String(!st.letter), onclick: () => set({ letter: null }), style: 'min-width:2.6rem' }, 'All'),
        ...ALPHA.map(L => h('button', { type: 'button', 'data-k': 'al-' + L, 'aria-pressed': String(st.letter === L), disabled: !letters.has(L), 'aria-label': `Terms starting with ${L}`, onclick: () => set({ letter: L }) }, L)));
      count.textContent = `${hits.length} of ${T.length} terms` + (st.query ? ` match “${st.query}”` : '') + '.';
      const groups = {};
      hits.forEach(t => { (groups[letterOf(t)] = groups[letterOf(t)] || []).push(t); });
      KTU.fill(list, ...(hits.length ? Object.keys(groups).sort().map(L => h('section', { class: 'gl-group', 'aria-label': 'Letter ' + L },
        h('h3', {}, L),
        h('ul', { class: 'terms' }, groups[L].map(t => h('li', {}, h('button', {
          type: 'button', 'data-k': 'term-' + t.id, 'aria-current': t.id === st.termId ? 'true' : null,
          onclick: () => { history.replaceState(null, '', '#glossary/' + t.id); set({ termId: t.id, verseId: null }); KTU.phEv('term_opened', { term: t.id }); if (innerWidth < 980) detail.scrollIntoView({ behavior: KTU.reduced() ? 'auto' : 'smooth', block: 'start' }); },
        }, h('span', { class: 't-dv', lang: 'sa' }, t.deva), h('span', { class: 't-ia', lang: 'sa-Latn' }, t.iast), h('span', { class: 't-en' }, t.en)))))))
        : [h('div', { class: 'card tight', style: 'margin-top:1rem' }, h('p', { class: 'empty' }, `No term matches${st.query ? ' “' + st.query + '”' : ''} with these filters. Try fewer letters, or search without diacritics.`),
          h('button', { class: 'btn small', type: 'button', onclick: () => { q.value = ''; cat.value = 'all'; chs.value = 'all'; set({ query: '', cat: 'all', ch: 'all', letter: null }); q.focus(); } }, 'Clear search and filters'))]));

      if (st.verseId) {
        const v = V[st.verseId];
        const usedBy = T.filter(t => t.verses.includes(st.verseId));
        KTU.fill(detail, h('p', { class: 'eyebrow' }, 'Verse · Chapter ' + ROMAN[v.ch]), h('h3', { style: 'margin-top:.2rem' }, st.verseId), KTU.verseCard(st.verseId, true),
          usedBy.length ? h('p', {}, 'Terms resting on this verse: ', usedBy.map((t, i) => [i ? ', ' : '', h('a', { href: '#glossary/' + t.id }, t.iast)])) : null);
      } else if (st.termId) {
        const t = byId[st.termId];
        KTU.fill(detail, ...[
          h('p', { class: 'eyebrow' }, t.cat),
          h('p', { class: 'big-dv', lang: 'sa' }, t.deva),
          h('h3', { class: 'big-ia', lang: 'sa-Latn', style: 'margin:.2rem 0 .4rem' }, t.iast),
          KTU.pronLine(t),
          h('dl', { class: 'kv' },
            h('dt', {}, 'English'), h('dd', {}, h('b', {}, t.en)),
            h('dt', {}, 'In these chapters'), h('dd', {}, t.def),
            t.sig ? [h('dt', {}, 'Why it matters'), h('dd', {}, KTU.linkTerms(h('span', {}, t.sig)))] : null,
            t.modern ? [h('dt', {}, 'Modern comparison (ours)'), h('dd', {}, t.modern)] : null,
            h('dt', {}, 'Chapters'), h('dd', {}, (t.ch || []).map((n, i) => [i ? ' · ' : '', h('a', { href: '#chapters/' + n }, 'Ch. ' + ROMAN[n])]))),
          (t.related || []).length ? h('div', {}, h('h4', {}, 'Related terms'), h('p', { class: 'chips' }, t.related.filter(r => byId[r]).map(r => h('a', { class: 'chip', href: '#glossary/' + r }, h('i', { class: 'sa' }, byId[r].iast), ' · ', byId[r].en)))) : null,
          h('h4', {}, 'Verses'),
          KTU.verseList(t.verses, t.verses.length === 1)].flat().filter(Boolean));
        document.title = `${t.iast} · Glossary · Kautilya's Treasury`;
      } else {
        KTU.fill(detail, h('p', { class: 'eyebrow' }, 'Reading desk'), h('p', { class: 'hint' }, 'Choose a term or a verse to read it here.'),
          h('p', { class: 'small muted' }, 'Start with ', h('a', { href: '#glossary/nivi' }, 'nīvī'), ', ', h('a', { href: '#glossary/kosadhyaksha' }, 'kośādhyakṣa'), ' or ', h('a', { href: '#glossary/lekhaka' }, 'lekhaka'), '.'));
      }

      KTU.fill(vfilter, h('button', { class: 'chip', type: 'button', 'data-k': 'vc-all', 'aria-pressed': String(st.vch === 'all'), onclick: () => set({ vch: 'all' }) }, 'All'),
        ...CHS.map(n => h('button', { class: 'chip', type: 'button', 'data-k': 'vc-' + n, 'aria-pressed': String(st.vch === String(n)), onclick: () => set({ vch: String(n) }) }, 'Ch. ' + ROMAN[n], ' ', h('span', { class: 'n' }, KT.verses.filter(v => v.ch === n).length))));
      const vs = KT.verses.filter(v => st.vch === 'all' || String(v.ch) === st.vch);
      const byCh = {}; vs.forEach(v => { (byCh[v.ch] = byCh[v.ch] || []).push(v); });
      KTU.fill(vlist, ...Object.keys(byCh).map(n => h('div', {}, h('h4', { style: 'margin:.6rem 0 0' }, 'Chapter ' + ROMAN[n] + ' · ', h('span', { lang: 'sa', class: 'dv', style: 'text-transform:none;letter-spacing:0' }, KTU.CH_TITLE[n])),
        h('ul', { class: 'vrow' }, byCh[n].map(v => h('li', {}, h('a', { class: 'vchip num', href: '#glossary/v/' + encodeURIComponent(v.id), 'aria-current': st.verseId === v.id ? 'true' : null, 'data-k': 'v-' + v.id }, v.id.replace('KA ', ''))))))));
    });
    q.addEventListener('input', () => ui.set({ query: q.value, letter: null }));
    cat.addEventListener('change', () => ui.set({ cat: cat.value, letter: null }));
    chs.addEventListener('change', () => ui.set({ ch: chs.value, letter: null }));
    return {
      route(a) {
        const p = parse(a);
        ui.set(p);
        if (p.verseId || p.termId) { if (innerWidth < 980 || p.verseId) detail.scrollIntoView({ behavior: KTU.reduced() ? 'auto' : 'smooth', block: 'start' }); }
      },
    };
  };
})();
