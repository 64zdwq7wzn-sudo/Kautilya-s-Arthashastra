// End-to-end test of the built site in Chromium (Playwright). Run: node build/test/e2e.js
// To test a deployed copy instead: SITE_URL=https://kautilya-treasury.vercel.app/ node build/test/e2e.js
// (analytics requests are answered locally, so test runs are not counted as visits).
// Every check is real: it drives the page and reads the DOM. Failures are collected and printed; exit code 1 if any.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const URL = process.env.SITE_URL || 'file://' + path.join(ROOT, 'site/index.html');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data.json'), 'utf8'));
const mod = { exports: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'build/js/00-core.js'), 'utf8').split('// Shared UI helpers')[0], { module: mod });
const E = mod.exports;

const fails = [], log = [];
let n = 0;
const check = (cond, msg) => { n++; if (!cond) fails.push(msg); };
const ROUTES = ['trail', 'chapters/5', 'chapters/6', 'chapters/7', 'chapters/8', 'chapters/9', 'chapters/10', 'chapters/11', 'chapters/12',
  ...D.processes.map(p => 'processes/' + p.id + '/1'), 'fraud-lab/1', 'fraud-lab/23', 'glossary', 'glossary/nivi', 'glossary/v/KA%202.11.116-119', 'method'];

(async () => {
  const b = await chromium.launch();
  const errors = [];
  const newPage = async (opts = {}) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opts));
    await ctx.route(/posthog\.com/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('pageerror ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); });
    return p;
  };
  const go = async (p, hash) => { await p.goto(URL + '#' + hash); await p.waitForTimeout(250); };

  // 1. Overflow at six widths, every route, both themes for the narrowest.
  for (const w of [1440, 1280, 1024, 768, 390, 360]) {
    for (const theme of w === 360 ? ['dark', 'light'] : ['dark']) {
      const p = await newPage({ viewport: { width: w, height: 900 }, colorScheme: theme });
      for (const r of ROUTES) {
        await go(p, r);
        // Open every verse slip on the page so long passages are measured too.
        await p.evaluate(() => document.querySelectorAll('details.verse').forEach(d => { d.open = true; }));
        const res = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const scrollers = '.lanes,.table-wrap,.matrix-wrap,nav.tabs,.lab .left .mgrid';
          const bad = [];
          document.querySelectorAll('#view *, header *').forEach(el => {
            if (el.closest(scrollers) && !el.matches(scrollers)) return;
            if (el.closest('details:not([open])') && !el.matches('summary') && !el.closest('summary')) return;
            const r = el.getBoundingClientRect();
            if (r.width && (r.right > vw + 1 || r.left < -1)) bad.push(el.tagName + '.' + el.className + ' ' + Math.round(r.right));
          });
          // Text clipped inside its own box (overflow hidden/auto with wider content), excluding scrollers.
          const clipped = [];
          document.querySelectorAll('#view p, #view h2, #view h3, #view h4, #view button, #view a, #view dd, #view td, #view th, #view span').forEach(el => {
            if (el.closest(scrollers) || el.closest('details:not([open])') || el.closest('.sr')) return;
            if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible' && el.clientWidth > 0) clipped.push(el.tagName + '.' + el.className + ':' + el.textContent.slice(0, 30));
          });
          return { sw: document.documentElement.scrollWidth, vw, bad: bad.slice(0, 5), clipped: clipped.slice(0, 5) };
        });
        check(res.sw <= res.vw, `overflow ${w}px ${theme} #${r}: scrollWidth ${res.sw} > ${res.vw}`);
        check(!res.bad.length, `elements past the edge ${w}px #${r}: ${res.bad.join(' | ')}`);
        check(!res.clipped.length, `clipped text ${w}px #${r}: ${res.clipped.join(' | ')}`);
      }
      await p.context().close();
    }
  }
  log.push('overflow: 6 widths × ' + ROUTES.length + ' routes');

  const p = await newPage();
  // 2. Navigation and active states.
  await go(p, 'trail');
  for (const [href, h2] of [['#chapters', 'The chapters'], ['#processes', 'Procedures'], ['#fraud-lab', 'Fraud Lab'], ['#glossary', 'Glossary and verses'], ['#method', 'Method and sources'], ['#trail', 'Follow one payment through the treasury']]) {
    await p.click(`nav.tabs a[href="${href}"]`); await p.waitForTimeout(200);
    const cur = await p.getAttribute('nav.tabs a[aria-current="page"]', 'href');
    check(cur === href, `nav ${href}: aria-current on ${cur}`);
    const t = await p.textContent('#view h2');
    check(t.includes(h2), `nav ${href}: heading "${t}"`);
  }
  await go(p, 'nonsense/route');
  check(p.url().endsWith('#trail'), 'unknown route falls back to #trail');

  // 3. Money trail: desks, file stamps, send-file buttons.
  await go(p, 'trail');
  await p.click('text=Start the trail'); await p.waitForTimeout(600);
  for (let i = 0; i < 4; i++) {
    await p.click(`.route .desk >> nth=${i}`); await p.waitForTimeout(700);
    const cur = await p.evaluate(() => [...document.querySelectorAll('.route .desk')].findIndex(d => d.getAttribute('aria-current') === 'step'));
    check(cur === i, `trail desk ${i + 1} becomes current (got ${cur})`);
    const stamps = await p.$$eval('.file .stamp:not(.off)', s => s.length);
    check(stamps === i + 1, `trail stamps after desk ${i + 1}: ${stamps}`);
  }
  check(await p.$$eval('.panel', x => x.length) === 4, 'four trail panels');
  check(await p.$$eval('.panel .ledger', x => x.length) >= 2, 'register previews shown');
  check(await p.$$eval('.also', x => x.length) === 4, 'IX–XII notes on all four desks');
  await p.click('.map .node >> nth=2'); await p.waitForTimeout(700);
  check(await p.evaluate(() => [...document.querySelectorAll('.route .desk')].findIndex(d => d.getAttribute('aria-current') === 'step')) === 2, 'hero map node jumps to desk 3');

  // 4. Procedures: every step of every procedure, buttons and arrow keys, play/pause.
  for (const proc of D.processes) {
    await go(p, 'processes/' + proc.id + '/1');
    for (let s = 1; s <= proc.steps.length; s++) {
      const pos = await p.textContent('.player .pos');
      check(pos === `Step ${s} of ${proc.steps.length}`, `${proc.id}: ${pos} at ${s}`);
      const h3 = await p.textContent('.stepcard h3');
      check(h3 === proc.steps[s - 1].action, `${proc.id} step ${s}: card shows "${h3}"`);
      check(p.url().endsWith(`#processes/${proc.id}/${s}`), `${proc.id} step ${s}: hash`);
      if (s < proc.steps.length) { await p.click('.player [data-k="next"]'); await p.waitForTimeout(60); }
    }
    check(await p.isDisabled('.player [data-k="next"]'), `${proc.id}: Next disabled at end`);
    await p.focus('.lanes'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(60);
    check((await p.textContent('.player .pos')).startsWith(`Step ${proc.steps.length - 1}`), `${proc.id}: ArrowLeft steps back`);
    await p.click('.lanes .step >> nth=0'); await p.waitForTimeout(60);
    check((await p.textContent('.player .pos')).startsWith('Step 1 '), `${proc.id}: clicking a lane box selects it`);
  }
  await go(p, 'processes/p5-receive/1');
  await p.click('.player [data-k="play"]'); await p.waitForTimeout(2900);
  check((await p.textContent('.player .pos')).startsWith('Step 2'), 'Play advances');
  await p.click('.player [data-k="play"]'); await p.waitForTimeout(2900);
  check((await p.textContent('.player .pos')).startsWith('Step 2'), 'Pause stops');

  // 5. Fraud Lab: all 40 methods with all controls; then every control toggled off alone; scenarios; what-if buttons.
  await go(p, 'fraud-lab/1');
  const all = new Set(D.controls.filter(c => c.catches.length).map(c => c.id));
  for (const f of D.frauds) {
    await p.selectOption('select[data-k="msel"]', String(f.n)); await p.waitForTimeout(40);
    const r = E.simulate(f, D.controls, all);
    const st = await p.textContent('#v-fraudlab p[role="status"]');
    const want = r.caught ? `Caught at the ${r.caught.stage} desk by ${r.caught.control}.` : 'Missed';
    check(st.includes(want), `method ${f.n}: status "${st}" lacks "${want}"`);
    check((await p.textContent('#run-h')) === f.desc, `method ${f.n}: heading`);
    const layers = await p.$$eval('.layer > .lt', x => x.map(e => e.textContent));
    for (const L of ['What the Arthaśāstra says', 'Our interpretation', 'Modern comparison', 'Modern control recommendation', 'Historical control coverage'])
      check(layers.some(t => t.includes(L)), `method ${f.n}: layer ${L}`);
    if (f.level === 'none') check((await p.textContent('#v-fraudlab')).includes('Historical control coverage: Not explicitly established in the selected chapters.'), `method ${f.n}: none-level wording`);
    const rows = await p.$$eval('.statement tbody tr', t => t.map(r => [...r.querySelectorAll('td.n')].map(td => Number(td.textContent))));
    r.ledger.forEach((row, i) => check(rows[i][0] === row.truth && rows[i][1] === row.book, `method ${f.n} desk ${i + 1}: table ${rows[i]} vs ${row.truth}/${row.book}`));
  }
  log.push('fraud lab: 40 methods');
  await go(p, 'fraud-lab/1');
  for (const id of all) {
    const on = new Set(all); on.delete(id);
    await p.click(`input[data-k="ctl-${id}"]`); await p.waitForTimeout(40);
    const caught = Number((await p.textContent('.meter .big')).match(/\d+/)[0]);
    check(caught === 40 - E.slipped(D.frauds, D.controls, on).length, `toggle ${id} off: meter ${caught}`);
    const dots = await p.$$eval('.dots button.slip', x => x.map(b => Number(b.textContent)));
    check(JSON.stringify(dots) === JSON.stringify(E.slipped(D.frauds, D.controls, on)), `toggle ${id} off: red squares ${dots}`);
    await p.click(`input[data-k="ctl-${id}"]`); await p.waitForTimeout(30);
  }
  const SC = { all: [...all], pilot: D.controls.filter(c => c.catches.length && c.ch <= 8).map(c => c.id), noreview: D.controls.filter(c => c.catches.length && c.stage !== 'reviewed').map(c => c.id), none: [] };
  for (const [k, ids] of Object.entries(SC)) {
    await p.click(`[data-k="scen-${k}"]`); await p.waitForTimeout(60);
    const caught = Number((await p.textContent('.meter .big')).match(/\d+/)[0]);
    check(caught === 40 - E.slipped(D.frauds, D.controls, new Set(ids)).length, `scenario ${k}: meter ${caught}`);
    check((await p.getAttribute(`[data-k="scen-${k}"]`, 'aria-pressed')) === 'true', `scenario ${k} pressed`);
    const onCount = await p.$$eval('input.switch[data-k^="ctl-"]:checked', x => x.length);
    check(onCount === ids.length, `scenario ${k}: ${onCount} switches on`);
  }
  await p.click('[data-k="scen-all"]');
  await go(p, 'fraud-lab/13');
  const before = await p.textContent('#v-fraudlab p[role="status"]');
  await p.click('.whatif .wi.first button.btn'); await p.waitForTimeout(80);
  const after = await p.textContent('#v-fraudlab p[role="status"]');
  check(before !== after, 'what-if Switch off changes the outcome text');
  check((await p.$$eval('.chip[aria-pressed="true"]', x => x.map(e => e.textContent))).length > 0, 'custom scenario chips');
  check((await p.textContent('.scen')).includes('Custom set'), 'custom set badge after manual toggle');
  await p.click('[data-k="scen-all"]'); await p.waitForTimeout(40);
  await p.click('[data-k="risk-measure"]'); await p.waitForTimeout(40);
  check(await p.$$eval('.mgrid .mcard', x => x.length) === D.frauds.filter(f => f.risk === 'measure').length, 'risk filter narrows the list');
  await p.click('[data-k="slip-only"]'); await p.waitForTimeout(40);
  check((await p.textContent('.mgrid')).includes('No method in this filter slips through'), 'empty filter state');
  await p.click('text=Show all forty'); await p.waitForTimeout(40);
  check(await p.$$eval('.mgrid .mcard', x => x.length) === 40, 'show all forty restores list');
  await p.click('.dots button >> nth=29'); await p.waitForTimeout(40);
  check(p.url().endsWith('#fraud-lab/30'), 'coverage square selects method');
  await p.click('details:has(> summary:text("Show the full matrix")) > summary');
  await p.click('table.matrix td.c button >> nth=0'); await p.waitForTimeout(40);
  check(p.url().match(/#fraud-lab\/\d+$/), 'matrix cell selects a method');

  // 6. Glossary.
  await go(p, 'glossary');
  const total = D.terms.length;
  check((await p.textContent('#gl-count')).startsWith(`${total} of ${total}`), 'glossary shows all terms');
  for (const [q, expectId] of [['nivi', 'nivi'], ['nīvī', 'nivi'], ['नीवी', 'nivi'], ['treasury', 'kosadhyaksha'], ['KOSADHYAKSA', 'kosadhyaksha'], ['scribe', 'lekhaka']]) {
    await p.fill('#gl-q', q); await p.waitForTimeout(60);
    const found = await p.$$eval('ul.terms button', x => x.map(b => b.dataset.k));
    check(found.includes('term-' + expectId), `search "${q}" finds ${expectId} (${found.length} hits)`);
  }
  await p.fill('#gl-q', 'zzqx'); await p.waitForTimeout(60);
  check((await p.textContent('.gl')).includes('No term matches'), 'empty search message');
  await p.click('text=Clear search and filters'); await p.waitForTimeout(60);
  check((await p.textContent('#gl-count')).startsWith(`${total} of`), 'clear restores');
  await p.selectOption('#gl-cat', 'Gems and goods'); await p.waitForTimeout(60);
  const gcount = await p.$$eval('ul.terms li', x => x.length);
  check(gcount === D.terms.filter(t => t.cat === 'Gems and goods').length, `category filter ${gcount}`);
  await p.selectOption('#gl-cat', 'all'); await p.selectOption('#gl-ch', '10'); await p.waitForTimeout(60);
  check(await p.$$eval('ul.terms li', x => x.length) === D.terms.filter(t => (t.ch || []).includes(10)).length, 'chapter filter');
  await p.selectOption('#gl-ch', 'all'); await p.click('.alpha [data-k="al-V"]'); await p.waitForTimeout(60);
  check(await p.$$eval('ul.terms li', x => x.length) === D.terms.filter(t => t.iast.normalize('NFD').replace(/[\u0300-\u036f]/g, '')[0].toUpperCase() === 'V').length, 'letter filter');
  await p.click('.alpha [data-k="al-all"]'); await p.click('ul.terms [data-k="term-nivi"]'); await p.waitForTimeout(80);
  check((await p.textContent('.gl-detail')).includes('nee-vee'), 'pronunciation shown');
  check(p.url().endsWith('#glossary/nivi'), 'term route');
  const say = await p.$('.gl-detail .say');
  if (say) { await say.click(); await p.waitForTimeout(150); const msg = await p.textContent('.gl-detail .say-msg'); log.push('listen button: ' + (msg || 'speaking')); check(msg === '' || msg.includes('No Hindi or Sanskrit voice'), 'listen gives honest feedback'); }
  for (const t of D.terms) check(t.pron && t.deva && t.iast && t.en && t.def && t.verses.length, `term ${t.id} complete`);
  await p.click('.gl-detail .chip >> nth=0'); await p.waitForTimeout(80);
  check(!p.url().endsWith('#glossary/nivi'), 'related term chip navigates');
  await p.click('.vindex a[href="#glossary/v/KA%202.12.37"]'); await p.waitForTimeout(80);
  check((await p.textContent('.gl-detail')).includes('The treasury has its source in the mines'), 'verse index opens verse');

  // 7. Chapters and their tools.
  for (const c of D.chapters) {
    await go(p, 'chapters/' + c.n);
    check((await p.textContent('#view h2 >> nth=1')).includes(c.en), `chapter ${c.n} heading`);
    check((await p.textContent('#view')).includes('not in this project') === false, `chapter ${c.n}: all verse references resolve`);
    check(await p.getAttribute('.chrail a[aria-current="page"]', 'href') === '#chapters/' + c.n, `chapter ${c.n} rail state`);
    check(await p.$$eval('.verse', x => x.length) === D.verses.filter(v => v.ch === c.n).length, `chapter ${c.n}: every cited verse listed`);
  }
  await go(p, 'chapters/9');
  await p.fill('#t9-inc', '150'); await p.dispatchEvent('#t9-inc', 'input'); await p.fill('#t9-exp', '50'); await p.dispatchEvent('#t9-exp', 'input'); await p.waitForTimeout(40);
  check((await p.textContent('.verdicts')).includes('he does not consume'), 'IX teachers rule: within income');
  await p.fill('#t9-exp', '190'); await p.dispatchEvent('#t9-exp', 'input'); await p.waitForTimeout(40);
  check((await p.textContent('.verdicts')).includes('he consumes'), 'IX teachers rule: overspend');
  await p.click('[data-w="double"]'); await p.waitForTimeout(40);
  check((await p.textContent('.outcome')).includes('the countryside'), 'IX three ways');
  await go(p, 'chapters/10');
  await p.click('.dtypes button >> nth=3'); await p.waitForTimeout(40);
  check((await p.textContent('.outcome')).includes('Exemption'), 'X decree type');
  await p.check('input[value="akanti"]'); await p.waitForTimeout(40);
  check(await p.$eval('.edict', e => e.classList.contains('akanti')), 'X defect changes the leaf');
  check((await p.textContent('#view')).includes('1 of 5 defects'), 'X proofreader count');
  await go(p, 'chapters/11');
  await p.click('[data-a="pearl"]'); await p.check('input[value="dark"]'); await p.waitForTimeout(40);
  check((await p.textContent('.outcome')).includes('Defect noted: dark'), 'XI defect verdict');
  await p.click('[data-a="diamond"]'); for (const g of D.tools.exam.find(x => x.id === 'diamond').good) await p.check(`input[value="${g}"]`);
  check((await p.textContent('.outcome')).includes('Every listed quality is present'), 'XI all qualities');
  await go(p, 'chapters/12');
  await p.fill('#t12-amt', '1000'); await p.waitForTimeout(40);
  const fees = await p.$$eval('.feeout b', x => x.map(b => b.textContent));
  check(JSON.stringify(fees) === JSON.stringify(['80', '50', '1.25', '131.25']), 'XII fees for 1000 paṇas: ' + fees);
  await p.fill('#t12-amt', '-5'); await p.waitForTimeout(40);
  check((await p.$$eval('.feeout b', x => x.map(b => b.textContent)))[3] === '0', 'XII negative input treated as 0');
  await p.click('[data-h="false"]'); await p.waitForTimeout(40);
  check((await p.textContent('.decision + div')).includes('Work it directly'), 'XII lease decision');
  check(await p.$$eval('.heads li', x => x.length) === 10, 'XII ten heads');

  // 8. Verse slips, inline verse chips, term popover.
  await go(p, 'chapters/7');
  await p.click('.ideas .vchip >> nth=0'); await p.waitForTimeout(60);
  check(await p.$$eval('.ideas .inline-verse[open]', x => x.length) === 1, 'verse chip opens slip inline');
  await p.click('.ideas .vchip >> nth=0'); await p.waitForTimeout(60);
  check(await p.$$eval('.ideas .inline-verse', x => x.length) === 0, 'verse chip closes slip');
  await p.click('details.verse >> nth=0 >> summary');
  check(await p.$eval('details.verse', d => d.open), 'verse slip opens');
  await go(p, 'trail');
  await p.click('.panel .term >> nth=0'); await p.waitForTimeout(60);
  check(await p.$('.pop[role="dialog"]') !== null, 'term popover opens');
  await p.keyboard.press('Escape'); await p.waitForTimeout(40);
  check(await p.$('.pop') === null, 'Escape closes popover');
  check(await p.evaluate(() => document.activeElement.classList.contains('term')), 'focus returns to term');

  // 9. Theme toggle persists.
  const t0 = await p.getAttribute('html', 'data-theme');
  await p.click('.theme-btn'); const t1 = await p.getAttribute('html', 'data-theme');
  check(t0 !== t1, 'theme toggles');
  await p.reload(); await p.waitForTimeout(200);
  check(await p.getAttribute('html', 'data-theme') === t1, 'theme persists');

  // 10. Keyboard: skip link, focus visible, every button named.
  await go(p, 'method'); await p.reload(); await p.waitForTimeout(200); await p.keyboard.press('Tab');
  check(await p.evaluate(() => document.activeElement.className) === 'skip', 'first Tab reaches skip link');
  await p.keyboard.press('Enter');
  check(await p.evaluate(() => document.activeElement.id) === 'view', 'skip link focuses main');
  for (const r of ROUTES) {
    await go(p, r);
    const unnamed = await p.$$eval('button, a[href], [role="button"], input, select', els => els.filter(e => {
      const name = (e.getAttribute('aria-label') || e.textContent || '').trim();
      const lab = e.id && document.querySelector(`label[for="${e.id}"]`) || e.closest('label');
      return !name && !lab && e.type !== 'hidden';
    }).map(e => e.outerHTML.slice(0, 80)));
    check(!unnamed.length, `#${r}: unnamed controls ${unnamed.join(' | ')}`);
    const deadLinks = await p.$$eval('a[href^="#"]', (as, views) => as.map(a => a.getAttribute('href')).filter(h => h.length > 1 && !views.includes(h.slice(1).split('/')[0])), ['trail', 'chapters', 'processes', 'fraud-lab', 'glossary', 'method', 'view']);
    check(!deadLinks.length, `#${r}: links to unknown routes ${deadLinks}`);
    const heads = await p.$$eval('#view h2, #view h3, #view h4', x => x.map(e => e.tagName));
    check(heads[0] === 'H2', `#${r}: first heading is h2`);
  }

  // 11. Reduced motion.
  const rm = await newPage({ reducedMotion: 'reduce' });
  await go(rm, 'trail');
  check(await rm.$$eval('.file .stamp.off', x => x.length) === 0, 'reduced motion: all stamps shown, no animation');
  check(await rm.$('.mapcoin animateMotion') === null, 'reduced motion: coin does not travel');
  await go(rm, 'fraud-lab/5');
  check(await rm.$('.slam') === null, 'reduced motion: no stamp slam');

  check(!errors.length, 'console/page errors: ' + errors.slice(0, 5).join(' | '));
  await b.close();
  console.log(log.join('\n'));
  console.log(`e2e: ${n} checks, ${fails.length} failed`);
  if (fails.length) { console.log(fails.slice(0, 60).join('\n')); process.exit(1); }
})().catch(e => { console.error(e); process.exit(2); });
