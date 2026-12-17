# Kautilya's Treasury

An interactive reading of the treasury, audit and embezzlement chapters of Kauṭilya's *Arthaśāstra*: Book II, Chapters V–XII. Each fact on the site cites its verse in Kangle's numbering (KA book.chapter.verse), and all of our own interpretation is labelled as such.

**Live site:** https://kautilya-treasury.vercel.app/

<p align="center"><img src="site/og.png" width="600" alt="The Kautilya's Treasury seal beside the title"></p>

## What is on the site

| View | What it does |
| --- | --- |
| **Money trail** (`#trail`) | Follows one payment from the field through collection, storage, the records office and the audit, desk by desk, with the officers, records and rules at each step. |
| **Chapters** (`#chapters/5` … `#chapters/12`) | One page per chapter, V to XII: its subject, key verses, people, records and rules. Some chapters have a small working tool (teachers' rule, decree types and proofreading, the examination desk, mint charges and leasing). |
| **Procedures** (`#processes`) | Eight procedures as swim-lane maps, with a step-by-step player. |
| **Fraud Lab** (`#fraud-lab`) | The forty ways of embezzlement in KA 2.8.20–21, run against 25 controls. Turn controls on and off and see which methods slip through, which desk catches each one, and how the sample ledger diverges. Each method has its own layered analysis: text, our reading, a modern parallel, the record trail and the gap. |
| **Glossary** (`#glossary`) | 111 terms in Devanagari, IAST and English, with a pronunciation guide, the verses each term appears in, related terms, and a verse index. |
| **Method** (`#method`) | Sources, how the text is shown, what counts as our reading, how the simulation works, and the open verification list. |

The site has two themes: a dark "archive" and a light "reading room". It works with a keyboard and a screen reader, honours reduced motion, and has no horizontal page overflow at any width tested, down to 360 px (see [docs/TESTING.md](docs/TESTING.md)).

## Repository layout

```
site/            The deployable site (Vercel serves this folder as-is)
  index.html       One self-contained file: fonts, data and scripts inlined (~960 KB)
  favicon.svg, favicon.ico, apple-touch-icon.png, og.png
  googlecbe791e0a9125b2e.html  Google Search Console ownership check; keep it in place
build/           Design and code
  style.css        Design tokens for both themes, layout and components
  logo.svg         The seal
  js/*.js          Simulation engine, views and hash router (concatenated in name order)
  build.py         Assembles site/index.html and site/favicon.svg
  test/            engine.test.js (Fraud Lab arithmetic), e2e.js (Playwright)
src/             Content and data
  build_data.py    Merges the content modules with the original data and the e-text,
                   checks every citation, writes src/data.json
  new_verses.py, content_frauds.py, content_terms.py, content_chapters.py
  parse_sarit.py   Regenerates sarit.json from sarit.xml
  sarit.xml        SARIT TEI e-text of the Arthaśāstra (CC BY-SA 3.0)
  sarit.json       Verse table extracted from it
  sham.txt, sham_9_12.txt, s1112.txt   Shamasastry 1915 translation (public domain), plain text
orig/            The site as it was before the redesign (original.html is the untouched backup)
scripts/         render-assets.js (og.png and raster icons from logo.svg), axe-audit.js (accessibility audit)
docs/            Method, sources, design, audit and testing notes
  sources/         Shamasastry 1915 PDF (public domain)
```

## Build and test

You need Python 3.10 or later (standard library only) and Node 18 or later. The tests use Playwright with Chromium.

Install the test dependency:

```bash
npm ci
```

```bash
npx playwright install chromium
```

Check the data and rebuild the site:

```bash
python3 src/build_data.py
```

```bash
python3 build/build.py
```

Run the tests:

```bash
node build/test/engine.test.js
```

```bash
node build/test/e2e.js
```

Preview locally at http://localhost:8000:

```bash
python3 -m http.server 8000 --directory site
```

After changing `build/logo.svg`, render the social card and icons again:

```bash
node scripts/render-assets.js
```

Run the accessibility audit (axe-core):

```bash
node scripts/axe-audit.js
```

`npm run build`, `npm test`, `npm run audit:a11y` and `npm run serve` run the same commands. CI (`.github/workflows/ci.yml`) regenerates the verse table, rebuilds, fails if the committed build is out of date, and runs both tests.

## Deployment

Vercel serves `site/` as a static site (`vercel.json`): no install or build step and a few security headers. Clean URLs are off so that Google can fetch the Search Console verification file at its exact `.html` address. Each push to `main` deploys to production.

PostHog analytics run only on the production host name, so local copies, previews and tests send nothing. See the privacy note in the site footer.

## Sources

- **Sanskrit:** R. P. Kangle's edition, through the SARIT e-text (Kyoto Joint Seminar base text, TEI by Richard Mahoney). CC BY-SA 3.0.
- **English:** R. P. Kangle, *The Kauṭilīya Arthaśāstra*, Part II (1963), quoted in short passages with verse numbers; R. Shamasastry, *Kautilya's Arthashastra* (1915), public domain.

Full details, licences and the list of points still to verify are in [docs/SOURCES.md](docs/SOURCES.md) and [NOTICE.md](NOTICE.md). Scans of Kangle's volumes, which are still in copyright, were used for checking only and are not in this repository.

## Licence

- **Code:** MIT ([LICENSE](LICENSE)).
- **The project's own writing, analysis and artwork:** CC BY 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
- **Sanskrit verses** from the SARIT e-text stay under CC BY-SA 3.0; **Kangle's translation** is quoted, not licensed; **Shamasastry 1915** is public domain. See [NOTICE.md](NOTICE.md).

## Documentation

- [docs/METHOD.md](docs/METHOD.md): how the text is read and shown, and how the simulation works
- [docs/SOURCES.md](docs/SOURCES.md): editions, licences, corrections to the e-text, open verification items
- [docs/DESIGN.md](docs/DESIGN.md): visual identity, tokens, typography, motion, accessibility
- [docs/AUDIT.md](docs/AUDIT.md): the UX and accessibility audit and what was fixed
- [docs/TESTING.md](docs/TESTING.md): what the tests cover and the latest results
- [CHANGELOG.md](CHANGELOG.md)
