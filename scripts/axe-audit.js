// Accessibility audit with axe-core: 11 routes x 2 themes x 2 widths, every <details> opened.
// Usage: node scripts/axe-audit.js   (needs `npm ci` for axe-core and playwright)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL = 'file://' + path.join(__dirname, '..', 'site', 'index.html');
const routes = ['trail', 'chapters/5', 'chapters/9', 'chapters/10', 'chapters/11', 'chapters/12', 'processes/p9-inspect/3',
  'fraud-lab/23', 'glossary/nivi', 'glossary/v/KA%202.12.37', 'method'];
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const theme of ['dark', 'light']) for (const w of [1280, 390]) {
    const p = await (await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' })).newPage();
    for (const r of routes) {
      await p.goto(URL + '#' + r); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
      await p.addScriptTag({ content: AXE });
      const res = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations
        .map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, ex: v.nodes.slice(0, 3).map(x => x.target.join(' ') + ' :: ' + (x.any[0] || x.all[0] || x.none[0] || {}).message) })));
      for (const v of res) { (out[v.id] = out[v.id] || { impact: v.impact, where: [] }).where.push(`${theme} ${w} #${r} (${v.n}) ${v.ex.join(' || ')}`); }
    }
  }
  for (const [k, v] of Object.entries(out)) { console.log(`\n== ${k} [${v.impact}] in ${v.where.length} page-runs`); v.where.slice(0, 4).forEach(x => console.log('  ' + x.slice(0, 400))); }
  if (!Object.keys(out).length) console.log('axe: no violations');
  console.log(`axe: ${routes.length} routes x 2 themes x 2 widths`);
  await b.close();
})();
