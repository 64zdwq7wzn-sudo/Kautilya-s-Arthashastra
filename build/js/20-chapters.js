// Chapters: one page per chapter (V–XII) with overview, key ideas, roles, records, procedures, rules, controls,
// terms and every cited verse; Chapters IX–XII add a small working tool where an interaction helps.
(function () {
  const { h, part, ROMAN, STAGE } = KTU;
  const NEW = new Set([9, 10, 11, 12]);
  const TYPE = { require: 'Must', forbid: 'Must not', permit: 'May', penalise: 'Penalty' };
  const vch = id => KTU.chOf(id);

  // ---------- Chapter IX: who is consuming the revenue? ----------
  function toolIX() {
    const box = h('div', { class: 'tool stack' });
    const out = h('div', { 'aria-live': 'polite' });
    const inc = h('input', { type: 'range', min: 0, max: 200, step: 5, value: 60, id: 't9-inc', 'data-k': 't9-inc' });
    const exp = h('input', { type: 'range', min: 0, max: 200, step: 5, value: 110, id: 't9-exp', 'data-k': 't9-exp' });
    const oi = h('output', { for: 't9-inc', class: 'num' }), oe = h('output', { for: 't9-exp', class: 'num' });
    const render = () => {
      const i = Number(inc.value), e = Number(exp.value);
      oi.textContent = i + ' paṇas'; oe.textContent = e + ' paṇas';
      const consumes = e > i;
      KTU.fill(out, h('div', { class: 'verdicts' },
        h('div', { class: 'v ' + (consumes ? 'badv' : 'good') },
          h('h4', {}, 'The teachers’ rule (KA 2.9.10–11)'),
          h('p', {}, consumes ? 'Small income, large expenditure: “he consumes”.' : 'Expenditure within income: “he does not consume”.'),
          h('p', { class: 'row' }, KTU.vchips(['KA 2.9.10', 'KA 2.9.11']))),
        h('div', { class: 'v' },
          h('h4', {}, 'Kauṭilya (KA 2.9.12)'),
          h('p', {}, '“Only through spies would this be ascertained.” The ratio proves nothing either way: ', consumes ? 'the officer may be honest and unlucky.' : 'an officer can steal and still spend within his income.'),
          h('p', { class: 'row' }, KTU.vchips(['KA 2.9.12'])))),
        h('div', { class: 'layer modern' }, h('p', { class: 'lt' }, KTU.icon('compare'), 'Modern comparison (ours)'),
          h('p', {}, 'The teachers’ rule works like analytical review in audit: a ratio that flags where to look. Kauṭilya’s answer is that a flag is not evidence, which is why modern audit follows an anomaly with substantive testing.')));
    };
    inc.addEventListener('input', render); exp.addEventListener('input', render);

    const WAYS = [
      { k: 'loss', label: 'He causes loss of revenue', whom: 'the property of the king', v: ['KA 2.9.13', 'KA 2.9.14'], then: 'If the loss came from ignorance or other causes, he pays it back, suitably multiplied (Kangle; Shamasastry: he makes good the loss).', modern: 'A negligent or unexplained loss written off: recover it and find the cause.' },
      { k: 'double', label: 'He procures double the revenue', whom: 'the countryside', v: ['KA 2.9.15', 'KA 2.9.16'], then: 'If he brings the whole of it to the king: a warning for a minor offence, punishment by the offence for a major one.', modern: 'Over-collection: a target met by squeezing taxpayers. The state gains now and the tax base pays.' },
      { k: 'exp', label: 'He passes revenue off as expenditure', whom: 'the works of men', v: ['KA 2.9.17', 'KA 2.9.18'], then: 'Punished by the offence for loss of days of work, the price of goods and the wages of men.', modern: 'Receipts hidden as costs: wages, materials or days of work claimed that were not spent.' },
    ];
    const waysOut = h('div', { 'aria-live': 'polite' });
    const waysBtns = h('div', { class: 'chips', role: 'group', 'aria-label': 'Three ways of consuming revenue' });
    const pickWay = k => {
      waysBtns.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.w === k)));
      const w = WAYS.find(x => x.k === k);
      KTU.fill(waysOut, h('div', { class: 'outcome' },
        h('p', {}, h('b', {}, w.label + ': '), 'he “consumes ', w.whom, '”.'),
        h('p', {}, w.then),
        h('p', { class: 'row' }, KTU.vchips(w.v)),
        h('p', { class: 'muted small' }, h('b', {}, 'Modern comparison (ours): '), w.modern)));
    };
    waysBtns.append(...WAYS.map(w => h('button', { class: 'chip', type: 'button', 'data-w': w.k, 'aria-pressed': 'false', onclick: () => pickWay(w.k) }, w.label)));

    const T = KTU.IDX.term();
    const spenders = [['mulahara', ['KA 2.9.21']], ['tadatvika', ['KA 2.9.22']], ['kadarya', ['KA 2.9.23', 'KA 2.9.24']]].filter(([id]) => T[id]);
    box.append(
      h('h3', {}, 'Tool: the teachers’ rule against Kauṭilya'),
      h('p', { class: 'muted' }, 'Set an officer’s income and expenditure. The teachers judge by the ratio; Kauṭilya does not.'),
      h('div', { class: 'tool cols2' },
        h('div', { class: 'slider' }, h('div', { class: 'top-row' }, h('label', { for: 't9-inc' }, 'Officer’s income'), oi), inc),
        h('div', { class: 'slider' }, h('div', { class: 'top-row' }, h('label', { for: 't9-exp' }, 'Officer’s expenditure'), oe), exp)),
      out,
      h('h3', {}, 'Tool: three ways to consume revenue'),
      h('p', { class: 'muted' }, 'Choose what the officer did to see whom it harms and what follows.'),
      waysBtns, waysOut,
      h('h3', {}, 'Three kinds of spender to keep in check (KA 2.9.20)'),
      h('div', { class: 'orgchart' }, spenders.map(([id, v]) => h('div', { class: 'o' }, h('b', {}, T[id].en), KTU.termBtn(T[id]), h('p', {}, T[id].def), h('p', { class: 'row' }, KTU.vchips(v))))));
    render(); pickWay('loss');
    return box;
  }

  // ---------- Chapter X: decrees and the qualities of a written order ----------
  function toolX() {
    const D = KT.tools.decrees, EX = KT.tools.excellences, DF = KT.tools.defects, T = KTU.IDX.term();
    const rec = KTU.IDX.record().lekha;
    const box = h('div', { class: 'tool stack' });
    const dOut = h('div', { 'aria-live': 'polite' });
    const dGrid = h('div', { class: 'dtypes', role: 'group', 'aria-label': 'Kinds of edict' });
    const pick = i => {
      dGrid.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      const [iast, en, desc, v, term] = D[i];
      KTU.fill(dOut, h('div', { class: 'outcome' }, h('p', {}, h('i', { class: 'sa' }, iast), ' · ', h('b', {}, en), term && T[term] ? [' · ', KTU.termBtn(T[term])] : null), h('p', {}, desc), h('p', { class: 'row' }, KTU.vchips([v]))));
    };
    dGrid.append(...D.map((d, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(i) }, h('i', {}, d[0]), h('span', {}, d[1]))));

    const exBoxes = EX.map(([id, en, v]) => h('input', { type: 'checkbox', checked: true, value: id }));
    const dfBoxes = DF.map(([id, en, v]) => h('input', { type: 'checkbox', value: id }));
    const edict = h('div', { class: 'edict', 'aria-hidden': 'true' });
    const verdict = h('div', { 'aria-live': 'polite' });
    const draw = () => {
      const lost = EX.filter((x, i) => !exBoxes[i].checked), found = DF.filter((x, i) => dfBoxes[i].checked);
      edict.classList.toggle('akanti', found.some(x => x[0] === 'akanti'));
      KTU.fill(edict, ...rec.fields.map((f, i) => h('p', { class: found.length && i === 4 ? 'chg' : '' }, '[', f, ']')));
      KTU.fill(verdict, 
        h('div', { class: 'exc', 'aria-label': 'Excellences' }, EX.map((x, i) => h('span', { class: exBoxes[i].checked ? '' : 'lost' }, x[1]))),
        h('p', { style: 'margin-top:.6rem' }, h('b', {}, `${6 - lost.length} of 6 excellences, ${found.length} of 5 defects. `),
          !lost.length && !found.length ? 'The order reads as the text wants it.' : 'Send it back to the scribe: ' + [...lost.map(x => 'restore ' + x[1].toLowerCase()), ...found.map(x => 'remove ' + x[1].toLowerCase())].join('; ') + '.'),
        h('p', {}, KTU.readingLabel(['KA 2.10.6', 'KA 2.10.57']), ' ', h('span', { class: 'muted small' }, 'The text lists the excellences and defects; it sets no pass mark.')));
    };
    [...exBoxes, ...dfBoxes].forEach(b => b.addEventListener('change', draw));
    const lab = (b, [id, en, v]) => h('label', {}, b, h('span', {}, h('b', {}, en), ' · ', h('i', { class: 'sa' }, T[id] ? T[id].iast : id), ' ', h('span', { class: 'muted small num' }, v)));
    box.append(
      h('h3', {}, 'Tool: the kinds of edict'),
      h('p', { class: 'muted' }, 'Ch. X names the kinds of written order. Choose one.'),
      dGrid, dOut,
      h('h3', {}, 'Tool: proofread an order'),
      h('p', { class: 'muted' }, 'Untick an excellence or tick a defect. The leaf shows the parts of an order the text requires (KA 2.10.4); it is a frame, not a quoted edict.'),
      h('div', { class: 'tool cols2' },
        h('div', {}, h('fieldset', { class: 'checks', style: 'border:0;padding:0;margin:0' }, h('legend', { class: 'small muted' }, 'Excellences of writing (KA 2.10.6)'), EX.map((x, i) => lab(exBoxes[i], x))),
          h('fieldset', { class: 'checks', style: 'border:0;padding:0;margin:.8rem 0 0' }, h('legend', { class: 'small muted' }, 'Defects of writing (KA 2.10.57)'), DF.map((x, i) => lab(dfBoxes[i], x)))),
        h('div', {}, edict, verdict)));
    pick(0); draw();
    return box;
  }

  // ---------- Chapter XI: the examination desk ----------
  function toolXI() {
    const EXM = KT.tools.exam, T = KTU.IDX.term();
    const box = h('div', { class: 'tool stack' });
    const tabs = h('div', { class: 'chips', role: 'group', 'aria-label': 'Article under examination' });
    const body = h('div', {});
    const show = id => {
      tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === id)));
      const a = EXM.find(x => x.id === id);
      const gb = a.good.map(g => h('input', { type: 'checkbox', value: g }));
      const bb = a.bad.map(g => h('input', { type: 'checkbox', value: g }));
      const res = h('div', { 'aria-live': 'polite' });
      const judge = () => {
        const good = gb.filter(b => b.checked).length, bad = bb.filter(b => b.checked).map(b => b.value);
        let cls = 'outcome', msg;
        if (bad.length) msg = `Defect noted: ${bad.join(', ')}. The text lists ${bad.length > 1 ? 'these' : 'this'} as ${a.badLabel}.`;
        else if (good === a.good.length) msg = `Every listed quality is present: the text calls such a ${a.name.toLowerCase()} ${a.goodLabel}.`;
        else if (good === 0) msg = 'Nothing ticked yet. Tick what the examiner sees.';
        else msg = `${good} of ${a.good.length} listed qualities present, no listed defect. The text gives the list; it does not score partial matches.`;
        KTU.fill(res, h('div', { class: cls }, h('p', {}, msg), h('p', {}, KTU.readingLabel([a.goodV, a.badV].filter(Boolean)))));
      };
      [...gb, ...bb].forEach(b => b.addEventListener('change', judge));
      const col = (title, boxes, list, v) => h('fieldset', { class: 'checks', style: 'border:0;padding:0;margin:0' }, h('legend', { class: 'small muted' }, title, ' ', v ? h('span', { class: 'num' }, '(' + v + ')') : null), list.map((g, i) => h('label', {}, boxes[i], h('span', {}, g))));
      KTU.fill(body, 
        h('p', {}, h('b', {}, a.name), T[a.term] ? [' · ', KTU.termBtn(T[a.term])] : null),
        h('div', { class: 'tool cols2' },
          col('Listed as ' + a.goodLabel, gb, a.good, a.goodV),
          a.bad.length ? col('Listed as ' + a.badLabel, bb, a.bad, a.badV) : h('p', { class: 'muted' }, 'The text lists only the excellences of this article.')),
        res, h('p', { class: 'row' }, KTU.vchips([a.goodV, a.badV].filter(Boolean))));
      judge();
    };
    tabs.append(...EXM.map(a => h('button', { class: 'chip', type: 'button', 'data-a': a.id, 'aria-pressed': 'false', onclick: () => show(a.id) }, a.name)));
    box.append(h('h3', {}, 'Tool: the examination desk'),
      h('p', { class: 'muted' }, 'The Superintendent of the Treasury receives precious articles before a bureau of experts (KA 2.11.1). Choose an article and tick what the examiner sees.'),
      tabs, body);
    show(EXM[0].id);
    return box;
  }

  // ---------- Chapter XII: mint fees, leasing and the ten heads ----------
  function toolXII() {
    const T = KTU.IDX.term();
    const box = h('div', { class: 'tool stack' });
    const amt = h('input', { type: 'number', min: 0, max: 1000000, step: 1, value: 100, id: 't12-amt', inputmode: 'numeric' });
    const out = h('div', { class: 'feeout', 'aria-live': 'polite' });
    const fmt = x => (Math.round(x * 1000) / 1000).toLocaleString('en-IN', { maximumFractionDigits: 3 });
    const calc = () => {
      let a = Number(amt.value); if (!Number.isFinite(a) || a < 0) a = 0;
      const r = a * 0.08, v = a * 0.05, p = a * 0.00125;
      KTU.fill(out, 
        h('div', {}, h('b', { class: 'num' }, fmt(r)), h('span', {}, 'rūpika, coining fee · 8 per cent')),
        h('div', {}, h('b', { class: 'num' }, fmt(v)), h('span', {}, 'vyājī, commission · 5 per cent')),
        h('div', {}, h('b', { class: 'num' }, fmt(p)), h('span', {}, 'pārīkṣika, inspection fee · ⅛ per cent')),
        h('div', {}, h('b', { class: 'num' }, fmt(r + v + p)), h('span', {}, 'total charges in paṇas')));
    };
    amt.addEventListener('input', calc);

    const lease = h('div', { 'aria-live': 'polite' });
    const q = h('div', { class: 'decision', role: 'group', 'aria-label': 'Is the mine heavy in outlay or working?' });
    const decide = heavy => {
      q.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.h === String(heavy))));
      KTU.fill(lease, h('div', { class: 'outcome' },
        heavy ? h('p', {}, h('b', {}, 'Lease it out: '), 'for a share of the output (', T.bhaga ? KTU.termBtn(T.bhaga) : 'bhāga', ') or for a fixed rent (', T.prakraya ? KTU.termBtn(T.prakraya) : 'prakraya', ').')
          : h('p', {}, h('b', {}, 'Work it directly: '), 'a light mine is worked by the state itself.'),
        h('p', { class: 'row' }, KTU.vchips(['KA 2.12.22'])),
        h('p', { class: 'muted small' }, h('b', {}, 'Modern comparison (ours): '), heavy ? 'A concession or royalty contract: the state keeps a share and passes on the capital risk.' : 'Direct operation by a state enterprise.')));
    };
    q.append(h('span', { class: 'small muted' }, 'Is the mine burdensome in outlay or working?'),
      h('button', { class: 'chip', type: 'button', 'data-h': 'true', 'aria-pressed': 'false', onclick: () => decide(true) }, 'Yes, burdensome'),
      h('button', { class: 'chip', type: 'button', 'data-h': 'false', 'aria-pressed': 'false', onclick: () => decide(false) }, 'No, light'));

    const termFor = iast => KT.terms.find(t => t.iast === iast);
    box.append(
      h('h3', {}, 'Tool: what the mint charges'),
      h('p', { class: 'muted' }, 'KA 2.12.26 fixes three charges on coin. Enter a sum in paṇas.'),
      h('label', { class: 'field', for: 't12-amt', style: 'max-width:16rem' }, 'Sum of coin, in paṇas', amt),
      out,
      h('p', {}, KTU.readingLabel(['KA 2.12.26']), ' ', h('span', { class: 'muted small' }, 'The text gives the rates. Applying all three to one sum is our illustration of how they add up.')),
      h('p', { class: 'row' }, KTU.vchips(['KA 2.12.26', 'KA 2.12.24'])),
      h('h3', {}, 'Tool: lease the mine or work it?'),
      q, lease,
      h('h3', {}, 'The ten heads of mine revenue (KA 2.12.35–36)'),
      h('ul', { class: 'heads' }, KT.tools.mineHeads.map(([ia, en], i) => { const t = termFor(ia); return h('li', { style: `animation-delay:${i * 45}ms` }, t ? KTU.termBtn(t) : h('i', {}, ia), h('span', { style: 'display:block' }, en)); })),
      h('p', { class: 'row' }, KTU.vchips(['KA 2.12.35-36'])),
      h('div', { class: 'layer text' }, h('p', { class: 'lt' }, KTU.icon('leaf'), 'The chapter’s last verse · KA 2.12.37'),
        h('p', { style: 'font-family:var(--serif);font-size:1.1rem' }, KTU.IDX.verse()['KA 2.12.37'].kangle),
        h('p', { class: 'row' }, ['Mines', 'Treasury', 'Army', 'The earth'].map((x, i) => [i ? KTU.icon('arrow') : null, h('b', {}, x)]))));
    calc(); decide(true);
    return box;
  }
  const TOOLS = { 9: toolIX, 10: toolX, 11: toolXI, 12: toolXII };

  KTV.chapters = function (root, arg) {
    const C = KT.chapters, byN = KTU.IDX.chapter();
    const parse = a => { const n = Number(a); return byN[n] ? n : 5; };
    const rail = h('nav', { class: 'chrail', 'aria-label': 'Chapters' });
    const body = h('div', {});
    root.append(
      KTU.vhead('h2', 'अध्यक्षप्रचारः', 'KA 2', 'The chapters', true),
      h('p', { class: 'lede' }, 'Book II, Chapters V–XII: the stores, revenue, records, embezzlement, inspection of officers, edicts, the treasury’s precious articles, and mines. Each page gives the chapter’s ideas, officials, rules and verses; IX–XII are new and include a working tool.'),
      rail, body);

    const ui = part(root, { n: parse(arg) }, (el, st) => {
      KTU.fill(rail, ...C.map(c => h('a', { href: '#chapters/' + c.n, class: NEW.has(c.n) ? 'new' : null, 'aria-current': c.n === st.n ? 'page' : null }, h('b', {}, h('span', { class: 'sr' }, 'Chapter '), c.roman), h('span', {}, c.en))));
      const c = byN[st.n];
      const roles = KT.roles.filter(r => (r.ch || []).includes(c.n));
      const recs = KT.records.filter(r => r.verses.some(v => vch(v) === c.n));
      const procs = KT.processes.filter(p => p.ch === c.n);
      const rules = KT.rules.filter(r => r.ch === c.n);
      const ctls = KT.controls.filter(x => x.ch === c.n);
      const terms = KT.terms.filter(t => (t.ch || []).includes(c.n)).sort((a, b) => a.iast.localeCompare(b.iast));
      const verses = KT.verses.filter(v => v.ch === c.n);
      const flowLink = c.flow === 'source' ? 'before the first desk' : 'the ' + STAGE[c.flow].en.toLowerCase() + ' desk';
      const sec = (title, ...kids) => h('section', { class: 'card', style: 'margin-top:1.25rem' }, h('h3', { style: 'margin-top:0' }, title), ...kids);

      KTU.fill(body, 
        h('header', { class: 'ch-head card framed' },
          h('div', { style: 'min-width:0' },
            h('p', { class: 'eyebrow' }, 'Chapter ' + c.roman, NEW.has(c.n) ? h('span', { class: 'badge ok' }, 'New') : null),
            h('h2', { class: 'bh', style: 'font-size:clamp(1.8rem,3.6vw,2.6rem)' }, h('span', { class: 'deva', lang: 'sa' }, c.deva, h('span', { class: 'code num', lang: 'en' }, 'KA 2.' + c.n)), h('span', { class: 'en' }, c.en)),
            h('p', { class: 'sa', lang: 'sa-Latn' }, c.iast),
            KTU.linkTerms(h('p', { style: 'font-family:var(--serif);font-size:1.08rem' }, c.overview))),
          h('dl', { class: 'ch-meta' },
            h('dt', {}, 'Kangle 1963'), h('dd', { style: 'margin:0' }, h('b', {}, c.kangle)),
            h('dt', {}, 'Shamasastry 1915'), h('dd', { style: 'margin:0' }, c.sham),
            h('dt', {}, 'Verses in the chapter'), h('dd', { style: 'margin:0' }, h('b', { class: 'num' }, KT.sources.counts[c.n]), ' in the e-text · ', h('b', { class: 'num' }, verses.length), ' cited here'),
            h('dt', {}, 'On the money trail'), h('dd', { style: 'margin:0' }, h('a', { href: '#trail' }, flowLink)))),
        sec('Key ideas', h('ol', { class: 'ideas' }, c.ideas.map(([t, v]) => h('li', {}, KTU.linkTerms(h('span', {}, t)), h('div', { class: 'row' }, KTU.vchips(v)))))),
        TOOLS[c.n] ? h('section', { class: 'card', style: 'margin-top:1.25rem' }, TOOLS[c.n]()) : null,
        roles.length ? sec('Officials', h('div', { class: 'roles' }, roles.map(r => {
          const t = r.term ? KTU.IDX.term()[r.term] : null;
          const duties = r.duties.filter(d => d.verses.some(v => vch(v) === c.n));
          return h('div', { class: 'card tight' }, h('h4', {}, r.name), t ? KTU.termBtn(t) : null,
            h('ul', {}, (duties.length ? duties : r.duties).map(d => h('li', {}, d.text, d.reading ? ' (our reading)' : '', ' ', h('span', { class: 'row', style: 'display:inline-flex' }, KTU.vchips(d.verses))))));
        }))) : null,
        recs.length ? sec('Records', h('div', { class: 'roles' }, recs.map(r => h('div', { class: 'card tight' }, h('h4', {}, r.name), h('p', { class: 'muted small', style: 'margin:.2rem 0' }, 'Kept by ', KTU.IDX.role()[r.keeper] ? KTU.IDX.role()[r.keeper].name : r.keeper, ' · ', r.closes, r.reading ? ' · our reading' : ''), h('div', { class: 'ledger' }, h('ol', {}, r.fields.map(f => h('li', {}, h('span', {}, f))))), h('p', { class: 'row' }, KTU.vchips(r.verses)))))) : null,
        procs.length ? sec('Procedure', procs.map(p => h('p', {}, h('a', { class: 'btn', href: '#processes/' + p.id + '/1' }, 'Step through: ' + p.name, KTU.icon('arrow')), ' ', h('span', { class: 'muted small' }, p.steps.length + ' steps · ' + p.start + ' → ' + p.end)))) : null,
        rules.length ? sec('Rules', h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Table (scrolls sideways on small screens)' }, h('table', { class: 'statement rules' },
          h('caption', {}, `${rules.length} rules from Chapter ${c.roman}, in the text's order.`),
          h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Rule'), h('th', { scope: 'col' }, 'Kind'), h('th', { scope: 'col' }, 'Statement'), h('th', { scope: 'col' }, 'Verses'))),
          h('tbody', {}, rules.map(r => h('tr', {}, h('th', { scope: 'row', class: 'num' }, r.id), h('td', {}, TYPE[r.type] || r.type), h('td', {}, r.statement, r.penalty ? h('span', { class: 'muted small', style: 'display:block' }, 'Penalty: ' + r.penalty) : null), h('td', {}, h('span', { class: 'row' }, KTU.vchips(r.verses))))))))) : null,
        ctls.length ? sec('Controls from this chapter', h('div', { class: 'roles' }, ctls.map(x => h('div', { class: 'card tight' },
          h('h4', {}, x.id, ' · ', x.name),
          h('p', { class: 'row', style: 'margin:.3rem 0' }, h('span', { class: 'badge ' + (x.type === 'prevent' ? 'info' : 'acc') }, x.type === 'prevent' ? 'Preventive' : 'Detective'), h('span', { class: 'badge mute' }, STAGE[x.stage].en)),
          h('p', { class: 'small' }, x.why),
          x.catches.length ? h('p', { class: 'small' }, 'Mapped to methods ', x.catches.map((n, i) => [i ? ', ' : '', h('a', { href: '#fraud-lab/' + n }, n)]), '.') : h('p', { class: 'small muted' }, 'A general deterrent: not mapped to any one method.'))))) : null,
        terms.length ? sec('Terms', h('p', { class: 'chips' }, terms.map(t => h('a', { class: 'chip', href: '#glossary/' + t.id }, h('i', { class: 'sa' }, t.iast), h('span', { class: 'muted' }, ' ' + t.en))))) : null,
        sec(`Verses cited from Chapter ${c.roman}`, h('p', { class: 'muted small' }, `${verses.length} of the chapter's ${KT.sources.counts[c.n]} verses are quoted here. Open a slip to read the Sanskrit and both translations.`), KTU.verseList(verses.map(v => v.id))),
        h('p', { class: 'next' },
          c.n > 5 ? h('a', { class: 'btn', href: '#chapters/' + (c.n - 1) }, '← Chapter ' + ROMAN[c.n - 1]) : null,
          c.n < 12 ? h('a', { class: 'btn primary', href: '#chapters/' + (c.n + 1) }, 'Chapter ' + ROMAN[c.n + 1] + ' →') : h('a', { class: 'btn primary', href: '#fraud-lab' }, 'Go to the Fraud Lab →')));
      document.title = `Chapter ${c.roman}: ${c.en} · Kautilya's Treasury`;
      KTU.phEv('chapter_opened', { ch: c.n });
    });
    return { route(a) { ui.set({ n: parse(a) }); window.scrollTo(0, 0); }, title: () => `Chapter ${ROMAN[ui.get().n]}` };
  };
})();
