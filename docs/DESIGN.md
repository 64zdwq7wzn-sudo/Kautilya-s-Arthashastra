# Design

## Direction

The site should feel like a working archive: ledgers, palm-leaf slips and seals, laid out with the clarity of a modern reference tool. It avoids two looks on purpose: the generic SaaS dashboard, and the stereotyped "ancient India" template with temple arches, saffron and ornament. The decoration stays quiet so that reading comes first.

## Identity

- **The seal** (`build/logo.svg`): a dark ink disc with gold rings, showing a shaven head in profile with the *śikhā* lock knotted at the crown, above a bound palm-leaf manuscript. It appears in the header, footer, favicon (`favicon.svg` and `favicon.ico`), home-screen icon (`apple-touch-icon.png`) and social card (`og.png`). `scripts/render-assets.js` renders the raster versions.
- **Header strip:** a thin band of gold ticks under the header, like the ruled edge of a ledger.
- **Verse slips:** verses are set on palm-leaf slips with binding holes.
- **Stage seals:** the four desks (collected, stored, recorded, reviewed) have stamped seal markers.

## Themes

The two themes are sets of CSS custom properties in `build/style.css`, chosen by `data-theme` on `<html>`. The site follows the system preference until the reader picks a theme with the toggle; the choice is kept in `localStorage` (`kt-theme`). An inline script in the head applies it before first paint, so the page never flashes the wrong theme.

| Token | Dark "archive" | Light "reading room" |
| --- | --- | --- |
| `--bg` | `#10132A` ink indigo | `#F2EAD8` parchment |
| `--surface` | `#1A1F3F` | `#FBF7EC` |
| `--text` / `--text-2` | `#F2EADA` / `#C9C0AD` | `#271B12` / `#56443A` |
| `--accent` | `#D9A94E` gold | `#7A510C` dark gold |
| `--ok` (caught) | `#72C9A9` copper green | `#22644F` |
| `--bad` (slipped) | `#EC8A66` terracotta | `#A8432A` |
| `--leaf` (verse slip) | `#EADCBC` | `#FFFBF0` |
| `--focus` | `#F4D58F` | `#1F2A7A` |

Every text and control colour pair meets WCAG 2.1 AA contrast in both themes (checked with axe-core; see [TESTING.md](TESTING.md)).

## Typography

| Role | Typeface | Notes |
| --- | --- | --- |
| Display and Devanagari | Tiro Devanagari Sanskrit 400 | Titles, terms, chapter heads |
| Reading text, IAST and translations | Source Serif 4 400, 600, italic 400 | IAST verses are italic; translations are roman |
| Interface | Mukta 400, 600 | Navigation, buttons, labels, data |

The fonts are embedded as base64 WOFF2 subsets, so the page makes no font requests. The reading measure is 68ch. Devanagari, IAST, translation and our commentary each have their own style, so they cannot be confused (see [METHOD.md](METHOD.md)).

## Layout

- The content column is at most 80rem wide, with a sticky header.
- Breakpoints are at 1180, 980, 860 and 560 px.
- On phones, the tab bar scrolls sideways and centres the active tab.
- Wide content (process lanes, tables and the 40 × 25 control matrix) scrolls inside its own focusable region, never the page.
- In the Fraud Lab below 980 px, the method detail comes first and the method picker moves below it.

## Motion

Motion explains a change; it is not decoration:

- views fade in
- on the money-trail map, a coin travels the loop of the four desks
- in the procedure player, the token slides from step to step
- a caught method gets a stamp

Durations are 0.16 s, 0.32 s and 0.6 s with ease-out curves. With `prefers-reduced-motion: reduce`, CSS animations and transitions are switched off, the coin stays still, scrolling jumps instead of gliding, and the procedure player advances more slowly (every 4 s instead of 2.6 s).

## Accessibility

- A skip link and landmarks. The page has one `h1` (the site title); each view opens with an `h2`, and no heading level is skipped.
- Hash routing that sets `aria-current` and the document title on every view.
- Every button and control has an accessible name, and each name contains its visible text (WCAG 2.5.3).
- The term pop-up closes with Escape and returns focus to the term.
- Arrow keys work on the process lanes.
- A live region announces simulation results.
- Focus rings show in both themes, and buttons, checkboxes and list items are at least 44 px tall.
- Sanskrit is marked `lang="sa"` (Devanagari) or `lang="sa-Latn"` (IAST).
