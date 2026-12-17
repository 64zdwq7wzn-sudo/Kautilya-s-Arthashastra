# Changelog

## Unreleased

- Licences: MIT for the code (`LICENSE`), CC BY 4.0 for the project's own writing, analysis and artwork (`LICENSE-CONTENT.md`). Third-party material keeps its own terms (`NOTICE.md`).
- Listen buttons fixed. Many words did not play because Chrome drops a word started straight after another is stopped, the voice list can still be empty when the page opens, and an online Hindi voice can fail. Playback now waits for the voices, tries the device's own voices before online ones, retries a word that does not start, falls back to plain Hindi speech, and keeps the word playing until it ends. The "no voice installed" message now actually appears under the button. New test `build/test/tts.test.js` clicks every term's Listen button under five engine behaviours.
- Chapters IX–XII checked against Kangle's printed volumes. Sanskrit: every cited verse read against Part I (1960); eleven e-text slips corrected, including two missing words (KA 2.10.62, 2.11.60) and a missing syllable (KA 2.12.37). English: every quote compared with the 1963 scan; three corrected (KA 2.9.16, 2.11.1, 2.11.34). Devanagari of all terms and chapter titles regenerated from the IAST and confirmed. Method page and `docs/SOURCES.md` updated; the specialist list is down to numbering, *parigha*, three edition readings and our own mappings.
- Google Search Console verification file in `site/`; Vercel clean URLs turned off so Google fetches it at its exact address.

## 2.0.0 (2026-12-17)

This release redesigns the site and extends it from Chapters V–VIII to Chapters V–XII of Book II. The site before the redesign is kept, untouched, in `orig/original.html`.

### Added

- **Chapters IX–XII:**
  - 106 more verses, giving 199 in all
  - 13 more roles, 2 records, 4 procedures, 31 rules
  - controls C-21 to C-25
- **Chapters view:** one page per chapter, V to XII. IX–XII each have a working tool:
  - IX: the teachers' rule, and the three ways of consuming revenue
  - X: decree types, and a proofreading checklist of the excellences and defects of writing
  - XI: an examination desk for gems and pearls
  - XII: mint charges, the lease-or-work decision, and the ten heads of mine revenue
- **Fraud Lab:**
  - a layered write-up for each of the 40 methods, each with its own modern comparison
  - scenarios, risk filters and a slip-only switch
  - a what-if panel, and a note after each toggle saying which methods changed
  - a depth-of-defence chart, a breakdown by risk, a control summary and the full matrix
- **Glossary:**
  - 111 terms, up from 36
  - a pronunciation guide and a Listen button (device voice, labelled as an approximation)
  - search in English, IAST and Devanagari, with filters by category, chapter and letter
  - a verse index grouped by chapter
- **Money trail:** each stage shows who handles the payment, the record created and its fields, and who is accountable, with notes on what IX–XII add.
- **Themes:** a dark "archive" and a light "reading room". The site follows the system setting and remembers the reader's choice.
- **Identity:** the seal logo, favicons, a home-screen icon and a social card.
- **Tooling:**
  - an engine test and a Playwright e2e test
  - a SARIT parser, an asset renderer and an axe audit script
  - CI, and Vercel configuration
- **Docs:** README, NOTICE, and method, sources, design, audit and testing notes.

### Changed

- New visual system: design tokens, typography, verse slips and stage seals.
- The hero quote of KA 2.8.1 now follows Kangle's wording exactly.
- Procedures went from four to eight, and the arrow keys step through them.
- The general deterrents (C-17 to C-20) are listed without switches, because they catch no specific method.
- Contrast, heading order, accessible names and keyboard access to scrolling regions were fixed (see `docs/AUDIT.md`).

### Fixed

- Methods that no control caught showed "a gap in the control matrix" as their modern comparison.
- Text overflowed and was clipped at narrow widths.
- On/off switches for C-17 to C-20 changed nothing.

### Unchanged

- Every original verse, term, role, record, process, rule and control is still present. Fraud descriptions, verse translations and control mappings were left as they were.
- The PostHog analytics snippet is kept verbatim and runs only on the production host.
