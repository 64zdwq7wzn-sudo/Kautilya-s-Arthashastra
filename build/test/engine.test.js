// Engine test: the Fraud Lab arithmetic must agree with the control mapping for every method and every scenario.
// Run: node build/test/engine.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(root, 'build/js/00-core.js'), 'utf8').split('// Shared UI helpers')[0];
const mod = { exports: {} };
vm.runInNewContext(src, { module: mod });
const E = mod.exports;
const D = JSON.parse(fs.readFileSync(path.join(root, 'src/data.json'), 'utf8'));
const F = D.frauds, C = D.controls, S = E.STAGES;
let checks = 0;
const ok = (c, m) => { assert.ok(c, m); checks++; };

ok(F.length === 40, '40 methods');
ok(F.every((f, i) => f.n === i + 1), 'methods numbered 1..40');
const ids = new Set(C.map(c => c.id));
const mapped = C.filter(c => c.catches.length);
const scen = {
  all: mapped.map(c => c.id), pilot: mapped.filter(c => c.ch <= 8).map(c => c.id),
  noreview: mapped.filter(c => c.stage !== 'reviewed').map(c => c.id), none: [],
};
// Every single-control-off variant too.
for (const c of mapped) scen['all-minus-' + c.id] = mapped.filter(x => x.id !== c.id).map(x => x.id);
for (const c of mapped) scen['only-' + c.id] = [c.id];

for (const [k, list] of Object.entries(scen)) {
  const on = new Set(list);
  let slip = 0;
  for (const f of F) {
    const r = E.simulate(f, C, on);
    const elig = C.filter(c => on.has(c.id) && c.catches.includes(f.n) && S.indexOf(c.stage) >= S.indexOf(f.stage));
    ok((r.caught === null) === (elig.length === 0), `${k} #${f.n}: caught iff an eligible control is on`);
    if (r.caught) {
      const minStage = Math.min(...elig.map(c => S.indexOf(c.stage)));
      ok(S.indexOf(r.caught.stage) === minStage, `${k} #${f.n}: earliest desk catches`);
      ok(ids.has(r.caught.control) && on.has(r.caught.control), `${k} #${f.n}: catching control is on`);
      ok(r.backups.length === elig.length - 1, `${k} #${f.n}: back-ups counted`);
    } else slip++;
    ok(E.depth(F, C, on)[f.n] === elig.length, `${k} #${f.n}: depth`);
    // Ledger: before the fraud's stage the books agree; from it on they follow the effect.
    r.ledger.forEach((row, i) => {
      if (i < S.indexOf(f.stage)) ok(row.truth === 100 && row.book === 100 && !row.note, `${k} #${f.n}: clean before stage`);
      else if (f.effect === 'short') ok(row.book === 80 && row.truth === 100, 'short');
      else if (f.effect === 'inflate') ok(row.book === 120, 'inflate');
      else if (f.effect === 'fictitious') ok(row.truth === 0 && row.book === 100, 'fictitious');
      else ok(row.book === row.truth && row.note, 'note effect');
    });
  }
  ok(E.slipped(F, C, on).length === slip, `${k}: slipped count`);
  if (k === 'none') ok(slip === 40, 'no controls: all 40 slip');
}
// Coverage and the data's own claims.
const cov = E.coverage(F, C);
ok(F.every(f => cov[f.n].length > 0), 'every method has at least one eligible control in Chapters V–XII');
for (const f of F) ok(['direct', 'inferred', 'none'].includes(f.level), `#${f.n} level`);
for (const f of F) for (const k of ['mech', 'modern', 'proc', 'weak', 'rec', 'principle', 'hist']) ok(f[k] && f[k].length > 8, `#${f.n} has ${k}`);
ok(new Set(F.map(f => f.modern)).size === 40, 'forty distinct modern comparisons');
ok(!F.some(f => /gap in the control matrix/i.test(JSON.stringify(f))), 'no generic "gap in the control matrix"');
console.log(`engine: ${Object.keys(scen).length} scenarios, ${checks} checks passed`);
console.log('pilot slips', E.slipped(F, C, new Set(scen.pilot)).join(',') || 'none', '| noreview slips', E.slipped(F, C, new Set(scen.noreview)).length);
