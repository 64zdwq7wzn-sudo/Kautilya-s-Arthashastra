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

`src/build_data.py` corrects fourteen slips when it builds the data. Three are typing slips:

- "puruWa" → *puruṣa*
- a stray digit after *madhu* in KA 2.9.32
- "āakaraṃ" → *ākaraṃ* in KA 2.12.22

Eleven were found by reading every cited verse of Chapters IX–XII against Kangle's printed Part I (1960, pp. 46–58). They are in `SA_FIX`:

| Verse | E-text | Kangle 1960 |
| --- | --- | --- |
| KA 2.10.42 | *pareṣu*, *nṛpter* | *pureṣu*, *nṛpater* |
| KA 2.10.62 | *varga.karaṇaṃ ca-avarga.kriyā* | *varga.karaṇaṃ **varge** ca-avarga.kriyā* |
| KA 2.11.1 | *phalguṃ* | *phalgu* |
| KA 2.11.33 | *achaḥ* | *acchaḥ* |
| KA 2.11.35 | *śśukti* | *śukti* |
| KA 2.11.41 | *nirāśri* | *niraśri* |
| KA 2.11.60 | *asampluta.dhūmaṃ vimarda.saham* | *asampluta.dhūmaṃ **sama.gandhaṃ** vimarda.saham* |
| KA 2.12.1 | *abhuta.pūrvaṃ* | *abhūta.pūrvaṃ* |
| KA 2.12.26 | *aṣṭa.bhāgikam, śatam* | *aṣṭa.bhāgikaṃ śatam* |
| KA 2.12.32 | *aniṣṛṣṭa* | *anisṛṣṭa* |
| KA 2.12.37 | *ākara.prabhaḥ* | *ākara.prabhavaḥ* |

Kangle's English confirms the two missing words ("not making a group where there should be a group"; "of a uniform fragrance").

Three readings differ but are kept as in the e-text, because the e-text may follow Kangle's second edition (1969):

- KA 2.10.3 *lekhana.vācana* (1960: *lekha.vācana*)
- KA 2.10.57 *lekha.doṣaḥ* (1960: *lekha.doṣāḥ*)
- KA 2.10.58 *kāla.pattrakam* (1960: *kāla.patrakam*)

## How Chapters IX–XII were checked

- **Kangle's English:** every quote was compared word by word with a machine reading (OCR) of the 1963 scan, pp. 102–126, and each mismatch was read on the page image. Three quotes were corrected: KA 2.9.16 ("should be punished"), KA 2.11.1 ("to be received into the treasury") and KA 2.11.34 ("these are blemishes"). The check covers wording, not punctuation.
- **Sanskrit:** every cited verse of IX–XII was read against the page images of Part I, pp. 46–58.
- **Devanagari:** the 111 glossary terms and 8 chapter titles were regenerated from their IAST with the `indic_transliteration` library; all match what the site shows.

## Verse counts

The table compares the verses cited on the site with each chapter's length in the e-text.

| Chapter | V | VI | VII | VIII | IX | X | XI | XII |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Verses in the e-text | 22 | 28 | 41 | 32 | 36 | 63 | 119 | 37 |

The site cites 199 verses in all: the 93 cited before the redesign plus 106 new ones.

## Needs verification by a specialist

The site's Method page carries the same list.

1. **Numbering.**
   - KA 2.11.116–119 in the e-text is printed by Kangle as 116–117. The site keeps the e-text's numbers so that each verse maps to the e-text.
   - KA 2.12.35 and 36 are two stanzas in Kangle's Sanskrit, which his translation renders as one.
2. **The sense of *parigha* in KA 2.12.35–36 is disputed.** The commentators read it as an inspection fee. Kangle thinks that unlikely and reads a tax on articles only the state could make (his note on 2.12.35–36, Part II p. 126).
3. **The three readings kept from the e-text** (above) should be checked against Kangle's second edition.
4. **All control-to-method mappings, risk categories and coverage levels** are our reading and are labelled so on the site.
