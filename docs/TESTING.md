# Testing

Every number on this page comes from an actual run, not an estimate. The latest results come from the commit that added this file, run on Linux in Chromium (Playwright 1.63).

## Summary

| Check | Command | Result |
| --- | --- | --- |
| Data and citations | `python3 src/build_data.py` | 199 verses, 111 terms, 24 roles, 79 rules, 25 controls, 8 processes; no missing citations |
| Verse table reproducible | `python3 src/parse_sarit.py` | 5,386 verses, byte-identical to the committed `sarit.json` |
| Build reproducible | `python3 build/build.py` | `site/index.html` byte-identical to the committed file |
| Engine | `node build/test/engine.test.js` | **46 scenarios, 14,505 checks passed** |
| End to end | `node build/test/e2e.js` | **1,473 checks, 0 failed**, no console errors |
| End to end, live site | `SITE_URL=https://kautilya-treasury.vercel.app/ node build/test/e2e.js` | **1,473 checks, 0 failed** against the production deployment. The served `index.html` is byte-identical to `site/index.html`. |
| Listen buttons | `node build/test/tts.test.js` | **124 checks, 0 failed**: all 111 glossary terms and five pop-ups play under each speech-engine behaviour below |
| Accessibility | `node scripts/axe-audit.js` (axe-core 4.14, default rule set: WCAG 2.0/2.1 A and AA plus best practice), 11 routes × 2 themes × 2 widths | One finding left, a known false positive (see below) |
| Social card and icons | `node scripts/render-assets.js` | Pixel-identical to the committed images |

CI (`.github/workflows/ci.yml`) runs all of these except the axe audit and the asset render on every push and pull request.

## Engine test (`build/test/engine.test.js`)

The test loads the simulation block of `build/js/00-core.js` and runs it under 46 scenarios: the four presets, each control on its own, and each control removed. For every method in every scenario, it checks the following.

- A method is caught exactly when an eligible control is on. A control is eligible if it is mapped to the method and sits at or after the method's stage.
- The catching control is at the earliest such desk, with ties going to the lower id. The back-ups are the other eligible controls.
- The ledger figures follow the method's effect from its stage onwards.
- The slipped, coverage and depth counts agree with each other.
- Content: every method has a level and filled text, modern-comparison and gap fields. The 40 modern comparisons are distinct, and none says "gap in the control matrix".

Key results: with every control on, nothing slips. With Chapters V–VIII only, nothing slips. With no review desk, 18 methods slip.

## End-to-end test (`build/test/e2e.js`)

The test drives the built `site/index.html` in Chromium and reads the DOM. With `SITE_URL` set, it tests a deployed copy instead; analytics requests are answered locally, so test runs are not counted as visits.

1. **Overflow and clipping.** It visits 23 routes (every view, every chapter, every procedure, two methods, a term and a verse) at 1440, 1280, 1024, 768, 390 and 360 px, in both themes at 360 px, with every verse slip opened. It fails on page-level horizontal overflow or on text clipped by its container. Elements meant to scroll and visually hidden text are excluded.
2. **Navigation.** Every tab sets `aria-current` and the document title, and an unknown route falls back to the money trail.
3. **Money trail.** Desks, record stamps and the hand-on buttons.
4. **Procedures.** Every step of all eight, by button and by arrow key, plus Play and Pause.
5. **Fraud Lab.**
   - All 40 methods are compared with the engine.
   - Each control is switched off on its own.
   - The four scenarios and the "Custom set" badge, the what-if buttons, the risk filters, the slip-only switch, the coverage dots and the matrix.
6. **Glossary.**
   - Search in English, IAST with and without diacritics, and Devanagari, plus the empty state.
   - The category, chapter and letter filters, the pronunciation guide, related terms and the verse index.
   - The Listen button gives honest feedback: it either speaks or says that no voice is installed.
7. **Chapters.** All eight pages and every tool in IX–XII: sliders, decree types, the proofreading checklist, the examination desk and the fee calculator.
8. **Verses and terms.** Verse slips, inline verse chips, and the term pop-up (Escape closes it and returns focus).
9. **Theme.** The toggle works and survives a reload.
10. **Keyboard.** The skip link moves focus to the content, focus is visible, and every button and form control has an accessible name.
11. **Reduced motion.** Record stamps show at once, the coin does not travel, and no stamp animation plays.
12. **Links and errors.** No in-page link points to an unknown route, and the whole run logs no console errors.

## Listen-button test (`build/test/tts.test.js`)

Headless Chromium has no speech voices, so the test gives the page a stand-in speech engine and clicks every term's Listen button in turn, the way a visitor browses, then checks that the term's Devanagari actually started. It repeats this under five behaviours that real browsers show:

1. **late:** the voice list is empty until a moment after the page opens (Chrome, Android).
2. **race:** a word started straight after another is stopped is silently dropped (Chrome).
3. **remote:** the online Google Hindi voice fails, while the device's own Hindi voice works.
4. **langonly:** no Hindi voice is listed, but speech marked as Hindi plays anyway (some phones).
5. **none:** nothing can play; the page must say so under the button.

Against the previous build, half the words failed under 1 and 2, every word failed under 3 and 4, and under 5 the explanation never appeared. Now all pass.

## Accessibility audit (axe-core)

`scripts/axe-audit.js` runs axe-core 4.14 with its default rule set: WCAG 2.0 and 2.1 A and AA, plus best practice. It covers 11 routes in both themes at 1280 and 390 px, with every `<details>` opened. The routes are: the money trail, chapters V and IX–XII, a procedure step, a Fraud Lab method, a glossary term, a verse in the verse index, and the method page.

The findings and their fixes are listed in [AUDIT.md](AUDIT.md). After the fixes, one result remains:

- **skip-link (moderate), 390 px only, false positive.** The site routes with hashes, so the "Money trail" tab links to `#trail`. axe treats that link as a skip link and finds no element with id `trail`. The real skip link, "Skip to content", points to `#view` and works; the e2e test covers it.

Run it with `npm run audit:a11y`. It is not in CI, because the one known false positive would fail the run.

## Not covered by automated tests

- Real screen readers (NVDA, VoiceOver, TalkBack). The structure was checked through the accessibility tree and axe, not by listening.
- Browsers other than Chromium (Firefox, Safari).
- The Listen button on real devices: the test checks that playback starts under each engine behaviour, but not the sound itself, which depends on the voices installed on the device.
- Whether the content is accurate. That rests on the sources and on the verification list in [SOURCES.md](SOURCES.md).
