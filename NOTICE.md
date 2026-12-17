# Notices and attribution

This repository contains material from several sources, each under its own terms. The project's own code is under the MIT licence ([LICENSE](LICENSE)); its own writing, analysis and artwork are under CC BY 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)). Everything listed below keeps its own terms.

## Sanskrit text: SARIT e-text (CC BY-SA 3.0)

`src/sarit.xml` is the SARIT edition of the *Arthaśāstra*, distributed under the [Creative Commons Attribution-ShareAlike 3.0 Unported](https://creativecommons.org/licenses/by-sa/3.0/) licence.

- Copyright (C) 2014–2018 SARIT.
- Copyright (C) 1992–1993 members of the Joint Seminar on "Law (dharma) and Society in Classical India", coordinated by Y. Ikari at the Institute for Research in Humanities, Kyoto University.
- Base e-text: Muneo Tokunaga et al., Kyoto University. Base edition: R. P. Kangle. Editing and conversion to TEI: Richard Mahoney, Indica et Buddhica. Markup update: Jinkyoung Choi.
- Source: https://github.com/sarit/SARIT-corpus/blob/master/kautalyarthasastra.xml

`src/sarit.json` and the Sanskrit verses in `src/data.json` and `site/index.html` are adapted from it: extracted by `src/parse_sarit.py`, with three typing slips corrected by `src/build_data.py` (listed in [docs/SOURCES.md](docs/SOURCES.md)). Under the ShareAlike condition, these adapted verse texts are shared under CC BY-SA 3.0. SARIT does not endorse this project.

## English translations

- **R. Shamasastry, *Kautilya's Arthashastra*** (Bangalore: Government Press, 1915). Public domain. The plain text in `src/sham.txt`, `src/sham_9_12.txt` and `src/s1112.txt` and the PDF in `docs/sources/` are from this translation.
- **R. P. Kangle, *The Kauṭilīya Arthaśāstra*, Part II** (University of Bombay, 1963). Still in copyright. The site quotes it only in short passages (40 words or fewer each), always with the verse number, for scholarly commentary. The scans used for checking are **not** included in this repository.

## Fonts (SIL Open Font License 1.1)

The site embeds subsets of these fonts as base64 WOFF2 in `site/index.html` (taken from `orig/style.css`):

- **Mukta**: Copyright Ek Type.
- **Source Serif 4**: Copyright Adobe.
- **Tiro Devanagari Sanskrit**: Copyright Tiro Typeworks.

All three are licensed under the [SIL Open Font License, Version 1.1](https://openfontlicense.org/open-font-license-official-text/).

## Third-party script

The site loads the PostHog JavaScript snippet (analytics) on the production host only. PostHog's terms apply to that service.
