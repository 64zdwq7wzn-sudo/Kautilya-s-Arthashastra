# Method

This file describes how the site reads the *Arthaśāstra*, how it presents the text, and how the Fraud Lab simulation works. The site's own **Method** page (`#method`) carries the same content for readers.

## Scope

Book II, Chapters V–XII. The selection follows the money: stores (V), revenue (VI), records and audit (VII), embezzlement (VIII), inspection of officers (IX), written orders (X), the treasury's precious articles (XI), and the mines and factories that feed it (XII). The other chapters of Book II are outside scope.

## Citation

- Each fact carries its verse in Kangle's numbering: **KA book.chapter.verse** (for example KA 2.8.20).
- No chapter is reproduced in full. Each quotation is 40 words or fewer, and longer verses are cut with an ellipsis.
- `src/build_data.py` checks every citation on every build. A fact that cites a verse missing from the e-text stops the build.

## How the text is shown

Each kind of text has its own style:

- **Devanagari** for titles and terms.
- **IAST** transliteration, in italics, for verses. This is the e-text's analysed form: words are split at sandhi and compound members are marked with a middle dot (·).
- **English translation** in roman type: Kangle 1963 first, Shamasastry 1915 where useful. Where they differ in substance, both are shown with a one-line note (for example the fines in Ch. VIII and the "secret treatment" of precious articles in Ch. XI).
- **Our commentary** is never styled as a quotation.

## Four kinds of statement

Each fraud method, and every comparison elsewhere on the site, keeps these apart:

1. **Text:** the quotation and its translation, with the verse.
2. **Our reading:** what the text implies, with the verses it rests on.
3. **Modern parallel:** a present-day comparison. It is never a claim about Kauṭilya.
4. **Record and gap:** the record that would show the act, and what the selected chapters leave open.

Anything the text does not say outright is labelled **Our reading**. That includes:

- the grouping of the forty methods into nine risk categories
- the stage each method targets and its effect on the books
- which control catches which method
- the role of the king where the text says only "he"
- a few steps that join steps the text does state

## Coverage of the forty methods

| Level | Methods | Meaning |
| --- | --- | --- |
| Direct | 31 | A control in Chapters V–XII addresses the method in so many words. |
| Inferred | 7 | A control plausibly reaches the method, by our reading. |
| None | 2 (methods 23 and 24) | "Not explicitly established in the selected chapters." |

## The simulation

The engine (`build/js/00-core.js`, the block before `// Shared UI helpers`) is a set of pure functions. `build/test/engine.test.js` loads that same block under Node.

- **Stages.** Each method happens at one desk: *collected* → *stored* → *recorded* → *reviewed*. Of the forty, 16 happen at collection, 4 in store and 20 in the records.
- **Sample ledger.** The text gives no totals, so the ledger uses a sample payment of 100 paṇas. The effects are:
  - *short*: the books show 80
  - *inflate*: the books show 120
  - *fictitious*: the books show 100 against nothing
  - *delay*: entered 30 days late
  - *substitute*: lower-value goods are put in place of the real ones
- **Catching.** A control can catch a method only at or after the stage where the method happens. Of the controls in force, the earliest desk catches first. At the same desk, the lower control number wins. The other eligible controls are listed as back-ups.
- **Controls.** There are 25:
  - C-01 to C-20 come from Chapters V–VIII.
  - Of these, C-17 to C-20 are general deterrents (sureties, fines, fit officers, the treasury first). They are linked to no method, so they have no on/off switch.
  - C-21 to C-25 come from Chapters IX–XII.
- **Results.** With every control on, all 40 methods are caught. Chapters V–VIII alone also catch all 40; the new controls reduce the number of methods that rest on a single control. Without the review desk, 18 methods slip through.

## Business-analysis artefacts

The same data model (verses, terms, roles, records, processes, rules, frauds, controls, chapters) yields:

- as-is process maps (the eight procedures)
- a rules catalogue (79 rules)
- a risk and control matrix (40 × 25)

## Pronunciation

The pronunciation guides are generated from the IAST by one fixed rule set. They are consistent but simplified. The **Listen** button uses your device's own speech voice (Hindi where available) to read the Devanagari. It is an approximation, not a trained Sanskrit recitation, and it needs no outside service. Where no suitable voice is installed, the page says so.
