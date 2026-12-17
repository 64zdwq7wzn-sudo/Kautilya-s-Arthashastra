# New verses for Book II, Chapters IX-XII.
# kangle: transcribed from R. P. Kangle, The Kautiliya Arthasastra Part II (1963), pp. 102-126 (scan).
# sham:   R. Shamasastry, Kautilya's Arthashastra (1915), Book II, Chapters IX-XII (public domain).
# Sanskrit is taken from the SARIT e-text at build time; ids follow Kangle's numbering.
# Quotes are short (40 words or fewer); "..." marks an omission.

V = {}
def v(id, kangle, sham=None, diff=None, var=None):
    V[id] = dict(kangle=kangle, sham=sham, diff=diff, var=var)

# ---------- Chapter IX: Inspection of officers' work ----------
v('KA 2.9.1', "All superintendents, endowed with the excellences of a minister, should be appointed to works according to (their) capacity.",
  "Those who are possessed of ministerial qualifications shall, in accordance with their individual capacity, be appointed as superintendents of government departments.")
v('KA 2.9.2', "And he should constantly hold an inspection of their works, men being inconstant in their minds.",
  "While engaged in work, they shall be daily examined; for men are naturally fickle-minded.")
v('KA 2.9.3', "For, men being of a nature similar to that of horses change when employed in works.",
  "... and like horses at work exhibit constant change in their temper.")
v('KA 2.9.4', "Therefore, he should be cognizant of the worker, the office, the place, the time, the work to be done, the outlay and the profit in these (undertakings).",
  "Hence the agency and tools which they make use of, the place and time of the work they are engaged in, as well as the precise form of the work, the outlay, and the results shall always be ascertained.",
  "Kangle reads karaṇa as 'office, department'; Shamasastry as 'tools'.")
v('KA 2.9.5', "They should carry out the works according to orders, without concerting together or quarrelling amongst themselves.",
  "Without dissension and without any concert among themselves, they shall carry on their work as ordered.")
v('KA 2.9.6', "Concerting together, they might swallow up (the fruits of) the undertakings, quarrelling, they might ruin (them).",
  "When in concert, they eat up (the revenue). When in disunion, they mar the work.")
v('KA 2.9.7', "And they must not commence any work without informing the king, excepting measures against calamities.",
  "Without bringing to the knowledge of their master (bhartri, the king), they shall undertake nothing except remedial measures against imminent dangers.")
v('KA 2.9.8', "And in cases of remissness on their part, he should fix a fine double the day's wages and (other) expenses.",
  "A fine of twice the amount of their daily pay and of the expenditure (incurred by them) shall be fixed for any inadvertence on their part.")
v('KA 2.9.9', "And he who, amongst them, carries out the work as ordered or better, should receive a (high) position and honour.",
  "Whoever of the superintendents makes as much as, or more than, the amount of fixed revenue shall be honoured with promotion and rewards.")
v('KA 2.9.10', "'If an (officer) with a small income has a large expenditure, he consumes (state revenue).",
  "(My) teacher holds that that officer who spends too much and brings in little revenue eats it up.")
v('KA 2.9.11', "In the reverse case and when an (officer) spends in conformity with his income, he does not consume,' thus say the teachers.",
  "... while he who proves the revenue ... as well as the officer who brings inasmuch as he spends does not eat up the revenue.")
v('KA 2.9.12', "Only through spies would (this) be ascertained, says Kauṭilya.",
  "But Kautilya holds that cases of embezzlement or no embezzlement can be ascertained through spies alone.")
v('KA 2.9.13', "He who causes loss of revenue consumes the property of the king.",
  "Whoever lessens the revenue eats the king's wealth.")
v('KA 2.9.14', "If he causes loss through ignorance and other causes, he should make him pay that, suitably multiplied.",
  "If owing to inadvertence he causes diminution in revenue, he shall be compelled to make good the loss.",
  "Kangle: the loss is repaid 'suitably multiplied' (yathāguṇam: two, three times, by the cause); Shamasastry: the officer simply 'make(s) good the loss'.")
v('KA 2.9.15', "He who procures double the (normal) revenue, consumes the country-side.",
  "Whoever doubles the revenue eats into the vitality of the country.")
v('KA 2.9.16', "If he brings in (the whole) for the king, he should be warned in case of a minor offence, in case of a major offence should be punished according to the offence.",
  "If he brings in double the amount to the king, he shall, if the offence is small, be warned not to repeat the same; but if the offence be grave he should proportionally be punished.")
v('KA 2.9.17', "He who makes out as expenditure the revenue (he has raised) consumes the works of men.",
  "Whoever spends the revenue (without bringing in any profit) eats up the labour of workmen.",
  "Kangle reads samudayaṃ vyayam upanayati as passing off revenue as expenditure; Shamasastry as spending revenue without profit.")
v('KA 2.9.18', "He should be punished according to the offence in cases of loss (or waste) of days of work, the price of goods and the wages of men.",
  "Such an officer shall be punished in proportion to the value of the work done, the number of days taken, the amount of capital spent, and the amount of daily wages paid.")
v('KA 2.9.19', "Therefore, he who is appointed by an order to a particular department shall communicate to him (i.e., the king) the real nature of that work and the income and expenditure (both) in detail and in the aggregate.",
  "Hence the chief officer of each department (adhikarana) shall thoroughly scrutinise the real amount of the work done, the receipts realised from, and the expenditure incurred ... both in detail and in the aggregate.")
v('KA 2.9.20', "And he should keep in check the patrimony-squanderer, the immediate-spender and the niggardly.",
  "He shall also check (pratishedhayet) prodigal, spend-thrift and niggardly persons.")
v('KA 2.9.21', "He who consumes in unjust ways the property inherited from the father and the grandfather is the patrimony-squanderer.",
  "Whoever unjustly eats up the property left by his father and grandfather is a prodigal person (múlahara).")
v('KA 2.9.22', "He who straightway consumes whatever is produced is the immediate-spender.",
  "Whoever eats all that he earns is a spendthrift (tádátvika).")
v('KA 2.9.23', "He who amasses wealth by putting his dependents and himself to suffering is the niggardly.",
  "Whoever hordes money, entailing hardship both on himself and his servants is niggardly.")
v('KA 2.9.24', "If he has a (large) party (dependent on him) he is not to be deprived of property; in the opposite case, he should be deprived of all property.",
  "Whoever of these three kinds of persons has the support of a strong party shall not be disturbed; but he who has no such support shall be caught hold of (paryádátavyah).",
  "Kangle: the officer without a party is 'deprived of all property'; Shamasastry: he is 'caught hold of'.")
v('KA 2.9.25', "Of that niggardly officer who, placed in charge of a large amount of revenue, stores it, deposits it or sends it out, ... a secret agent should find out the party of advisers, friends, dependents and kinsmen ...",
  "Whoever is niggardly in spite of his immense property, hordes, deposits, or sends out ... a spy shall find out the advisers, friends, servants, relations, partisans, as well as the income and expenditure of such a niggardly person.")
v('KA 2.9.28', "Therefore, his superintendents should carry out the works accompanied by accountants, writers, examiners of coins, receivers of balances and supervisors.",
  "Hence the superintendents of all the departments shall carry on their respective works in company with accountants, writers, coin-examiners, the treasurers, and military officers (uttarádhyaksha).",
  "Kangle: nīvīgrāhaka is the 'receiver of balances' and uttarādhyakṣa a 'supervisor'; Shamasastry: 'treasurers' and 'military officers'.")
v('KA 2.9.29', "Supervisors are those who ride elephants, horses and chariots.",
  None)
v('KA 2.9.30', "Their assistants, endowed with skill and integrity, (should work) as spies over the accountants and others.",
  "Those who attend upon military officers and are noted for their honesty and good conduct shall be spies to watch the conduct of accountants and other clerks.")
v('KA 2.9.31', "He should establish (each) department with many heads and without permanency (of tenure of office).",
  "Each department shall be officered by several temporary heads.")
v('KA 2.9.32', "Just as it is not possible not to taste honey or poison placed on the surface of the tongue, even so it is not possible for one dealing with the money of the king not to taste the money ...",
  "Just as it is impossible not to taste the honey or the poison that finds itself at the tip of the tongue, so it is impossible for a government servant not to eat up, at least, a bit of the king's revenue.",
  None, "The e-text prints madhu7 in this verse, a stray footnote numeral; it is removed here.")
v('KA 2.9.33', "Just as fish moving inside water cannot be known when drinking water, even so officers appointed for carrying out works cannot be known when appropriating money.",
  "Just as fish moving under water cannot possibly be found out either as drinking or not drinking water, so government servants employed in the government work cannot be found out (while) taking money (for themselves).")
v('KA 2.9.34', "It is possible to know even the path of birds flying in the sky, but not the ways of officers moving with their intentions concealed.",
  "It is possible to mark the movements of birds flying high up in the sky; but not so is it possible to ascertain the movement of government servants of hidden purpose.")
v('KA 2.9.35', "And he should make those who have amassed (money wrongfully) yield it up and should change them in (their) works, so that they do not consume (the king's) property or disgorge what is consumed.",
  "Government servants shall not only be confiscated of their ill-earned hordes, but also be transferred from one work to another, so that they cannot either misappropriate Government money or vomit what they have eaten up.")
v('KA 2.9.36', "But those who do not consume (the king's) goods and increase them in just ways, should be made permanent in their offices, being devoted to what is agreeable and beneficial to the king.",
  "Those who increase the king's revenue instead of eating it up and are loyally devoted to him shall be made permanent in service.")

# ---------- Chapter X: Edicts ----------
v('KA 2.10.1', "They declare that as śāsana (edict) which is used for giving (directions or) orders.",
  "(Teachers) say that (the word) sásana, command, (is applicable only to) royal writs (sásana).")
v('KA 2.10.2', "For, kings principally depend on edicts, peace and war being rooted in them.",
  "Writs are of great importance to kings inasmuch as treaties and ultimate leading to war depend upon writs.")
v('KA 2.10.3', "Therefore, the scribe should be endowed with the excellences of a minister, conversant with all conventions, quick in composing, with a beautiful hand and capable of reading a document.",
  "Hence one who is possessed of ministerial qualifications, acquainted with all kinds of customs, smart in composition, good in legible writing, and sharp in reading shall be appointed as a writer (lékhaka).")
v('KA 2.10.4', "He should listen with an attentive mind to the command of the king and set it down in writing, which is precise in meaning ...",
  "Such a writer, having attentively listened to the king's order and having well thought out the matter under consideration, shall reduce the order to writing.")
v('KA 2.10.5', "Having taken into consideration ... the caste, the family, the position, age and learning, the profession, property and character, also the place and time and connections by marriage, he should compose the document in conformity with the person (addressed).",
  "Having paid sufficient attention to the caste, family, social rank, age, learning, occupation, property, character, blood-relationship of the addressee, as well as to the place and time (of writing), the writer shall form a writ befitting the position of the person addressed.")
v('KA 2.10.6', "Arrangement of subject-matter, connection, completeness, sweetness, exaltedness and lucidity constitute the excellences of writing.",
  "Arrangement of subject-matter (arthakrama), relevancy (sambandha), completeness, sweetness, dignity, and lucidity are the necessary qualities of a writ.")
v('KA 2.10.7', "Among them, arranging in a proper order, the statement first of the principal matter, is arrangement of subject-matter.",
  "The act of mentioning facts in the order of their importance is arrangement.")
v('KA 2.10.8', "The statement of a subsequent matter without its being incompatible with the matter in hand, right up to the end, is connection.",
  "When subsequent facts are not contradictory to facts just or previously mentioned, and so on till the completion of the letter, it is termed relevancy.")
v('KA 2.10.9', "Absence of deficiency or excess of matter, words and letters, description in detail of the matter by means of reasons, citations and illustrations, and expressiveness of words, is completeness.",
  "Avoidance of redundancy or deficiency in words or letters; impressive description of subject matter by citing reasons, examples, and illustrations; and the use of appropriate and suitably strong words (asrántapada) is completeness.")
v('KA 2.10.10', "The use of words with a charming meaning easily conveyed is sweetness.",
  "The description in exquisite style of a good purport with a pleasing effect is sweetness.")
v('KA 2.10.11', "The use of words that are not vulgar is exaltedness.",
  "The use of words other than colloquial (agrámya) is dignity.")
v('KA 2.10.12', "The employment of words that are well-known is lucidity.",
  "The use of well-known words is lucidity.")
v('KA 2.10.22', "For concluding the writing, the word iti and (the sub-script) 'These are the words of so and so' (should be used).",
  "The word, 'iti,' is used to indicate the completion of a writ; and also to indicate an oral message as in the phrase 'váchikamasyeti,' an oral message along with this (writ).",
  "Kangle reads vācikam asya as a closing attribution ('the words of so and so'); Shamasastry as an oral message sent with the writ.")
v('KA 2.10.38', "Documents of communication, command and gift, documents of exemption and authorization, (the document) giving news of happenings, the document in reply and (the document) applicable everywhere, - these are (types of) decrees.",
  "Also writs of information, of command, and of gift; likewise writs of remission, of licence, of guidance, of reply, and of general proclamation are other varieties.")
v('KA 2.10.40', "Where there is the command of the king concerning punishment or favour, especially in the matter of servants, that is the characteristic of a decree of command.",
  "Wherever and especially regarding Government servants the king's order either for punishment or for rewards is issued, it is called writ of command (ájnálékha).")
v('KA 2.10.42', "The favour, which (is conferred) at the command of the king, on the various castes and on the different cities, villages and regions, the expert should designate as (the decree of) exemption.",
  "Whatever favour (anugraha) to special castes, cities, villages, or countries of various description is announced in obedience to the king's order, it is called writ of remission (pariháralékha).")
v('KA 2.10.43', "The delegation of authority in the matter of doing a work and in the matter of issuing orders, this may be a document authorizing (the issuing of) orders or even containing an authorization (for doing a work).",
  "Likewise licence or permission (nisrishti) shall be enjoined either in word or deed; accordingly it is styled verbal order or writ of licence.")
v('KA 2.10.45', "After seeing the document as it really is and then after reading it out, the document in reply should be prepared exactly as the words of the king (may be).",
  "When having read a letter and discussed as to the form of reply thereto, a reply in accordance with the king's order is made, it is called a writ of reply (pratilékha).")
v('KA 2.10.46', "That, in which the king asks the princes and officers to ensure protection and comforts for travellers, would be (the decree) called applicable everywhere ...",
  "When the king directs his viceroys (isvara) and other officers to protect and give material help to travellers either on roads or in the interior of the country, it is termed writ of general proclamation (sarvatraga lekha).")
v('KA 2.10.47', "The means are conciliation, gifts, dissension and force.",
  "Negotiation, bribery, causing dissension, and open attack are forms of stratagem (upáya).",
  "Kangle renders upapradāna as 'gifts'; Shamasastry as 'bribery'.")
v('KA 2.10.57', "Absence of charm, contradiction, repetition, incorrect (use of a) word, and confusion, - these are the defects of writing.",
  "Clumsiness, contradiction, repetition, bad grammar, and misarrangement are the faults of a writ.")
v('KA 2.10.58', "Among them, (the use of a) black leaf, (and) writing unattractive, uneven and faint letters constitute absence of charm.",
  "Black and ugly leaf, (kálapatrakamacháru) and uneven and uncoloured (virága) writing cause clumsiness (akánti).")
v('KA 2.10.59', "The incompatibility of the later with the earlier is contradiction.",
  "Subsequent portion disagreeing with previous portion of a letter, causes contradiction (vyágháta).")
v('KA 2.10.60', "Statement a second time of what is said without any distinction is repetition.",
  "Stating for a second time what has already been said above is repetition.")
v('KA 2.10.61', "The wrong use of gender, number, tense and case is incorrect (use of a) word.",
  "Wrong use of words in gender, number, time and case is bad grammar (apasabda).")
v('KA 2.10.62', "The making of a group where there should be no group and not making a group where there should be a group, this reversal of qualities is confusion.",
  "Division of paragraphs (varga) in unsuitable places, omission of necessary division of paragraphs ... (is misarrangement).")
v('KA 2.10.63', "After going through all the sciences in detail and after observing the practice (in such matters), Kauṭilya has made these rules about edicts for the sake of kings.",
  None)

# ---------- Chapter XI: Precious articles received into the treasury ----------
v('KA 2.11.1', "The Superintendent of the Treasury should receive jewels, articles of high value, articles of small value or forest produce, to be received into the treasury, (while) presiding over bureaus of experts in the (various) lines.",
  "The Superintendent of the treasury shall, in the presence of qualified persons, admit into the treasury whatever he ought to, gems (ratna) and articles of superior or inferior value.")
v('KA 2.11.3', "The shell, the conch and miscellaneous are the sources (of pearls).",
  None)
v('KA 2.11.4', "(A pearl that is) lentil-shaped, triangular, tortoise-shaped, semi-spherical, with a layer, coupled, cut up, rough, spotted, gourd-shaped, dark, blue, and badly perforated, is defective.",
  None)
v('KA 2.11.5', "(That which is) big, round, without a flat surface, lustrous, white, heavy, smooth and perforated at the proper place is excellent.",
  None)
v('KA 2.11.28', "Gems come from Koṭi, from the Mālā and from beyond the sea.",
  None)
v('KA 2.11.33', "Hexagonal, square or round, of a flashing colour, having a suitable form, clear, smooth, heavy, lustrous, with lustre inside and imparting lustre, - these are the excellences of gems.",
  "Gems are hexagonal, quadrangular, or circular possessed of dazzling glow, pure, smooth, heavy, brilliant, transparent (antargataprabha) and illuminating; such are the qualities of gems.")
v('KA 2.11.34', "With a dull colour and lustre, with grains, with a hole in the bloom, broken, badly bored, (and) covered with scratches, - these are blemishes.",
  "Faint colour, sandy layer, spots, holes, bad perforation, and scratches are the defects of gems.")
v('KA 2.11.35', "The vimalaka, the sasyaka, the añjanamūlaka, the pittaka, ... the pulaka, the śuklapulaka, - these are subsidiary types (of gems).",
  "Vimalaka (pure), sasyaka (plant-like), Anjanamúlaka (deep-dark), Pittaka ... Pulaka, Súkrapulaka are varieties of inferior gems.")
v('KA 2.11.36', "The rest are glass-crystals.",
  "The rest are metalic beads (káchamani).",
  "Kangle: kācamaṇi are 'glass-crystals'; Shamasastry: 'metalic beads'.")
v('KA 2.11.38', "The mine, the stream, and miscellaneous are the sources.",
  "Mines, streams, and other miscellaneous places are their sources.")
v('KA 2.11.40', "(A diamond that is) big, heavy, capable of bearing blows, with symmetrical points, (capable of) scratching a vessel, revolving like a spindle and brilliantly shining is excellent.",
  "That which is big, heavy, hard (prahárasaham, tolerant of hitting), regular (samakóna), capable of scratching on the surface of vessels (bhájanalékhi), refractive of light (kubrámi), and brilliant is the best.")
v('KA 2.11.41', "That with points lost, without edges and defective on one side is bad.",
  "That which is devoid of angles, uneven (nirasríkam), and bent on one side (pársvápavrittam) is inauspicious.")
v('KA 2.11.56', "Light, smooth, not dry, unctuous with oil like butter, pleasant in smell, penetrating the skin, unobtrusive, not losing colour, capable of bearing heat, allaying heat, and pleasant to the touch, - these are the excellences of sandal-wood.",
  None)
v('KA 2.11.60', "Heavy, smooth, of a pleasant smell, wide-spreading (in fragrance), burning well, without a thick smoke, of a uniform fragrance, capable of standing a rubbing, - these are the excellences of aloe.",
  None)
v('KA 2.11.116-119', "Of precious articles other than these, he should be conversant with the amount, price, characteristics, class and appearance, their storing, manufacture of new ones and repair of old ones, secret treatment, tools, ... and remedies against things destructive (to them).",
  "As to other kinds of gems (which are not treated of here), the superintendent shall ascertain their size, their value, species, form, utility, their treatment, the repair of old ones, any adulteration that is not easily detected, their wear and tear due to lapse of time and place, as well as remedies against those which are inauspicious (himsra).",
  "Kangle reads karma guhyam as 'secret treatment'; Shamasastry as 'adulteration that is not easily detected'.",
  "Kangle's translation prints this closing stanza as 116-117; the e-text numbers its four quarters 116 to 119. The Sanskrit shown joins all four.")

# ---------- Chapter XII: Mines and factories ----------
v('KA 2.12.1', "The Director of Mines, being conversant with the science of (metal) veins in the earth and metallurgy, the art of smelting and the art of colouring gems ... should inspect an old mine ... or a new mine ...",
  "Possessed of the knowledge of the science dealing with copper and other minerals (Sulbádhátusástra), experienced in the art of distillation and condensation of mercury (rasapáka) and of testing gems, aided by experts in mineralogy ... the superintendent of mines shall examine mines ...")
v('KA 2.12.4', "Exactly similar to that in appearance, (but) with a strong smell and taste, he should know to be bitumen.",
  None)
v('KA 2.12.7', "In the case of all ores, when there is increase in heaviness there is increase in metal-content.",
  None)
v('KA 2.12.17', "That which is clear, smooth, lustrous, possessed of sound, cold, hard and of a light colour is gem-ore.",
  "Pure, smooth, efflugent, sounding (when struck), very hard (satatívrah), and of little colour (tanurága) are precious stones.")
v('KA 2.12.18', "What is produced from ores, he should put to use in factories for the respective metals.",
  "The yield of mines may be put to such uses as are in vogue.")
v('KA 2.12.19', "He should establish trade in manufactured goods in a single place, and (lay down) a penalty for those who manufacture, purchase or sell elsewhere.",
  "Commerce in commodities manufactured from mineral products shall be centralized and punishment for manufacturers, sellers, and purchasers of such commodities outside the prescribed locality shall also be laid down.")
v('KA 2.12.20', "He should make a miner who robs pay eight-fold, except in the case of jewels.",
  "A mine-labourer who steals mineral products except precious stones shall be punished with a fine of eight times their value.")
v('KA 2.12.21', "The thief and the person who lives (by mining) without permission, he should bind and force to work (in the mines), also the person who offers personal labour in place of a fine.",
  "Any person who steals mineral products or carries on mining operations without license shall be bound (with chains) and caused to work (as a prisoner).")
v('KA 2.12.22', "He should let for part-share or on lease a mine that is burdensome in point of expenses or working; a light one, he should work himself.",
  "Mines which ... require large outlay to work out may be leased out for a fixed number of the shares of the output or for a fixed rent (bhágena prakrayena va). Such mines as can be worked out without much outlay shall be directly exploited.",
  None, "The e-text prints āakaraṃ in this verse; read ākaraṃ.")
v('KA 2.12.23', "The Director of Metals should establish factories for copper, lead, tin, vaikṛntaka, brass, steel, bronze, bell-metal and iron, also (establish) trade in metal-ware.",
  "The superintendent of metals (lóhádhyakshah) shall carry on the manufacture of copper, lead, tin, vaikrintaka ... and also of commodities (bhánda) from them.")
v('KA 2.12.24', "The Mint Master should cause to be minted silver coins with one-fourth part copper (and) containing a hardening alloy one māṣa ... (of the denominations of) one paṇa, a half paṇa, a quarter paṇa and a one-eighth paṇa ...",
  "The superintendent of mint (lakshnádhyakshah), shall carry on the manufacture of silver coins (rúpyarúpa) made up of four parts of copper and one-sixteenth part (másha) of any one of the metals ... There shall be a pana, half a pana, a quarter and one-eighth.",
  "Kangle: one-fourth part copper; Shamasastry: 'four parts of copper'. Kangle's note works out a silver paṇa of 11 māṣakas silver, 4 copper and 1 alloy.")
v('KA 2.12.25', "The Examiner of Coins should establish the currency of paṇas, for trade and for receipts in the treasury.",
  "The examiner of coins (rúpadarsaka) shall regulate currency both as a medium of exchange (vyávahárikim) and as legal tender admissible into the treasury (kosapravesyám).")
v('KA 2.12.26', "... a coining fee of eight per cent, a commission of five per cent, an inspection fee of one-eighth per cent, and a penalty of twenty-five paṇas for those who manufacture, purchase, sell and examine in other places.",
  "The premia levied on coins paid into the treasury shall be 8 per cent, known as rúpika, 5 per cent known as vyáji, one-eighth pana per cent as páríkshika (testing charge), besides a fine of 25 pana to be imposed on offenders other than the manufacturer, the seller, the purchaser and the examiner.",
  "Kangle: the 25-paṇa penalty falls on those who mint, trade or test coin elsewhere; Shamasastry: on offenders other than the manufacturer, seller, purchaser and examiner.")
v('KA 2.12.27', "The Superintendent of Mines should establish factories for (articles of) conch-shells, diamonds, gems, pearls, corals and caustics as well as commerce in them.",
  "The superintendent of ocean-mines (khanyadhyakshah) shall attend to the collection of conch-shells, diamonds, precious stones, pearls, corals, and salt (kshára) and also regulate the commerce in the above commodities.",
  "Kangle renders khanyadhyakṣa 'Superintendent of Mines'; Shamasastry 'superintendent of ocean-mines'.")
v('KA 2.12.28', "The Salt Commissioner should collect at the proper time the share of salt as released after crystallization as well as the lease-rent, also the price, the inspection fee and the surcharge from the sale.",
  "Soon after crystalisation of salt is over, the superintendent of salt shall in time collect both the money-rent (prakraya) and the quantity of the shares of salt due to the government ...")
v('KA 2.12.29', "Imported salt shall pay one-sixth part (as duty).",
  "Imported salt (ágantulavanam) shall pay one-sixth portion (shadbhága) to the king.")
v('KA 2.12.31', "The purchaser shall pay the duty and a protective duty corresponding to the loss sustained by the king's goods; one who purchases at another place (shall pay) a fine of six hundred paṇas in addition.",
  "The purchasers shall pay not only the toll (sulka), but also the compensation (vaidharana) equivalent to the loss entailed on the king's commerce. In default of the above payment, he shall be compelled to pay a fine of 600 panas.")
v('KA 2.12.32', "(A person selling) adulterated salt shall pay the highest fine (for violence), also the person living (by salt-manufacture) without permission, except forest-hermits.",
  "Adulteration of salt shall be punished with the highest amercement; likewise persons other than hermits (vánaprastha) manufacturing salt without license.")
v('KA 2.12.33', "Brahmins learned in the Vedas, ascetics, and labourers may take salt for their food (without payment).",
  "Men learned in the Vedas, persons engaged in penance, as well as labourers may take with them salt for food.")
v('KA 2.12.35-36', "Thus from the mines he should collect the price, the share, the surcharge, the monopoly tax, penalty, duty, compensation, fine, inspection fee and manufacturing charges as well as the twelve kinds of metals and commodities ...",
  "Thus; besides collecting from mines the ten kinds of revenue, such as (1) value of the out-put (múlya), (2) the share of the out-put (vibhága), (3) the premium of five per cent (vyáji) ... the government shall keep as a state monopoly both mining and commerce.",
  "Kangle lists ten heads and then 'twelve kinds of metals and commodities'; Shamasastry counts 'the ten kinds of revenue' and reads the rest as a state monopoly.",
  "Kangle's translation treats these two verses as one stanza (35-36); the Sanskrit shown joins them.")
v('KA 2.12.37', "The treasury has its source in the mines; from the treasury the army comes into being. With the treasury and the army, the earth is obtained with the treasury as its ornament.",
  None)

# Added for glossary and process citations
v('KA 2.11.2', "That from the Tāmraparṇī, that from Pāṇḍyaka-vāṭa, that from the Pāśikā, ... that from the Lake, and that from the Himavat, these are pearls.", None)
v('KA 2.11.37', "Diamonds come from Sabhārāṣṭra, from Tajjamarāṣṭra, from Kāstīrarāṣṭra, from (Mt.) Śrīkaṭanaka, from (Mt.) Maṇimanta and from Indravāna.",
  "Sabháráshtraka, that which is found in the country of Sabháráshtra; ... Manimantaka, that which is found near the mountain Maniman or Manimanta; and Indravánaká are diamonds.",
  "Shamasastry reads the second source as Madhyamaráshtraka, 'the Central Province'; Kangle as Tajjamarāṣṭra.")
v('KA 2.11.42', "The coral from Alakanda and from Vivarṇa, red and of the colour of the lotus (is excellent), with the exception of that which is eaten by insects and which is bulging in the middle.",
  "Alakandaka, and Vaivarnaka are the two varieties of coral which is possessed of ruby-like colour, which is very hard, and which is free from the contamination of other substances inside.",
  "Kangle excludes coral that is insect-eaten or bulging in the middle; Shamasastry reads 'free from the contamination of other substances inside'.")
v('KA 2.11.43', "Sandal-wood from Sātana is red and has the smell of the earth.", "Sátana is red and smells like the earth.")
v('KA 2.11.57', "Aloe from Joṅga is black, black-variegated or variegated with round spots.", None)
v('KA 2.10.48', "Among them, conciliation is five-fold, praising of merits, mention of relationship, pointing out mutual benefits, showing (advantages in) the future, and placing oneself at the (other's) disposal.",
  "Negotiation is of five kinds:- Praising the qualities (of an enemy), narrating the mutual relationship, pointing out mutual benefit, showing vast future prospects, and identity of interests.")
v('KA 2.10.54', "Conferring benefits of money is making gifts.", "Offering money is bribery (upapradána).")
v('KA 2.10.55', "Creating apprehension and reprimanding is dissension.", "Causing fears and suspicion as well as threatening is known as sowing dissension.")
v('KA 2.10.56', "Killing, tormenting and seizure of property constitute force.", "Killing, harassing, and plundering is attack (danda).")
