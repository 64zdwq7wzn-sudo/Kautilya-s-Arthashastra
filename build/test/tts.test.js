// Listen-button test (Playwright, Chromium). Run: node build/test/tts.test.js
// Headless Chromium has no speech voices, so the page gets a stand-in speechSynthesis that behaves like the
// real engines do when things go wrong. Every glossary term's Listen button is clicked in turn, quickly,
// the way a visitor browses, and the test checks that each term's Devanagari actually started playing.
//
// Engine behaviours reproduced (all seen in real browsers):
//   late     - getVoices() is empty until 'voiceschanged' fires after page load (Chrome, Android).
//   race     - speak() straight after cancel() is silently dropped while the old word is still sounding (Chrome).
//   remote   - the online "Google" Hindi voice fails with 'synthesis-failed'; the device's own voice works (Chrome offline/flaky).
//   langonly - no Hindi voice is listed, but an utterance with lang 'hi-IN' plays anyway (Android Chrome, some iOS).
//   none     - no Hindi voice at all and lang-only speech fails: the page must say so.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const URL = process.env.SITE_URL || 'file://' + path.join(ROOT, 'site/index.html');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data.json'), 'utf8'));
if (process.env.TERMS) D.terms = D.terms.slice(0, +process.env.TERMS); // quick run on the first N terms

function mock(scenario) {
  const S = scenario;
  const V = (name, lang, local) => ({ name, lang, localService: local, voiceURI: name, default: false });
  const all = S === 'none' || S === 'langonly' ? [V('Samantha', 'en-US', true)]
    : S === 'remote' ? [V('Google हिन्दी', 'hi-IN', false), V('Lekha', 'hi-IN', true), V('Samantha', 'en-US', true)]
    : [V('Lekha', 'hi-IN', true), V('Samantha', 'en-US', true)];
  let ready = S !== 'late' && S !== 'race';
  const listeners = [];
  const log = (window.__tts = { started: [], spoken: [] });
  let current = null, lastCancel = -1e9, endTimer = null;
  const synth = {
    get speaking() { return !!current; }, get pending() { return false; }, paused: false,
    getVoices() { return ready ? all.slice() : []; },
    addEventListener(t, f) { if (t === 'voiceschanged') listeners.push(f); },
    removeEventListener(t, f) { const i = listeners.indexOf(f); if (i >= 0) listeners.splice(i, 1); },
    resume() {}, pause() {},
    cancel() {
      if (current) { const u = current; current = null; clearTimeout(endTimer); lastCancel = performance.now(); setTimeout(() => u.onerror && u.onerror({ error: 'interrupted' }), 0); }
    },
    speak(u) {
      log.spoken.push(u.text);
      if ((S === 'race' || S === 'late') && performance.now() - lastCancel < 40) return; // dropped: no events at all
      const v = u.voice;
      const hindi = v ? /^hi/i.test(v.lang) : /^hi/i.test(u.lang || '');
      const fails = (v && v.localService === false && S === 'remote') || (!hindi) || (!v && S === 'none');
      setTimeout(() => {
        if (fails) { u.onerror && u.onerror({ error: 'synthesis-failed' }); return; }
        current = u; log.started.push(u.text); u.onstart && u.onstart({});
        endTimer = setTimeout(() => { if (current === u) { current = null; u.onend && u.onend({}); } }, 700);
      }, v && v.localService === false ? 120 : 20);
    },
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.voice = null; this.rate = 1; };
  if (!ready) setTimeout(() => { ready = true; listeners.slice().forEach(f => f({})); }, 600);
}

const fails = [];
let n = 0;
const check = (c, m) => { n++; if (!c) fails.push(m); };

(async () => {
  const b = await chromium.launch();
  for (const S of ['late', 'race', 'remote', 'langonly', 'none']) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route(/posthog\.com/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    await ctx.addInitScript(mock, S);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL + '#glossary/' + D.terms[0].id);
    await p.waitForTimeout(150); // a visitor who clicks Listen straight away, before the voices have loaded
    const missed = [];
    for (const t of D.terms) {
      await p.evaluate(id => { location.hash = '#glossary/' + id; }, t.id);
      await p.waitForSelector('.gl-detail .say');
      await p.click('.gl-detail .say');
      // wait until this word starts, or the page explains why it cannot play
      const ok = await p.waitForFunction(dv => window.__tts.started.includes(dv) || (document.querySelector('.gl-detail .say-msg') || {}).textContent,
        t.deva, { timeout: 6000 }).then(() => true, () => false);
      const started = await p.evaluate(dv => window.__tts.started.includes(dv), t.deva);
      const msg = await p.textContent('.gl-detail .say-msg');
      if (S === 'none') check(!started && /voice/i.test(msg || ''), `${S}: ${t.id} should explain that no voice is available`);
      else if (!started) missed.push(t.id + (ok ? ' (' + (msg || '').slice(0, 50) + ')' : ' (timeout)'));
      await p.waitForTimeout(S === 'race' ? 300 : 80); // the next click lands while this word is still sounding
    }
    if (S !== 'none') check(missed.length === 0, `${S}: ${missed.length}/${D.terms.length} terms did not play: ${missed.slice(0, 6).join(', ')}`);
    // The term pop-up in prose uses the same button.
    if (S !== 'none') {
      await p.evaluate(() => { location.hash = '#chapters/11'; });
      await p.waitForTimeout(300);
      const links = await p.$$('button.term');
      let popOk = 0, tried = 0;
      for (const l of links.slice(0, 5)) {
        await l.click(); await p.waitForSelector('.pop .say');
        const dv = await p.textContent('.pop h4 .dv');
        const before = await p.evaluate(() => window.__tts.started.length);
        await p.click('.pop .say'); tried++;
        if (await p.waitForFunction(([d, k]) => window.__tts.started.length > k && window.__tts.started.slice(k).includes(d), [dv, before], { timeout: 6000 }).then(() => true, () => false)) popOk++;
        await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      }
      check(tried > 0 && popOk === tried, `${S}: pop-up Listen played ${popOk}/${tried}`);
    }
    check(errs.length === 0, `${S}: page errors ${errs.join(' | ')}`);
    console.log(`${S}: done`);
    await ctx.close();
  }
  await b.close();
  console.log(`tts: ${n} checks, ${fails.length} failed`);
  fails.forEach(f => console.log('  FAIL ' + f));
  process.exit(fails.length ? 1 : 0);
})();
