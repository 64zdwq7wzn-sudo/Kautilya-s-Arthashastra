# UX and accessibility audit

The audit covers two things: the site as it was before the redesign (`orig/original.html`, Chapters V–VIII), and problems that testing found in drafts of the redesign, which were fixed before release. Each item gives what was found and what was done.

## Content and accuracy

| Found | Done |
| --- | --- |
| Methods that no control caught showed "Modern comparison: a gap in the control matrix" in place of a comparison. | Each of the 40 methods now has its own comparison; no two share one. The engine test checks that all 40 are distinct and that the old phrase never appears. |
| The hero misquoted KA 2.8.1. | It now uses Kangle's wording: "All undertakings are dependent first on the treasury" (KA 2.8.1, tr. Kangle). |
| The fraud write-ups were not split by kind of statement. | They are now in labelled layers: text, our reading, modern parallel, record trail and gap. See [METHOD.md](METHOD.md). |
| The glossary had 36 terms and no pronunciation. | It now has 111 terms with Devanagari, IAST, meaning, significance, modern comparison, related terms and a pronunciation guide. The verse index is grouped by chapter. |
| The site covered Chapters V–VIII only. | It now covers V–XII: 199 verses (up from 93), 24 roles (11), 7 records (5), 8 procedures (4), 79 rules (48) and 25 controls (20). |
| During the redesign, a section heading was drafted with a Sanskrit phrase that is not in the text. | It was replaced with the e-text's own heading, अध्यक्षप्रचारः. |
| The new glossary entry for *parigha* first gave only one sense. | It now gives both readings, the commentators' and Kangle's, with the reference (checked against Kangle Part II, p. 126). |

Nothing that was in the original was removed. A script compared the data before and after: all 93 original verses, 36 terms, 11 roles, 5 records, 4 processes, 48 rules and 20 controls are still present. Fraud descriptions, verse translations and control mappings are unchanged.

## Interaction

| Found | Done |
| --- | --- |
| Controls C-17 to C-20 had on/off switches that changed nothing, because they are linked to no method. | They are now listed as general deterrents, without switches, and the page says why. |
| No way to see the effect of one control on one method. | Added a "what if" panel with a switch for each mapped control, and a note after each toggle listing the methods whose outcome changed. |
| No overview of coverage. | Added scenarios (all controls, Chapters V–VIII only, no review desk, no controls, plus "Custom set"), risk filters, a depth-of-defence chart, a breakdown by risk, a control summary and the full matrix. |
| The procedure map had no keyboard stepping. | The left and right arrow keys step through the lanes; Play and Pause are buttons with state. |
| There was one theme only. | Added the light "reading room" theme. The site follows the system setting and remembers the reader's choice. |

## Layout and overflow

| Found | Done |
| --- | --- |
| Text and tables overflowed or were clipped at narrow widths. | Every route was checked at 1440, 1280, 1024, 768, 390 and 360 px (and spot-checked at 320 px) with every verse slip opened. There is now no page overflow and no clipped text. Wide tables, lanes and the matrix scroll inside their own regions. |
| In a draft, a decorative line under the desks ran through the desk labels. | Removed. |
| In a draft, the ruled strip under the header overlapped content as it scrolled. | It now sits inside the header. |
| In the redesigned Fraud Lab on narrow screens, the method picker pushed the analysis far down the page. | Below 980 px, the analysis comes first. |

## Accessibility (axe-core 4 and manual checks)

| Found | Done |
| --- | --- |
| Buttons and switches with no accessible name. | Every control is named; the e2e test fails on any unnamed control. |
| Accessible names that did not contain the visible text (brand link, map nodes, chapter rail): WCAG 2.5.3 *label in name*. | Removed the overriding `aria-label`s; extra context is given in visually hidden text inside the visible label. |
| Low contrast: dead desks (opacity), the light-theme accent on code, the counts in chips and the light-theme "caught" green. | Opacity removed (dead desks are now dashed on a sunken surface); light `--accent` darkened to `#7A510C` and `--ok` to `#22644F`; chip counts at full opacity. |
| Glossary letter groups jumped from `h2` to `h4`. | They are now `h3`. |
| Scrollable tables and matrix could not be reached by keyboard. | Each is a focusable, labelled region (`tabindex="0"`, `role="region"`). |

### Known false positive

At 390 px, axe reports **skip-link (moderate)** on the "Money trail" tab, `<a href="#trail">`. The site uses hash routes, so `#trail` is a route, not an in-page anchor. axe takes the first in-page link to be a skip link and finds no element with that id. The real skip link ("Skip to content", targeting `#view`) works and is covered by the e2e test.

## Fonts

The styles asked for Mukta 700 and Source Serif 4 italic 600, which are not embedded, so browsers faked them by thickening or slanting the glyphs. They now use the embedded Mukta 600 and Source Serif 4 italic 400.
