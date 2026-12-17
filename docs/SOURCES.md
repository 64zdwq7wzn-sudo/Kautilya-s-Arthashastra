# Sources

## Editions used

| Role | Edition | Status | In this repository |
| --- | --- | --- | --- |
| Sanskrit | R. P. Kangle, *The Kauṭilīya Arthaśāstra*, Part I (critical edition), University of Bombay. The e-text follows the 2nd ed. (1969). Through the SARIT e-text ([GitHub](https://github.com/sarit/SARIT-corpus/blob/master/kautalyarthasastra.xml)). | CC BY-SA 3.0 (SARIT) | `src/sarit.xml`, extracted to `src/sarit.json` |
| Primary translation | R. P. Kangle, *The Kauṭilīya Arthaśāstra*, Part II (English translation), University of Bombay, 1963. Chapters V–XII are on pp. 82–126. | In copyright | Short quotations only, with verse numbers. The scan is **not** included. |
| Secondary translation | R. Shamasastry, *Kautilya's Arthashastra*, Bangalore: Government Press, 1915 ([Wikisource](https://en.wikisource.org/wiki/Arthashastra/Book_II)). | Public domain | `docs/sources/Shamasastry-1915-Kautilyas-Arthashastra.pdf`, plain text in `src/sham*.txt` and `src/s1112.txt` |

Chapters V–VIII of the Sanskrit were checked against Kangle Part I, 1st ed., Bombay 1960 ([archive.org scan](https://archive.org/details/asah_artha-shastra-part-1-r.-p.-kangle), pp. 40–46). Kangle's English was checked against the [Part II scan](https://archive.org/details/OdAH_artha-shastra-part-2-r.-p.-kangle).

## The verse table

`src/parse_sarit.py` reads every labelled paragraph (`<p>`) and verse line (`<l>`) in `sarit.xml`. It:

- drops notes, labels and verse numbers
- joins half-verses (labels such as `KAZ02.5.22a`, `KAZ01.8.29ab`) with " / "
- writes `{"KA b.c.v": text}` for 5,386 verses

The output reproduces the committed `sarit.json` byte for byte, and CI checks this on every push.

## Corrections to the e-text

`src/build_data.py` corrects three typing slips when it builds the data:

- "puruWa" → *puruṣa*
- a stray digit after *madhu* in KA 2.9.32
- "āakaraṃ" → *ākaraṃ* in KA 2.12.22

## Verse counts

The table compares the verses cited on the site with each chapter's length in the e-text.

| Chapter | V | VI | VII | VIII | IX | X | XI | XII |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Verses in the e-text | 22 | 28 | 41 | 32 | 36 | 63 | 119 | 37 |

The site cites 199 verses in all: the 93 cited before the redesign plus 106 new ones.

## Needs verification by a specialist

The site's Method page carries the same list.

1. **Kangle's English for Chapters IX–XII** was transcribed by eye from the 1963 scan. Spot-check it against the print.
2. **The Sanskrit of Chapters IX–XII** is the e-text as published. Unlike V–VIII, it has not been read against Kangle's printed Part I.
3. **Devanagari spellings** of the new glossary terms and chapter titles were written for this site from the IAST.
4. **Numbering.**
   - KA 2.11.116–119: Kangle prints these as 116–117; the e-text numbers them 116–119.
   - KA 2.12.35–36 is one stanza in Kangle's translation.
5. **The sense of *parigha* in KA 2.12.35–36 is disputed.** The commentators read it as an inspection fee. Kangle thinks that unlikely and reads a tax on articles only the state could make (his note on 2.12.35–36, Part II p. 126).
6. **All control-to-method mappings, risk categories and coverage levels** are our reading and are labelled so on the site.
