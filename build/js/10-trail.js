// Money trail: a hero map where the coin loops through the four desks, then the scroll story where
// one payment moves as an office file and is stamped at each desk.
(function () {
  const { h, s, stxt, part, STAGE, ROMAN } = KTU;

  // The four desks on a loop; the coin travels the loop (SVG animateMotion), unless motion is reduced.
  function heroMap(stops, roles, jump) {
    const P = [[100, 100], [400, 118], [392, 392], [112, 380]];
    const d = 'M100 100 C 220 40, 300 46, 400 118 S 462 320, 392 392 S 210 462, 112 380 S 40 170, 100 100 Z';
    const svg = s('svg', { viewBox: '0 0 500 500', role: 'group', 'aria-label': 'The four desks a payment passes. Choose one to jump to it.' });
    svg.append(s('path', { class: 'coinpath-base', d }), s('path', { id: 'loop', class: 'coinpath', d }));
    svg.append(s('circle', { cx: 250, cy: 250, r: 92, fill: 'none', stroke: 'var(--line-strong)', 'stroke-width': 1 }),
      s('circle', { cx: 250, cy: 250, r: 80, fill: 'none', stroke: 'var(--line-strong)', 'stroke-width': 1.4, 'stroke-dasharray': '0 7', 'stroke-linecap': 'round' }),
      stxt({ class: 't-core', x: 250, y: 262, 'text-anchor': 'middle', lang: 'sa' }, 'कोशः'),
      stxt({ class: 't-core2', x: 250, y: 290, 'text-anchor': 'middle' }, 'TREASURY'));
    stops.forEach((st, i) => {
      const [x, y] = P[i];
      const short = roles[st.role].name.replace('Superintendent of ', '');
      const g = s('g', { class: 'node', tabindex: '0', role: 'button' });
      g.append(s('circle', { class: 'halo', cx: x, cy: y, r: 36, 'stroke-width': 1.5 }),
        s('circle', { class: 'seal', cx: x, cy: y, r: 22 }),
        s('circle', { cx: x, cy: y, r: 17.5, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 1.2, 'stroke-dasharray': '0 4', 'stroke-linecap': 'round' }),
        stxt({ class: 't-n', x, y: y + 6, 'text-anchor': 'middle' }, i + 1));
      const below = y > 250;
      const ty = below ? y + 62 : y - 76;
      g.append(stxt({ class: 't-dv', x, y: ty, 'text-anchor': 'middle', lang: 'sa', 'aria-hidden': 'true' }, STAGE[st.stage].sa),
        stxt({ class: 't-en', x, y: ty + 20, 'text-anchor': 'middle' }, STAGE[st.stage].en),
        stxt({ class: 't-sub', x, y: ty + 37, 'text-anchor': 'middle' }, short));
      g.addEventListener('click', () => jump(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(i); } });
      svg.append(g);
    });
    const c = s('g', { class: 'mapcoin' });
    const inner = s('g', { transform: 'translate(-20 -20) scale(.625)' });
    inner.innerHTML = KTU.coin().innerHTML.replace(/<\/?svg[^>]*>/g, '').replace(/cg2/g, 'cg3');
    c.append(inner);
    if (!KTU.reduced()) c.append(s('animateMotion', { dur: '16s', repeatCount: 'indefinite', rotate: '0' }, s('mpath', { href: '#loop' })));
    else c.setAttribute('transform', `translate(${P[0][0]} ${P[0][1]})`);
    svg.append(c);
    return h('div', { class: 'map' }, svg);
  }

  // The register a desk writes, shown as a ruled leaf with its fields.
  function ledger(rec) {
    return h('div', { class: 'ledger' },
      h('p', { class: 'lh' }, rec.name, ' · closes ', rec.closes),
      h('ol', {}, rec.fields.map(f => h('li', {}, h('span', {}, f)))));
  }

  KTV.trail = function (root) {
    const stops = KT.trail;
    const roles = KTU.IDX.role(), recs = KTU.IDX.record(), terms = KTU.IDX.term(), V = KTU.IDX.verse();
    let panelEls = [];
    const jump = i => { panelEls[i].scrollIntoView({ behavior: KTU.reduced() ? 'auto' : 'smooth', block: 'start' }); ui.set({ stage: i }); const hd = panelEls[i].querySelector('h3'); if (hd) { hd.setAttribute('tabindex', '-1'); hd.focus({ preventScroll: true }); } };

    const hero = h('section', { class: 'hero', 'aria-labelledby': 'hero-h' },
      h('div', {},
        h('p', { class: 'eyebrow' }, 'Arthaśāstra · Book II · Chapters V–XII'),
        h('h2', { class: 'bh', id: 'hero-h' }, h('span', { class: 'deva', lang: 'sa' }, 'कोशपूर्वाः सर्वारम्भाः', h('span', { class: 'code num', lang: 'en' }, 'KA 2.8.1')), h('span', { class: 'en' }, 'Follow one payment through the treasury')),
        h('p', { class: 'lede' }, '“All undertakings are dependent first on the treasury” (KA 2.8.1, tr. Kangle). In Book II a payment of revenue passes four desks: assessed, received into the stores, entered in the records office and audited. Follow it, read the eight chapters that run it, then try the forty ways an officer can steal it.'),
        h('p', { class: 'cta' },
          h('button', { class: 'btn primary', type: 'button', onclick: () => jump(0) }, 'Start the trail', KTU.icon('arrow')),
          h('a', { class: 'btn', href: '#fraud-lab' }, 'Try to steal it'),
          h('a', { class: 'btn', href: '#chapters' }, 'Read the chapters')),
        h('ul', { class: 'facts' },
          h('li', {}, h('b', { class: 'num' }, '4'), 'desks'),
          h('li', {}, h('b', { class: 'num' }, KT.chapters.length), 'chapters'),
          h('li', {}, h('b', { class: 'num' }, KT.frauds.length), 'ways to embezzle'),
          h('li', {}, h('b', { class: 'num' }, KT.controls.length), 'controls'),
          h('li', {}, h('b', { class: 'num' }, KT.terms.length), 'terms'),
          h('li', {}, h('b', { class: 'num' }, KT.verses.length), 'verses cited'))),
      heroMap(stops, roles, i => jump(i)));
    root.append(hero);

    // Prologue: before any desk there is a source. Ch. XII's closing verse.
    const src = V['KA 2.12.37'];
    if (src) {
      root.append(h('section', { class: 'prologue card framed', 'aria-labelledby': 'pro-h' },
        KTU.seal('source'),
        h('div', { style: 'min-width:0' },
          h('h3', { id: 'pro-h', style: 'margin-top:0' }, 'Before the first desk: where revenue comes from'),
          h('p', { class: 'sa', lang: 'sa-Latn', style: 'font-size:1.08rem;margin:.2rem 0' }, KTU.showSa(src.sa)),
          h('p', { style: 'font-family:var(--serif);font-size:1.08rem' }, '“', src.kangle, '” ', h('span', { class: 'muted small' }, '(KA 2.12.37, tr. Kangle)')),
          h('p', { class: 'row' }, KTU.vchips(['KA 2.12.37']), h('a', { href: '#chapters/12' }, 'Chapter XII: mines, metals and mint')))));
    }

    const deskList = h('ol', {});
    const cord = h('span', { class: 'cord', 'aria-hidden': 'true' }, h('i', {}));
    const stampsBox = h('div', { class: 'stamps' });
    const fileStatus = h('p', { class: 'sr', 'aria-live': 'polite' });
    const route = h('nav', { class: 'route card', 'aria-label': 'The four desks' },
      h('div', { style: 'position:relative' }, cord, deskList),
      h('div', { class: 'file' },
        h('p', { class: 'ft' }, KTU.coin(), 'File: one payment of revenue'),
        stampsBox, fileStatus));
    const panels = h('div', { class: 'panels' });
    root.append(h('div', { class: 'trail' }, route, panels));

    panelEls = stops.map((st, i) => {
      const r = roles[st.role], rec = st.record ? recs[st.record] : null;
      const t = r.term ? terms[r.term] : null;
      const first = V[st.verses[0]];
      const stg = STAGE[st.stage];
      return h('article', { class: 'panel card', id: 'stop-' + st.stage, 'data-i': i, 'aria-labelledby': 'stop-h-' + i },
        h('div', { class: 'stage-head' },
          h('span', { class: 'bigseal' }, KTU.seal(st.stage)),
          h('h3', { class: 'bh', id: 'stop-h-' + i, style: 'margin:0' },
            h('span', { class: 'deva', lang: 'sa' }, KTU.CH_TITLE[st.ch], h('span', { class: 'code num', lang: 'en' }, 'KA 2.' + st.ch)),
            h('span', { class: 'en' }, `Desk ${i + 1} of 4 · ${stg.en}`))),
        KTU.linkTerms(h('p', { class: 'say-it' }, st.text)),
        st.reading ? h('p', {}, KTU.readingLabel(st.verses)) : null,
        first ? h('blockquote', { class: 'layer text', style: 'margin:0 0 1rem' },
          h('p', { class: 'lt' }, KTU.icon('leaf'), 'What the text says · ' + first.id),
          h('p', { class: 'sa', lang: 'sa-Latn' }, KTU.showSa(first.sa)),
          h('p', { style: 'font-family:var(--serif)' }, first.kangle || first.sham)) : null,
        h('div', { class: 'dossier' },
          h('div', { class: 'cell' }, h('h4', {}, 'Who handles it'),
            h('p', {}, h('b', {}, r.name), t ? [' · ', KTU.termBtn(t)] : null),
            h('p', { class: 'muted small' }, 'Chapter ', h('a', { href: '#chapters/' + st.ch }, ROMAN[st.ch]), ' · ', stg.desk)),
          h('div', { class: 'cell' }, h('h4', {}, 'What happens'),
            h('p', {}, `The file is ${stg.verb.toLowerCase()}. `, st.verses.length > 1 ? 'Further rules: ' : '', h('span', { class: 'row', style: 'display:inline-flex' }, KTU.vchips(st.verses.slice(1))))),
          h('div', { class: 'cell' }, h('h4', {}, 'Record created'),
            rec ? [h('p', {}, h('b', {}, rec.name), rec.term && terms[rec.term] ? [' · ', KTU.termBtn(terms[rec.term])] : null), ledger(rec)]
              : h('p', { class: 'muted' }, 'The text names no register for this desk. It works on the records already made and answers for them.')),
          h('div', { class: 'cell' }, h('h4', {}, 'Who is accountable'),
            KTU.linkTerms(h('p', {}, st.account)),
            h('p', { class: 'row', style: 'margin-top:.4rem' }, KTU.vchips(st.accountV)))),
        (st.also || []).length ? h('div', { class: 'also' },
          h('h4', { style: 'margin-top:0' }, 'Also at this desk in Chapters IX–XII'),
          st.also.map(a => h('div', {}, KTU.linkTerms(h('p', {}, h('a', { href: '#chapters/' + a.ch }, 'Ch. ' + ROMAN[a.ch]), ' · ', a.text)), h('p', { class: 'row' }, KTU.vchips(a.verses))))) : null,
        h('h4', {}, 'Verses for this desk'),
        KTU.verseList(st.verses),
        i === stops.length - 1 ? h('p', { class: 'next' },
          h('a', { class: 'btn primary', href: '#fraud-lab' }, 'Now try to steal it', KTU.icon('arrow')),
          h('a', { class: 'btn', href: '#processes' }, 'Step through the procedures')) :
          h('p', { class: 'next' }, h('button', { class: 'btn', type: 'button', onclick: () => jump(i + 1) }, 'Send the file to desk ' + (i + 2) + ': ' + STAGE[stops[i + 1].stage].en, KTU.icon('arrow'))));
    });
    panels.append(...panelEls);
    KTU.reveal(panelEls);

    const reached = new Set();
    const sent = new Set();
    const ui = part(route, { stage: 0 }, (el, st) => {
      const fresh = !reached.has(st.stage);
      reached.add(st.stage);
      if (!sent.has(st.stage)) { sent.add(st.stage); KTU.phEv('trail_stage', { stage: stops[st.stage].stage }); }
      cord.firstChild.style.transform = `scaleY(${st.stage / (stops.length - 1)})`;
      panelEls.forEach((p, i) => p.classList.toggle('cur', i === st.stage));
      KTU.fill(deskList, ...stops.map((x, i) => h('li', {},
        h('button', {
          class: 'desk' + (reached.has(i) && i !== st.stage ? ' done' : ''), type: 'button', 'data-k': 'desk-' + i,
          'aria-current': i === st.stage ? 'step' : null,
          onclick: () => jump(i),
        }, h('span', { class: 'dot num', 'aria-hidden': 'true' }, i + 1),
          h('span', { style: 'min-width:0' }, h('span', { class: 'dn' }, STAGE[x.stage].en), h('span', { class: 'dr' }, roles[x.role].name))))));
      const showAll = KTU.reduced();
      KTU.fill(stampsBox, ...stops.map((x, i) => {
        const on = i <= st.stage || showAll;
        return h('span', { class: 'stamp' + (on ? '' : ' off') + (on && fresh && i === st.stage && !showAll ? ' slam' : ''), 'aria-hidden': 'true' },
          STAGE[x.stage].verb, h('small', {}, 'Ch. ' + ROMAN[x.ch]));
      }));
      fileStatus.textContent = 'The file is stamped: ' + stops.slice(0, st.stage + 1).map(x => STAGE[x.stage].verb).join(', ') + '.';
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
