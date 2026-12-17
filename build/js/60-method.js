// Method and sources.
(function () {
  const { h, ROMAN } = KTU;

  KTV.method = function (root) {
    const src = KT.sources;
    const sec = (title, ...kids) => h('section', { class: 'card' }, h('h3', { style: 'margin-top:0' }, title), ...kids);
    const counts = h('div', { class: 'counts' },
      KT.chapters.map(c => h('div', {}, h('b', { class: 'num' }, KT.verses.filter(v => v.ch === c.n).length), h('span', {}, 'cited from Ch. ' + c.roman + ' of ' + src.counts[c.n]))));
    const lv = { direct: 0, inferred: 0, none: 0 }; KT.frauds.forEach(f => { lv[f.level] = (lv[f.level] || 0) + 1; });

    const grid = h('div', { class: 'mgrid2' },
      sec('Sources and editions',
        h('ul', {},
          h('li', {}, h('b', {}, 'Sanskrit: '), src.sanskrit.edition + '. Taken from the SARIT e-text (', h('a', { href: src.sanskrit.site }, 'SARIT'), ', ', src.sanskrit.licence, '). Chapters V–XII were checked by eye against ', src.sanskrit.checkedAgainst, '.'),
          h('li', {}, h('b', {}, 'Kangle (primary translation): '), src.kangle.edition + '. ' + src.kangle.pages + '. ', h('a', { href: src.kangle.scan }, 'Scan on the Internet Archive'), '.'),
          h('li', {}, h('b', {}, 'Shamasastry (second translation): '), src.shamasastry.edition + '. ', h('a', { href: src.shamasastry.url }, 'Wikisource'), ' · ', h('a', { href: src.shamasastry.scan }, 'scan'), '.'),
          h('li', {}, h('b', {}, 'Chapter boundaries and titles: '), 'the e-text’s section heads (sections 23–30) and the list of topics at KA 1.1.4.'))),
      sec('How the text is shown',
        h('ul', {},
          h('li', {}, 'Every fact carries its verse number in Kangle’s numbering (KA book.chapter.verse) and a short quote. No chapter is reproduced in full; each quote is 40 words or fewer, and longer verses are cut with an ellipsis.'),
          h('li', {}, 'Sanskrit appears in three forms, each styled differently: Devanagari for titles and terms, IAST transliteration (italic) for verses, and English translation in roman type. Our commentary is never set as a quotation.'),
          h('li', {}, 'The Sanskrit of verses is the e-text’s analysed form: words are split at sandhi and compound members are marked with a middle dot (·).'),
          h('li', {}, 'Where Kangle and Shamasastry differ in substance, both are shown with a one-line note, for example the fines in Ch. VIII and the “secret treatment” of precious articles in Ch. XI.'))),
      sec('Four labelled layers',
        h('p', {}, 'Each fraud method, and the comparisons elsewhere, keeps four kinds of statement apart:'),
        h('div', { class: 'layers-demo' },
          h('div', { class: 'layer text' }, h('p', { class: 'lt' }, KTU.icon('leaf'), 'What the Arthaśāstra says'), h('p', { class: 'small' }, 'Quotation and translation, with the verse.')),
          h('div', { class: 'layer interp' }, h('p', { class: 'lt' }, KTU.icon('eye'), 'Our interpretation'), h('p', { class: 'small' }, 'What the text implies, with the verses it rests on.')),
          h('div', { class: 'layer modern' }, h('p', { class: 'lt' }, KTU.icon('compare'), 'Modern comparison'), h('p', { class: 'small' }, 'A present-day parallel. Never a claim about Kauṭilya.')),
          h('div', { class: 'layer rec' }, h('p', { class: 'lt' }, KTU.icon('shield'), 'Modern recommendation'), h('p', { class: 'small' }, 'What a modern organisation would do.')))),
      sec('What is our reading',
        h('p', {}, 'Anything the text does not state outright is labelled ', KTU.readingLabel(), ' with the verses it rests on: the grouping of the forty methods into risk categories, the stage each targets and its effect on the books, which control catches which method, the role of the king where the text says only “he”, and a few steps that join stated steps.')),
      sec('How the forty methods are classified',
        h('ul', {},
          h('li', {}, h('b', {}, 'Stage: '), 'the desk where the act happens (collected, stored, recorded, reviewed).'),
          h('li', {}, h('b', {}, 'Effect: '), 'short, inflated, fictitious, delayed or substituted, which sets how the sample ledger diverges.'),
          h('li', {}, h('b', {}, 'Risk category: '), Object.values(KT.risks).join(', '), '.'),
          h('li', {}, h('b', {}, 'Historical coverage: '), `${lv.direct} directly addressed, ${lv.inferred} inferred, ${lv.none} not explicitly established in the selected chapters. Where coverage is not established, the page says so and gives a labelled modern recommendation.`))),
      sec('How the simulation works',
        h('ul', {},
          h('li', {}, 'A sample payment of 100 paṇas; the text gives no totals. Shortfall books 80, inflation 120, a fictitious entry 100 against nothing.'),
          h('li', {}, 'A control can catch a method only at or after the stage where the method happens. Of the controls in force, the earliest desk catches first; at the same desk the lower number.'),
          h('li', {}, `${KT.controls.filter(c => c.catches.length).length} controls are mapped to methods and can be switched. ${KT.controls.filter(c => !c.catches.length).length} general deterrents are listed but not simulated, because no single method depends on them.`),
          h('li', {}, 'The engine is a set of pure functions checked by an automated test that runs all forty methods against every scenario.'))),
      sec('Chapters IX–XII: how they were added',
        h('ul', {},
          h('li', {}, 'Titles and boundaries were checked against the e-text’s section heads: IX inspection of officers’ work, X edicts, XI examination of precious articles received in the treasury, XII starting of mines and factories.'),
          h('li', {}, 'Kangle’s translations were transcribed by eye from the 1963 scan (pp. 102–126), then compared word by word with a text reading of the same pages; three quotes were corrected (KA 2.9.16, 2.11.1, 2.11.34). Shamasastry’s wording comes from the 1915 printing.'),
          h('li', {}, 'The Sanskrit was read against Kangle’s printed Part I (1960, pp. 46–58). Fourteen e-text slips are corrected: “puruWa” (puruṣa), a stray digit after madhu in KA 2.9.32, “āakaraṃ” (ākaraṃ) in KA 2.12.22, and eleven found in that reading, including two missing words (varge in KA 2.10.62, sama·gandhaṃ in KA 2.11.60) and a missing syllable (prabhavaḥ in KA 2.12.37). The full list is in the project’s docs/SOURCES.md.'),
          h('li', {}, 'Five controls (C-21 to C-25) come from these chapters. Each is mapped only where the text supports it, and the mapping is labelled as our reading.'),
          h('li', {}, 'Interactive tools are added only where they help: the teachers’ rule in IX, decree types and proofreading in X, the examination desk in XI, mint charges and leasing in XII.'))),
      sec('Pronunciation',
        h('p', {}, KTU.PRON_NOTE),
        h('p', {}, 'The guides are generated from the IAST by a fixed rule set, so they are consistent but simplified. The Listen button uses the speech voice of your own device (Hindi where available) reading the Devanagari. It is an approximation, not a trained Sanskrit recitation, and it needs no outside service; where no suitable voice is installed the page says so.')),
      sec('Coverage by chapter', h('p', { class: 'muted small' }, 'Verses cited on this site, against the chapter’s length in the e-text.'), counts),
      sec('Needs verification by a specialist',
        h('ul', {},
          h('li', {}, 'Three readings differ between the e-text and Kangle’s 1960 printing and are kept as in the e-text, which may follow his 1969 second edition: KA 2.10.3 lekhana·vācana (1960: lekha·vācana), KA 2.10.57 lekha·doṣaḥ (1960: lekha·doṣāḥ), KA 2.10.58 kāla·pattrakam (1960: kāla·patrakam).'),
          h('li', {}, 'Numbering: KA 2.11.116–119 in the e-text is printed by Kangle as 116–117. KA 2.12.35 and 36 are two stanzas in Kangle’s Sanskrit, translated together as one.'),
          h('li', {}, 'The sense of parigha in KA 2.12.35–36 is disputed: the commentators read an inspection fee; Kangle argues for a monopoly tax.'),
          h('li', {}, 'All control-to-method mappings, risk categories and coverage levels are our reading.'))),
      sec('The business analysis behind it',
        h('p', {}, 'The site is built from one data model (verses, terms, roles, records, processes, rules, frauds, controls, chapters) that a checker validates on every build: a fact citing a missing verse stops the build. From the same data the project drafts business-analysis artefacts for Chapters V–XII: as-is process maps, a rules catalogue and a risk and control matrix.')),
      sec('Scope',
        h('p', {}, 'Book II, Chapters V–XII. The selection follows the money: stores, revenue, records and audit, embezzlement, inspection, written orders, the treasury’s precious articles, and the mines that feed it. Other chapters of Book II are outside scope.')));
    root.append(KTU.vhead('h2', 'कौटिलीयम् अर्थशास्त्रम्', null, 'Method and sources', true),
      h('p', { class: 'lede' }, 'How this project reads the text, what it shows, and what is our own reading.'), grid);
    KTU.reveal([...grid.children]);
  };
})();

// Router: #trail, #chapters/<n>, #processes/<id>/<step>, #fraud-lab/<n>, #glossary/<termId>|v/<verse>, #method. Unknown -> #trail.
(function () {
  const { h } = KTU;
  const TITLES = { trail: 'Follow one payment', chapters: 'Chapters', processes: 'Procedures', 'fraud-lab': 'Fraud Lab', glossary: 'Glossary and verses', method: 'Method and sources' };
  const VIEWS = { trail: 'v-trail', chapters: 'v-chapters', processes: 'v-processes', 'fraud-lab': 'v-fraudlab', glossary: 'v-glossary', method: 'v-method' };
  const main = document.getElementById('view');
  let current = null;

  function route() {
    let raw;
    try { raw = decodeURIComponent(location.hash.slice(1)); } catch (e) { raw = ''; }
    const [view, ...rest] = raw.split('/');
    if (!Object.hasOwn(VIEWS, view)) { history.replaceState(null, '', '#trail' + (raw && raw !== 'view' ? '' : '')); return route(); }
    document.querySelectorAll('nav.tabs a').forEach(a => { if (a.getAttribute('href') === '#' + view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const arg = rest.join('/');
    // Same view, new argument: let the view update in place.
    if (current && current.view === view && current.api && current.api.route) { current.api.route(arg); moveInd(); return; }
    const first = current === null;
    const sec = h('section', { id: VIEWS[view], class: 'view' });
    KTU.fill(main, sec);
    document.title = TITLES[view] + " · Kautilya's Treasury";
    const api = Object.hasOwn(KTV, view) ? KTV[view](sec, arg) : (sec.append(h('h2', {}, TITLES[view])), null);
    current = { view, api };
    KTU.phEv('view_opened', { view });
    window.scrollTo(0, 0);
    moveInd(); KTU.prog();
    if (!first) main.focus({ preventScroll: true });
  }
  // Sliding indicator under the current tab; on narrow screens the tab row scrolls so the current tab is visible.
  function moveInd() {
    const ind = document.querySelector('nav.tabs .ind'), a = document.querySelector('nav.tabs a[aria-current="page"]');
    if (!ind || !a) return;
    ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`;
    const nav = a.parentElement;
    if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: KTU.reduced() ? 'auto' : 'smooth' });
  }
  window.addEventListener('resize', moveInd);
  if (document.fonts) document.fonts.ready.then(moveInd);
  window.addEventListener('hashchange', route);
  // Skip link: move focus to the content without touching the route.
  const skip = document.querySelector('.skip');
  if (skip) skip.addEventListener('click', e => { e.preventDefault(); main.focus(); });
  route();
})();
