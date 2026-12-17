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
  const LEVEL = {
    direct: { cls: 'ok', short: 'Directly addressed', long: 'Directly addressed in the selected chapters: a control the text states is aimed at this kind of act.' },
    inferred: { cls: 'info', short: 'Inferred', long: 'Inferred: the text states the control; linking it to this method is our reading.' },
    none: { cls: 'bad', short: 'Not established', long: 'Not explicitly established in the selected chapters.' },
  };

  KTV['fraud-lab'] = function (root, arg) {
    const F = KT.frauds, C = KT.controls, roles = KTU.IDX.role(), ctlById = KTU.IDX.control(), terms = KTU.IDX.term(), RISK = KT.risks;
    const MAPPED = C.filter(c => c.catches.length), GENERAL = C.filter(c => !c.catches.length);
    const COV = KTE.coverage(F, C);
    const parse = a => { const n = Number(a || ''); return Number.isInteger(n) && n >= 1 && n <= F.length ? n : 1; };
    const SCEN = [
      { k: 'all', label: 'All controls', ids: MAPPED.map(c => c.id), note: 'Every mapped control in Chapters V–XII.' },
      { k: 'pilot', label: 'Chapters V–VIII only', ids: MAPPED.filter(c => c.ch <= 8).map(c => c.id), note: 'The original pilot: before Chapters IX–XII add inspection, reporting, joint custody, rotation and gem intake.' },
      { k: 'noreview', label: 'No review desk', ids: MAPPED.filter(c => c.stage !== 'reviewed').map(c => c.id), note: 'Only controls at collection, storage and recording: no audit, inquiry, proclamation or informers.' },
      { k: 'none', label: 'No controls', ids: [], note: 'Every method slips through: the baseline.' },
    ];
    const sameSet = (a, ids) => a.size === ids.length && ids.every(i => a.has(i));
    const scenOf = on => (SCEN.find(x => sameSet(on, x.ids)) || { k: 'custom' }).k;
    let lastN = null, prevBars = null, changeNote = '';

    root.append(
      KTU.vhead('h2', 'युक्तापहृतस्य प्रत्यानयनम्', 'KA 2.8', 'Fraud Lab', true),
      h('p', { class: 'lede' }, 'Chapter VIII lists forty ways an officer can embezzle. Pick one, run a payment of 100 paṇas through the four desks, then switch controls off and watch what slips through. Each method carries four labelled layers: what the text says, our interpretation, a modern comparison and a modern recommendation.'));

    const scen = h('section', { class: 'card scen', 'aria-label': 'Scenario and coverage' });
    const methodsCard = h('section', { class: 'card', 'aria-labelledby': 'm-h' });
    const ctlCard = h('section', { class: 'card', 'aria-labelledby': 'c-h' });
    const right = h('div', { class: 'stack', style: 'min-width:0' });
    const status = h('p', { class: 'sr', role: 'status' });
    root.append(scen, h('div', { class: 'lab' }, h('div', { class: 'left' }, methodsCard, ctlCard), right), status);

    const select = n => { changeNote = ''; history.replaceState(null, '', '#fraud-lab/' + n); ui.set({ n }); KTU.closePop(); };
    const toggle = (id, val) => {
      const st = ui.get();
      const on = new Set(st.on); const was = KTE.slipped(F, C, st.on);
      val ? on.add(id) : on.delete(id);
      const now = KTE.slipped(F, C, on);
      const newly = now.filter(n => !was.includes(n)), saved = was.filter(n => !now.includes(n));
      const c = ctlById[id];
      changeNote = `${id} ${val ? 'switched on' : 'switched off'}. ` + (newly.length ? `Now slipping through: ${newly.join(', ')}.` : saved.length ? `Now caught: ${saved.join(', ')}.` : `No method changes outcome: ${c.catches.length ? 'every method it covers is ' + (val ? 'already caught earlier or elsewhere.' : 'still caught by another control.') : ''}`);
      ui.set({ on }); KTU.phEv('controls_changed', { on: on.size });
    };

    const ui = part(root, { n: parse(arg), on: new Set(MAPPED.map(c => c.id)), risk: 'all', slipOnly: false }, (el, st, set) => {
      const f = F[st.n - 1];
      const r = KTE.simulate(f, C, st.on);
      const slippedList = KTE.slipped(F, C, st.on);
      const slipSet = new Set(slippedList);
      const caughtN = F.length - slippedList.length;
      const slam = KTU.reduced() ? '' : ' slam';
      const sk = scenOf(st.on);

      // ---- Scenario bar ----
      const circ = 2 * Math.PI * 28;
      const base = SCEN.find(x => x.k === 'all');
      const allSlip = KTE.slipped(F, C, new Set(base.ids)).length;
      KTU.fill(scen, 
        h('div', { style: 'min-width:0' },
          h('h3', { style: 'margin:0' }, 'Scenario'),
          h('div', { class: 'chips', role: 'group', 'aria-label': 'Control scenarios' },
            SCEN.map(x => h('button', { class: 'chip', type: 'button', 'data-k': 'scen-' + x.k, 'aria-pressed': String(sk === x.k), onclick: () => { changeNote = x.label + ': ' + x.note; set({ on: new Set(x.ids) }); KTU.phEv('scenario', { k: x.k }); } }, x.label)),
            sk === 'custom' ? h('span', { class: 'badge acc' }, 'Custom set') : null),
          h('p', { class: 'small muted', 'aria-live': 'polite', style: 'margin:.3rem 0 0' }, changeNote || (SCEN.find(x => x.k === sk) || { note: 'Your own selection of controls.' }).note),
          (() => {
            const single = Object.values(KTE.depth(F, C, st.on)).filter(d => d === 1).length;
            const singleAll = Object.values(KTE.depth(F, C, new Set(base.ids))).filter(d => d === 1).length;
            return h('p', { class: 'small', style: 'margin:.2rem 0 0' },
              h('b', { class: 'num' }, single), ` method${single === 1 ? '' : 's'} held by a single control`,
              sk !== 'all' ? [' (', singleAll, ' with all controls); ', h('b', { class: 'num' }, `${slippedList.length - allSlip >= 0 ? '+' : ''}${slippedList.length - allSlip}`), ' slipping through against all controls.'] : '.');
          })()),
        h('div', { class: 'meter', role: 'img', 'aria-label': `${caughtN} of 40 methods caught` },
          h('span', { html: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="trk" cx="32" cy="32" r="28"/><circle class="val" cx="32" cy="32" r="28" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - caughtN / 40)}"/></svg>` }),
          h('span', { class: 'big num' }, caughtN, h('small', {}, ' / 40 caught'))));

      // ---- Method list ----
      const riskKeys = Object.keys(RISK);
      const shown = F.filter(x => (st.risk === 'all' || x.risk === st.risk) && (!st.slipOnly || slipSet.has(x.n)));
      KTU.fill(methodsCard, 
        h('h3', { id: 'm-h', style: 'margin:0' }, 'The forty methods'),
        h('p', { class: 'small muted', style: 'margin:.2rem 0' }, 'Numbered as KA 2.8.21 lists them. Grouped by risk category (our classification).'),
        h('div', { class: 'chips', role: 'group', 'aria-label': 'Filter by risk category' },
          h('button', { class: 'chip', type: 'button', 'data-k': 'risk-all', 'aria-pressed': String(st.risk === 'all'), onclick: () => set({ risk: 'all' }) }, 'All ', h('span', { class: 'n' }, F.length)),
          riskKeys.map(k => h('button', { class: 'chip', type: 'button', 'data-k': 'risk-' + k, 'aria-pressed': String(st.risk === k), onclick: () => set({ risk: k }) }, RISK[k], ' ', h('span', { class: 'n' }, F.filter(x => x.risk === k).length)))),
        h('label', { class: 'ctl', style: 'min-height:40px' }, h('input', { type: 'checkbox', class: 'switch', role: 'switch', 'data-k': 'slip-only', checked: st.slipOnly, onchange: e => set({ slipOnly: e.target.checked }) }), h('span', {}, 'Only methods slipping through now ', h('b', { class: 'num' }, `(${slippedList.length})`))),
        h('div', { class: 'mgrid', role: 'group', 'aria-label': 'Methods' },
          shown.length ? shown.map(x => h('button', {
            class: 'mcard' + (slipSet.has(x.n) ? ' slip' : ''), type: 'button', 'data-k': 'm-' + x.n, 'aria-pressed': String(x.n === st.n),
            onclick: () => select(x.n),
          }, h('b', { class: 'num' }, x.n), h('span', { style: 'min-width:0' }, x.desc), h('span', { class: 'st', title: slipSet.has(x.n) ? 'slips through' : 'caught' }, h('span', { class: 'sr' }, slipSet.has(x.n) ? 'slips through' : 'caught'))))
            : h('p', { class: 'empty' }, 'No method in this filter slips through. ', h('button', { class: 'btn small', type: 'button', onclick: () => set({ slipOnly: false, risk: 'all' }) }, 'Show all forty'))));

      // ---- Controls ----
      const hot = new Set(COV[f.n]);
      KTU.fill(ctlCard, 
        h('h3', { id: 'c-h', style: 'margin:0' }, 'Controls in force'),
        h('p', { class: 'small muted', style: 'margin:.2rem 0 .4rem' }, `${st.on.size} of ${MAPPED.length} on. Highlighted: controls that can catch method ${f.n}.`),
        KTE.STAGES.map(sg => {
          const list = MAPPED.filter(c => c.stage === sg);
          return h('div', { class: 'ctl-group', role: 'group', 'aria-label': STAGE[sg].en + ' desk controls' },
            h('h4', {}, STAGE[sg].en, ' desk'),
            list.map(c => h('label', { class: 'ctl' + (hot.has(c.id) ? ' hot' : '') },
              h('input', { type: 'checkbox', class: 'switch', role: 'switch', 'data-k': 'ctl-' + c.id, checked: st.on.has(c.id), onchange: e => toggle(c.id, e.target.checked) }),
              h('span', { style: 'min-width:0' }, h('span', { class: 'cid' }, c.id), ' ', c.name, ' ', h('span', { class: 'cch' }, '· Ch. ' + KTU.ROMAN[c.ch] + (c.type === 'prevent' ? ' · preventive' : ' · detective'))))));
        }),
        h('details', {}, h('summary', { class: 'small', style: 'cursor:pointer;padding:.4rem 0' }, `${GENERAL.length} general deterrents (no switch)`),
          h('p', { class: 'small muted' }, 'These controls from Chapters VII–VIII discourage fraud in general but are not mapped to any one method, so switching them would change nothing in the simulation. They are listed, not simulated.'),
          h('ul', { class: 'small' }, GENERAL.map(c => h('li', {}, h('b', {}, c.id), ' ', c.name, ' ', h('span', { class: 'row', style: 'display:inline-flex' }, KTU.vchips(c.verses)))))));

      // ---- The run: four desks ----
      const pct = v => Math.max(4, v / 120 * 100);
      const desks = h('div', { class: 'desks' }, r.ledger.map((x, i) => {
        const hit = r.caught && r.caught.stage === x.stage;
        const div = x.book !== x.truth || !!x.note;
        const before = KTE.STAGES.indexOf(x.stage) < KTE.STAGES.indexOf(f.stage);
        const after = r.caught && KTE.STAGES.indexOf(x.stage) > KTE.STAGES.indexOf(r.caught.stage);
        return h('div', { class: 'dk' + (hit ? ' hit' : '') + (div ? ' div' : '') + (after ? ' dead' : '') },
          hit ? h('span', { class: 'stamp jade flag' + slam }, 'Flagged') : null,
          h('span', { class: 'dkn' }, `${i + 1}. ${STAGE[x.stage].en}`),
          h('span', { class: 'dkr' }, STAGE[x.stage].desk),
          h('span', { class: 'bars', 'aria-hidden': 'true' },
            h('i', { class: 't', style: `height:${pct(prevBars ? prevBars[i][0] : x.truth)}%`, 'data-h': pct(x.truth) }),
            h('i', { class: 'b', style: `height:${pct(prevBars ? prevBars[i][1] : x.book)}%`, 'data-h': pct(x.book) })),
          h('span', { class: 'vals num' }, `${x.truth} / ${x.book}`),
          h('span', { class: 'dkr' }, x.note || (before ? 'before the fraud' : div ? 'books differ' : 'books agree')));
      }));
      prevBars = r.ledger.map(x => [x.truth, x.book]);
      requestAnimationFrame(() => requestAnimationFrame(() => desks.querySelectorAll('.bars i').forEach(b => { b.style.height = b.dataset.h + '%'; })));

      const rows = r.ledger.map((x, i) => h('tr', { class: (x.book !== x.truth || x.note ? 'diverge' : '') + (r.caught && r.caught.stage === x.stage ? ' flag' : '') },
        h('th', { scope: 'row' }, `${i + 1}. ${STAGE[x.stage].en}`, h('small', {}, STAGE[x.stage].desk)),
        h('td', { class: 'n truth' }, x.truth), h('td', { class: 'n book' }, x.book), h('td', {}, x.note || (x.book !== x.truth ? 'differs by ' + Math.abs(x.book - x.truth) : '—'))));
      const table = h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Table (scrolls sideways on small screens)' }, h('table', { class: 'statement' },
        h('caption', {}, 'Statement of one payment. Figures are a sample of 100 paṇas; the text gives no totals.'),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Desk'), h('th', { scope: 'col' }, 'What happened'), h('th', { scope: 'col' }, 'What the books say'), h('th', { scope: 'col' }, 'Note'))),
        h('tbody', {}, rows)));

      const ctl = r.caught ? ctlById[r.caught.control] : null;
      const verdict = ctl
        ? h('div', { class: 'verdict' }, h('span', { class: 'stamp jade' + slam }, 'Flagged', h('small', {}, STAGE[r.caught.stage].en)),
            h('p', {}, h('b', {}, `Caught at the ${STAGE[r.caught.stage].en.toLowerCase()} desk`), ` by ${ctl.id}: ${ctl.name}.`, r.backups.length ? ` Back-up: ${r.backups.join(', ')} would also catch it later.` : ' No other control in force would catch it: a single point of failure.'))
        : h('div', { class: 'verdict missed' }, h('span', { class: 'stamp red' + slam }, 'Missed'),
            h('p', {}, h('b', {}, 'Missed. '), COV[f.n].length ? `No control now in force catches this method. Switch on ${COV[f.n].join(' or ')} to catch it.` : 'No control in these chapters is set against it.'));
      status.textContent = `Method ${f.n}. ` + (ctl ? `Caught at the ${STAGE[r.caught.stage].en.toLowerCase()} desk by ${ctl.id}.` : 'Missed: no control in force catches it.') + ` ${slippedList.length} of 40 slip through.`;

      const lv = LEVEL[f.level] || LEVEL.inferred;
      const head = h('section', { class: 'card run', 'aria-labelledby': 'run-h' },
        h('label', { class: 'field', style: 'max-width:34rem;margin-bottom:1rem' }, 'Choose a method',
          (() => { const sel = h('select', { 'data-k': 'msel' }, Object.keys(RISK).map(k => h('optgroup', { label: RISK[k] }, F.filter(x => x.risk === k).map(x => h('option', { value: String(x.n), selected: x.n === f.n }, `${x.n}. ${x.desc}${slipSet.has(x.n) ? ' (slips through)' : ''}`))))); sel.addEventListener('change', () => select(Number(sel.value))); return sel; })()),
        h('p', { class: 'eyebrow' }, `Method ${f.n} of 40 · `, RISK[f.risk]),
        h('h3', { id: 'run-h', style: 'margin:.3rem 0 .2rem;font-size:1.5rem' }, f.desc),
        h('p', { class: 'sa', lang: 'sa-Latn', style: 'margin:0 0 .6rem;font-size:1.05rem' }, f.iast),
        h('p', { class: 'row' },
          h('span', { class: 'badge mute' }, 'Stage: ' + STAGE[f.stage].en),
          h('span', { class: 'badge mute' }, 'Text group: ' + f.category),
          h('span', { class: 'badge ' + lv.cls }, 'Historical coverage: ' + lv.short)),
        h('p', { class: 'small muted' }, EFFECT[f.effect]),
        h('p', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--truth)' }), 'what happened'), h('span', {}, h('i', { style: 'background:var(--book)' }), 'what the books say'), h('span', {}, h('i', { style: 'background:var(--bad)' }), 'books split from the truth')),
        desks, verdict, table,
        h('p', { class: 'next', style: 'margin-top:1rem' },
          h('button', { class: 'btn small', type: 'button', disabled: f.n <= 1, onclick: () => select(f.n - 1) }, '← Method ' + (f.n - 1 || '')),
          h('button', { class: 'btn small', type: 'button', disabled: f.n >= 40, onclick: () => select(f.n + 1) }, 'Method ' + (f.n < 40 ? f.n + 1 : '') + ' →')));

      // ---- Four labelled layers ----
      const layers = h('section', { class: 'card', 'aria-labelledby': 'an-h' },
        h('h3', { id: 'an-h', style: 'margin-top:0' }, 'Reading method ' + f.n),
        h('div', { class: 'layer text' }, h('p', { class: 'lt' }, KTU.icon('leaf'), 'What the Arthaśāstra says'),
          h('p', {}, 'KA 2.8.21 lists, as method ', f.n, ': ', h('i', { class: 'sa', lang: 'sa-Latn' }, f.iast), ', “', f.desc.toLowerCase(), '”. The text names the method; it does not describe how it is done.'),
          KTU.verseCard('KA 2.8.21')),
        h('div', { class: 'layer interp' }, h('p', { class: 'lt' }, KTU.icon('eye'), 'Our interpretation'),
          KTU.linkTerms(h('p', {}, f.mech)),
          h('dl', { class: 'kv' }, h('dt', {}, 'Stage'), h('dd', {}, STAGE[f.stage].en + ' (' + STAGE[f.stage].desk + ')'), h('dt', {}, 'Effect on the books'), h('dd', {}, EFFECT[f.effect]), h('dt', {}, 'Risk category'), h('dd', {}, RISK[f.risk])),
          h('p', {}, KTU.readingLabel(f.verses))),
        h('div', { class: 'layer modern' }, h('p', { class: 'lt' }, KTU.icon('compare'), 'Modern comparison'),
          h('p', {}, f.modern),
          h('dl', { class: 'kv' },
            h('dt', {}, 'Vulnerable process'), h('dd', {}, f.proc),
            h('dt', {}, 'Control weakness'), h('dd', {}, f.weak),
            h('dt', {}, 'Against modern internal-control principles'), h('dd', {}, KTU.linkTerms(h('span', {}, f.principle)))),
          h('p', { class: 'small muted' }, 'A comparison to help a modern reader; it does not claim Kauṭilya described these controls.')),
        h('div', { class: 'layer rec' }, h('p', { class: 'lt' }, KTU.icon('shield'), 'Modern control recommendation'), h('p', {}, f.rec)),
        h('div', { class: 'layer ' + (f.level === 'none' ? 'gap' : 'text') }, h('p', { class: 'lt' }, KTU.icon(f.level === 'none' ? 'gap' : 'shield'), 'Historical control coverage'),
          h('p', {}, h('b', {}, f.level === 'none' ? 'Historical control coverage: Not explicitly established in the selected chapters.' : lv.long)),
          KTU.linkTerms(h('p', {}, f.hist))));

      // ---- What if: every control that can catch this method ----
      const listed = C.filter(c => c.catches.includes(f.n));
      const whatif = h('section', { class: 'card', 'aria-labelledby': 'wi-h' },
        h('h3', { id: 'wi-h', style: 'margin-top:0' }, 'Controls mapped to method ' + f.n),
        h('p', { class: 'small muted' }, 'For each control: what it is, who owns it, where it sits, and what happens to this method if you change it. The mapping is our reading.'),
        listed.length ? h('div', { class: 'whatif' }, listed.map(c => {
          const elig = KTE.eligible(c, f), isOn = st.on.has(c.id);
          const alt = new Set(st.on); isOn ? alt.delete(c.id) : alt.add(c.id);
          const r2 = KTE.simulate(f, C, alt);
          const eff = !elig ? 'Sits before the stage of this method, so it cannot catch it.'
            : isOn ? (r2.caught ? `If off: still caught by ${r2.caught.control} at ${STAGE[r2.caught.stage].en.toLowerCase()}.` : 'If off: the method slips through.')
              : (r2.caught && r2.caught.control === c.id ? `If on: it would catch the method at ${STAGE[c.stage].en.toLowerCase()}.` : `If on: ${r2.caught ? r2.caught.control + ' still catches it first.' : 'no change.'}`);
          const owner = roles[c.owner], ot = owner && owner.term ? terms[owner.term] : null;
          return h('div', { class: 'wi' + (r.caught && r.caught.control === c.id ? ' first' : '') + (isOn ? '' : ' off') },
            h('span', { class: 'badge ' + (isOn ? 'ok' : 'mute') }, isOn ? 'On' : 'Off'),
            h('div', { class: 't' },
              h('b', {}, c.id), ' ', c.name,
              h('span', { class: 'muted small', style: 'display:block' }, (c.type === 'prevent' ? 'Preventive' : 'Detective'), ' · owner: ', owner ? owner.name : c.owner, ot ? [' (', h('i', { class: 'sa' }, ot.iast), ')'] : null, ' · ', STAGE[c.stage].en, ' desk · Ch. ', KTU.ROMAN[c.ch], ' · ', c.coso),
              h('details', {}, h('summary', { class: 'small', style: 'cursor:pointer' }, 'Why it is mapped, and its limits'),
                h('p', { class: 'small' }, h('b', {}, 'Why: '), c.why), h('p', { class: 'small' }, h('b', {}, 'Limits: '), c.limits),
                c.modern ? h('p', { class: 'small muted' }, h('b', {}, 'Modern comparison: '), c.modern) : null,
                h('p', { class: 'row' }, KTU.readingLabel(), KTU.vchips(c.verses)))),
            h('div', { class: 'eff' }, eff, elig ? h('button', { class: 'btn small', type: 'button', style: 'margin-top:.35rem', 'data-k': 'wi-' + c.id, onclick: () => toggle(c.id, !isOn) }, isOn ? 'Switch off' : 'Switch on') : null));
        })) : h('p', { class: 'empty' }, 'No control in these chapters is mapped to this method.'));

      // ---- Coverage of all forty ----
      const dep = KTE.depth(F, C, st.on);
      const buckets = [0, 1, 2, 3, 4].map(d => F.filter(x => (d < 4 ? dep[x.n] === d : dep[x.n] >= 4)).length);
      const maxB = Math.max(1, ...buckets);
      const cov = h('section', { class: 'card', 'aria-labelledby': 'cov-h' },
        h('h3', { id: 'cov-h', style: 'margin-top:0' }, 'Coverage of all forty methods'),
        h('p', {}, 'With these controls, ', h('b', { class: 'num' }, `${slippedList.length} of 40`), ' methods slip through.', slippedList.length ? ' Red squares are the gaps.' : ''),
        h('div', { class: 'dots', role: 'group', 'aria-label': 'All forty methods: green is caught, red slips through' },
          F.map(x => {
            const b = h('button', { type: 'button', class: slipSet.has(x.n) ? 'slip' : '', 'data-k': 'd-' + x.n, 'aria-pressed': String(x.n === st.n), 'aria-label': `Method ${x.n}: ${x.desc}, ${slipSet.has(x.n) ? 'slips through' : 'caught by ' + dep[x.n] + ' control' + (dep[x.n] === 1 ? '' : 's')}`, onclick: () => select(x.n) }, x.n);
            KTU.tip(b, `${x.n}. ${x.desc} · ${dep[x.n]} control${dep[x.n] === 1 ? '' : 's'} in force`);
            return b;
          })),
        h('p', { class: 'legend' }, h('span', {}, h('i', { style: 'background:var(--ok)' }), 'caught'), h('span', {}, h('i', { style: 'background:var(--bad)' }), 'slips through')),
        h('div', { class: 'cols', style: 'grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));margin-top:1rem' },
          h('div', {}, h('h4', { style: 'margin-top:0' }, 'Depth of defence'),
            h('p', { class: 'small muted' }, 'How many controls in force could catch each method. One means a single point of failure.'),
            h('div', { class: 'rank' }, buckets.map((b, d) => h('div', { class: 'rr' }, h('span', { class: 'num' }, d < 4 ? d + (d === 1 ? ' control' : ' controls') : '4 or more'), h('span', { class: 'b' }, h('i', { style: `width:${b / maxB * 100}%;${d === 0 ? 'background:var(--bad)' : d === 1 ? 'background:var(--accent-2)' : ''}` })), h('span', { class: 'num' }, b))))),
          h('div', {}, h('h4', { style: 'margin-top:0' }, 'By risk category'),
            h('div', { class: 'rank' }, Object.keys(RISK).map(k => { const all = F.filter(x => x.risk === k), ok = all.filter(x => !slipSet.has(x.n)).length; return h('div', { class: 'rr', style: 'grid-template-columns:minmax(0,9rem) minmax(0,1fr) 2.4rem' }, h('span', { class: 'small' }, RISK[k]), h('span', { class: 'b' }, h('i', { style: `width:${ok / all.length * 100}%` })), h('span', { class: 'num small' }, ok + '/' + all.length)); })))));

      // ---- Control → method summary ----
      const sole = {}; F.forEach(x => { if (COV[x.n].length === 1) sole[COV[x.n][0]] = (sole[COV[x.n][0]] || 0) + 1; });
      const reach = MAPPED.map(c => ({ c, n: F.filter(x => KTE.eligible(c, x)).length })).sort((a, b) => b.n - a.n || (a.c.id < b.c.id ? -1 : 1));
      const maxR = Math.max(...reach.map(x => x.n));
      const matrix = h('table', { class: 'matrix' },
        h('caption', { class: 'sr' }, 'Methods (rows) against controls (columns). A filled cell means the control can catch the method.'),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, h('span', {}, 'Method')), MAPPED.map(c => h('th', { scope: 'col', class: st.on.has(c.id) ? '' : 'muted' }, h('span', {}, c.id))))),
        h('tbody', {}, F.map(x => h('tr', { class: x.n === st.n ? 'sel' : '' }, h('th', { scope: 'row', class: 'num' }, x.n),
          MAPPED.map(c => {
            if (!KTE.eligible(c, x)) return h('td', {});
            return h('td', { class: 'c' + (st.on.has(c.id) ? '' : ' off') }, h('button', { type: 'button', 'aria-label': `Method ${x.n} by ${c.id}${st.on.has(c.id) ? '' : ' (off)'}`, onclick: () => select(x.n) }));
          })))));
      const summary = h('section', { class: 'card', 'aria-labelledby': 'sum-h' },
        h('h3', { id: 'sum-h', style: 'margin-top:0' }, 'Control-to-method summary'),
        h('p', { class: 'small muted' }, 'How many of the forty methods each control can reach, and for how many it is the only control in the eight chapters (sole cover).'),
        h('div', { class: 'rank' }, reach.map(({ c, n }) => h('div', { class: 'rr' + (st.on.has(c.id) ? '' : ' off'), style: 'grid-template-columns:3.4rem minmax(0,1fr) 4.6rem' },
          h('b', { class: 'num' }, c.id), h('span', { class: 'b', title: c.name }, h('i', { style: `width:${n / maxR * 100}%` })), h('span', { class: 'num small' }, n + (sole[c.id] ? ` · ${sole[c.id]} sole` : ''))))),
        h('details', { style: 'margin-top:1rem' }, h('summary', { class: 'btn small' }, 'Show the full matrix'),
          h('p', { class: 'small muted' }, 'Rows are methods, columns controls. Pale cells are controls now switched off. Select a cell to open that method.'),
          h('div', { class: 'matrix-wrap', tabindex: '0', role: 'region', 'aria-label': 'Control matrix (scrolls)' }, matrix)));

      KTU.fill(right, head, layers, whatif, cov, summary);
      if (lastN !== f.n) {
        lastN = f.n; KTU.phEv('fraud_tried', { n: f.n, caught: !!ctl });
      }
      document.title = `Method ${f.n} · Fraud Lab · Kautilya's Treasury`;
    });

    return { route(a) { ui.set({ n: parse(a) }); } };
  };
})();
