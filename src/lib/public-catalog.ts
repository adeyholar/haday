/** Public word and verse set. Surfaces are the WLC occurrence, marks included. Do not grow this list from a generator. */

export type PublicWord = {
  slug: string;
  book: string;
  chapter: number;
  verse: number;
  pos: number;
  osis: string;
  verseId: string;
  surface: string;
  trailer: string;
  lemma: string;
  strong: string;
  gloss: string;
};

export type PublicVerseWord = { pos: number; surface: string; trailer: string };

export type PublicVerse = {
  id: string;
  book: string;
  chapter: number;
  verse: number;
  osis: string;
  label: string;
  text: string;
  words: PublicVerseWord[];
};

export const PUBLIC_WORDS: readonly PublicWord[] = [
  {
    "slug": "gen-1-1-1",
    "book": "Genesis",
    "chapter": 1,
    "verse": 1,
    "pos": 1,
    "osis": "Gen.1.1",
    "verseId": "gen-1-1",
    "surface": "בְּרֵאשִׁ֖ית",
    "trailer": " ",
    "lemma": "b/7225",
    "strong": "H7225",
    "gloss": "the first, in place, time, order or rank (specifically, a firstfruit)"
  },
  {
    "slug": "gen-1-1-2",
    "book": "Genesis",
    "chapter": 1,
    "verse": 1,
    "pos": 2,
    "osis": "Gen.1.1",
    "verseId": "gen-1-1",
    "surface": "בָּרָ֣א",
    "trailer": " ",
    "lemma": "1254 a",
    "strong": "H1254",
    "gloss": "(absolutely) to create; (qualified) to cut down (a wood), select, feed (as formative processes)"
  },
  {
    "slug": "gen-1-1-3",
    "book": "Genesis",
    "chapter": 1,
    "verse": 1,
    "pos": 3,
    "osis": "Gen.1.1",
    "verseId": "gen-1-1",
    "surface": "אֱלֹהִ֑ים",
    "trailer": " ",
    "lemma": "430",
    "strong": "H430",
    "gloss": "gods in the ordinary sense; but specifically used (in the plural thus, especially with the article) of the supreme God; occasionally applied by way of deference to magistrates; and sometimes as a superlative"
  },
  {
    "slug": "gen-1-1-4",
    "book": "Genesis",
    "chapter": 1,
    "verse": 1,
    "pos": 4,
    "osis": "Gen.1.1",
    "verseId": "gen-1-1",
    "surface": "אֵ֥ת",
    "trailer": " ",
    "lemma": "853",
    "strong": "H853",
    "gloss": "properly, self (but generally used to point out more definitely the object of a verb or preposition, even or namely)"
  },
  {
    "slug": "gen-1-1-5",
    "book": "Genesis",
    "chapter": 1,
    "verse": 1,
    "pos": 5,
    "osis": "Gen.1.1",
    "verseId": "gen-1-1",
    "surface": "הַשָּׁמַ֖יִם",
    "trailer": " ",
    "lemma": "d/8064",
    "strong": "H8064",
    "gloss": "the sky (as aloft; the dual perhaps alluding to the visible arch in which the clouds move, as well as to the higher ether where the celestial bodies revolve)"
  },
  {
    "slug": "gen-1-1-6",
    "book": "Genesis",
    "chapter": 1,
    "verse": 1,
    "pos": 6,
    "osis": "Gen.1.1",
    "verseId": "gen-1-1",
    "surface": "וְאֵ֥ת",
    "trailer": " ",
    "lemma": "c/853",
    "strong": "H853",
    "gloss": "properly, self (but generally used to point out more definitely the object of a verb or preposition, even or namely)"
  },
  {
    "slug": "gen-1-1-7",
    "book": "Genesis",
    "chapter": 1,
    "verse": 1,
    "pos": 7,
    "osis": "Gen.1.1",
    "verseId": "gen-1-1",
    "surface": "הָאָֽרֶץ",
    "trailer": "׃",
    "lemma": "d/776",
    "strong": "H776",
    "gloss": "the earth (at large, or partitively a land)"
  },
  {
    "slug": "gen-1-2-2",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "pos": 2,
    "osis": "Gen.1.2",
    "verseId": "gen-1-2",
    "surface": "הָיְתָ֥ה",
    "trailer": " ",
    "lemma": "1961",
    "strong": "H1961",
    "gloss": "to exist, i.e. be or become, come to pass (always emphatic, and not a mere copula or auxiliary)"
  },
  {
    "slug": "gen-1-2-3",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "pos": 3,
    "osis": "Gen.1.2",
    "verseId": "gen-1-2",
    "surface": "תֹ֨הוּ֙",
    "trailer": " ",
    "lemma": "8414",
    "strong": "H8414",
    "gloss": "a desolation (of surface), i.e. desert; figuratively, a worthless thing; adverbially, in vain"
  },
  {
    "slug": "gen-1-2-4",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "pos": 4,
    "osis": "Gen.1.2",
    "verseId": "gen-1-2",
    "surface": "וָבֹ֔הוּ",
    "trailer": " ",
    "lemma": "c/922",
    "strong": "H922",
    "gloss": "a vacuity, i.e. (superficially) an undistinguishable ruin"
  },
  {
    "slug": "gen-1-2-5",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "pos": 5,
    "osis": "Gen.1.2",
    "verseId": "gen-1-2",
    "surface": "וְחֹ֖שֶׁךְ",
    "trailer": " ",
    "lemma": "c/2822",
    "strong": "H2822",
    "gloss": "the dark; hence (literally) darkness; figuratively, misery, destruction, death, ignorance, sorrow, wickedness"
  },
  {
    "slug": "gen-1-2-7",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "pos": 7,
    "osis": "Gen.1.2",
    "verseId": "gen-1-2",
    "surface": "פְּנֵ֣י",
    "trailer": " ",
    "lemma": "6440",
    "strong": "H6440",
    "gloss": "the face (as the part that turns); used in a great variety of applications (literally and figuratively); also (with prepositional prefix) as a preposition (before, etc.)"
  },
  {
    "slug": "gen-1-2-8",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "pos": 8,
    "osis": "Gen.1.2",
    "verseId": "gen-1-2",
    "surface": "תְה֑וֹם",
    "trailer": " ",
    "lemma": "8415",
    "strong": "H8415",
    "gloss": "an abyss (as a surging mass of water), especially the deep (the main sea or the subterranean watersupply)"
  },
  {
    "slug": "gen-1-2-9",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "pos": 9,
    "osis": "Gen.1.2",
    "verseId": "gen-1-2",
    "surface": "וְר֣וּחַ",
    "trailer": " ",
    "lemma": "c/7307",
    "strong": "H7307",
    "gloss": "wind; by resemblance breath, i.e. a sensible (or even violent) exhalation; figuratively, life, anger, unsubstantiality; by extension, a region of the sky; by resemblance spirit, but only of a rational being (including i…"
  },
  {
    "slug": "gen-1-2-11",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "pos": 11,
    "osis": "Gen.1.2",
    "verseId": "gen-1-2",
    "surface": "מְרַחֶ֖פֶת",
    "trailer": " ",
    "lemma": "7363 b",
    "strong": "H7363",
    "gloss": "to brood; by implication, to be relaxed"
  },
  {
    "slug": "gen-1-2-14",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "pos": 14,
    "osis": "Gen.1.2",
    "verseId": "gen-1-2",
    "surface": "הַמָּֽיִם",
    "trailer": "׃",
    "lemma": "d/4325",
    "strong": "H4325",
    "gloss": "water; figuratively, juice; by euphemism, urine, semen"
  },
  {
    "slug": "gen-1-3-1",
    "book": "Genesis",
    "chapter": 1,
    "verse": 3,
    "pos": 1,
    "osis": "Gen.1.3",
    "verseId": "gen-1-3",
    "surface": "וַיֹּ֥אמֶר",
    "trailer": " ",
    "lemma": "c/559",
    "strong": "H559",
    "gloss": "to say (used with great latitude)"
  },
  {
    "slug": "gen-1-3-3",
    "book": "Genesis",
    "chapter": 1,
    "verse": 3,
    "pos": 3,
    "osis": "Gen.1.3",
    "verseId": "gen-1-3",
    "surface": "יְהִ֣י",
    "trailer": " ",
    "lemma": "1961",
    "strong": "H1961",
    "gloss": "to exist, i.e. be or become, come to pass (always emphatic, and not a mere copula or auxiliary)"
  },
  {
    "slug": "gen-1-3-4",
    "book": "Genesis",
    "chapter": 1,
    "verse": 3,
    "pos": 4,
    "osis": "Gen.1.3",
    "verseId": "gen-1-3",
    "surface": "א֑וֹר",
    "trailer": " ",
    "lemma": "216",
    "strong": "H216",
    "gloss": "illumination or (concrete) luminary (in every sense, including lightning, happiness, etc.)"
  },
  {
    "slug": "gen-1-3-5",
    "book": "Genesis",
    "chapter": 1,
    "verse": 3,
    "pos": 5,
    "osis": "Gen.1.3",
    "verseId": "gen-1-3",
    "surface": "וַֽיְהִי",
    "trailer": "־",
    "lemma": "c/1961",
    "strong": "H1961",
    "gloss": "to exist, i.e. be or become, come to pass (always emphatic, and not a mere copula or auxiliary)"
  },
  {
    "slug": "gen-1-4-1",
    "book": "Genesis",
    "chapter": 1,
    "verse": 4,
    "pos": 1,
    "osis": "Gen.1.4",
    "verseId": "gen-1-4",
    "surface": "וַיַּ֧רְא",
    "trailer": " ",
    "lemma": "c/7200",
    "strong": "H7200",
    "gloss": "to see, literally or figuratively (in numerous applications, direct and implied, transitive, intransitive and causative)"
  },
  {
    "slug": "gen-1-4-5",
    "book": "Genesis",
    "chapter": 1,
    "verse": 4,
    "pos": 5,
    "osis": "Gen.1.4",
    "verseId": "gen-1-4",
    "surface": "כִּי",
    "trailer": "־",
    "lemma": "3588 a",
    "strong": "H3588",
    "gloss": "(by implication) very widely used as a relative conjunction or adverb (as below); often largely modified by other particles annexed"
  },
  {
    "slug": "gen-1-4-6",
    "book": "Genesis",
    "chapter": 1,
    "verse": 4,
    "pos": 6,
    "osis": "Gen.1.4",
    "verseId": "gen-1-4",
    "surface": "ט֑וֹב",
    "trailer": " ",
    "lemma": "2896 a",
    "strong": "H2896",
    "gloss": "good (as an adjective) in the widest sense; used likewise as a noun, both in the masculine and the feminine, the singular and the plural (good, a good or good thing, a good man or woman; the good, goods or good things,…"
  },
  {
    "slug": "gen-1-4-7",
    "book": "Genesis",
    "chapter": 1,
    "verse": 4,
    "pos": 7,
    "osis": "Gen.1.4",
    "verseId": "gen-1-4",
    "surface": "וַיַּבְדֵּ֣ל",
    "trailer": " ",
    "lemma": "c/914",
    "strong": "H914",
    "gloss": "to divide (in variation senses literally or figuratively, separate, distinguish, differ, select, etc.)"
  },
  {
    "slug": "gen-1-7-1",
    "book": "Genesis",
    "chapter": 1,
    "verse": 7,
    "pos": 1,
    "osis": "Gen.1.7",
    "verseId": "gen-1-7",
    "surface": "וַיַּ֣עַשׂ",
    "trailer": " ",
    "lemma": "c/6213 a",
    "strong": "H6213",
    "gloss": "to do or make, in the broadest sense and widest application"
  }
];

export const PUBLIC_VERSES: readonly PublicVerse[] = [
  {
    "id": "gen-1-1",
    "book": "Genesis",
    "chapter": 1,
    "verse": 1,
    "osis": "Gen.1.1",
    "label": "Genesis 1:1",
    "text": "בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃",
    "words": [
      {
        "pos": 1,
        "surface": "בְּרֵאשִׁ֖ית",
        "trailer": " "
      },
      {
        "pos": 2,
        "surface": "בָּרָ֣א",
        "trailer": " "
      },
      {
        "pos": 3,
        "surface": "אֱלֹהִ֑ים",
        "trailer": " "
      },
      {
        "pos": 4,
        "surface": "אֵ֥ת",
        "trailer": " "
      },
      {
        "pos": 5,
        "surface": "הַשָּׁמַ֖יִם",
        "trailer": " "
      },
      {
        "pos": 6,
        "surface": "וְאֵ֥ת",
        "trailer": " "
      },
      {
        "pos": 7,
        "surface": "הָאָֽרֶץ",
        "trailer": "׃"
      }
    ]
  },
  {
    "id": "gen-1-2",
    "book": "Genesis",
    "chapter": 1,
    "verse": 2,
    "osis": "Gen.1.2",
    "label": "Genesis 1:2",
    "text": "וְהָאָ֗רֶץ הָיְתָ֥ה תֹ֨הוּ֙ וָבֹ֔הוּ וְחֹ֖שֶׁךְ עַל־פְּנֵ֣י תְה֑וֹם וְר֣וּחַ אֱלֹהִ֔ים מְרַחֶ֖פֶת עַל־פְּנֵ֥י הַמָּֽיִם׃",
    "words": [
      {
        "pos": 1,
        "surface": "וְהָאָ֗רֶץ",
        "trailer": " "
      },
      {
        "pos": 2,
        "surface": "הָיְתָ֥ה",
        "trailer": " "
      },
      {
        "pos": 3,
        "surface": "תֹ֨הוּ֙",
        "trailer": " "
      },
      {
        "pos": 4,
        "surface": "וָבֹ֔הוּ",
        "trailer": " "
      },
      {
        "pos": 5,
        "surface": "וְחֹ֖שֶׁךְ",
        "trailer": " "
      },
      {
        "pos": 6,
        "surface": "עַל",
        "trailer": "־"
      },
      {
        "pos": 7,
        "surface": "פְּנֵ֣י",
        "trailer": " "
      },
      {
        "pos": 8,
        "surface": "תְה֑וֹם",
        "trailer": " "
      },
      {
        "pos": 9,
        "surface": "וְר֣וּחַ",
        "trailer": " "
      },
      {
        "pos": 10,
        "surface": "אֱלֹהִ֔ים",
        "trailer": " "
      },
      {
        "pos": 11,
        "surface": "מְרַחֶ֖פֶת",
        "trailer": " "
      },
      {
        "pos": 12,
        "surface": "עַל",
        "trailer": "־"
      },
      {
        "pos": 13,
        "surface": "פְּנֵ֥י",
        "trailer": " "
      },
      {
        "pos": 14,
        "surface": "הַמָּֽיִם",
        "trailer": "׃"
      }
    ]
  },
  {
    "id": "gen-1-3",
    "book": "Genesis",
    "chapter": 1,
    "verse": 3,
    "osis": "Gen.1.3",
    "label": "Genesis 1:3",
    "text": "וַיֹּ֥אמֶר אֱלֹהִ֖ים יְהִ֣י א֑וֹר וַֽיְהִי־אֽוֹר׃",
    "words": [
      {
        "pos": 1,
        "surface": "וַיֹּ֥אמֶר",
        "trailer": " "
      },
      {
        "pos": 2,
        "surface": "אֱלֹהִ֖ים",
        "trailer": " "
      },
      {
        "pos": 3,
        "surface": "יְהִ֣י",
        "trailer": " "
      },
      {
        "pos": 4,
        "surface": "א֑וֹר",
        "trailer": " "
      },
      {
        "pos": 5,
        "surface": "וַֽיְהִי",
        "trailer": "־"
      },
      {
        "pos": 6,
        "surface": "אֽוֹר",
        "trailer": "׃"
      }
    ]
  },
  {
    "id": "gen-1-4",
    "book": "Genesis",
    "chapter": 1,
    "verse": 4,
    "osis": "Gen.1.4",
    "label": "Genesis 1:4",
    "text": "וַיַּ֧רְא אֱלֹהִ֛ים אֶת־הָא֖וֹר כִּי־ט֑וֹב וַיַּבְדֵּ֣ל אֱלֹהִ֔ים בֵּ֥ין הָא֖וֹר וּבֵ֥ין הַחֹֽשֶׁךְ׃",
    "words": [
      {
        "pos": 1,
        "surface": "וַיַּ֧רְא",
        "trailer": " "
      },
      {
        "pos": 2,
        "surface": "אֱלֹהִ֛ים",
        "trailer": " "
      },
      {
        "pos": 3,
        "surface": "אֶת",
        "trailer": "־"
      },
      {
        "pos": 4,
        "surface": "הָא֖וֹר",
        "trailer": " "
      },
      {
        "pos": 5,
        "surface": "כִּי",
        "trailer": "־"
      },
      {
        "pos": 6,
        "surface": "ט֑וֹב",
        "trailer": " "
      },
      {
        "pos": 7,
        "surface": "וַיַּבְדֵּ֣ל",
        "trailer": " "
      },
      {
        "pos": 8,
        "surface": "אֱלֹהִ֔ים",
        "trailer": " "
      },
      {
        "pos": 9,
        "surface": "בֵּ֥ין",
        "trailer": " "
      },
      {
        "pos": 10,
        "surface": "הָא֖וֹר",
        "trailer": " "
      },
      {
        "pos": 11,
        "surface": "וּבֵ֥ין",
        "trailer": " "
      },
      {
        "pos": 12,
        "surface": "הַחֹֽשֶׁךְ",
        "trailer": "׃"
      }
    ]
  },
  {
    "id": "gen-1-7",
    "book": "Genesis",
    "chapter": 1,
    "verse": 7,
    "osis": "Gen.1.7",
    "label": "Genesis 1:7",
    "text": "וַיַּ֣עַשׂ אֱלֹהִים֮ אֶת־הָרָקִיעַ֒ וַיַּבְדֵּ֗ל בֵּ֤ין הַמַּ֨יִם֙ אֲשֶׁר֙ מִתַּ֣חַת לָרָקִ֔יעַ וּבֵ֣ין הַמַּ֔יִם אֲשֶׁ֖ר מֵעַ֣ל לָרָקִ֑יעַ וַֽיְהִי־כֵֽן׃",
    "words": [
      {
        "pos": 1,
        "surface": "וַיַּ֣עַשׂ",
        "trailer": " "
      },
      {
        "pos": 2,
        "surface": "אֱלֹהִים֮",
        "trailer": " "
      },
      {
        "pos": 3,
        "surface": "אֶת",
        "trailer": "־"
      },
      {
        "pos": 4,
        "surface": "הָרָקִיעַ֒",
        "trailer": " "
      },
      {
        "pos": 5,
        "surface": "וַיַּבְדֵּ֗ל",
        "trailer": " "
      },
      {
        "pos": 6,
        "surface": "בֵּ֤ין",
        "trailer": " "
      },
      {
        "pos": 7,
        "surface": "הַמַּ֨יִם֙",
        "trailer": " "
      },
      {
        "pos": 8,
        "surface": "אֲשֶׁר֙",
        "trailer": " "
      },
      {
        "pos": 9,
        "surface": "מִתַּ֣חַת",
        "trailer": " "
      },
      {
        "pos": 10,
        "surface": "לָרָקִ֔יעַ",
        "trailer": " "
      },
      {
        "pos": 11,
        "surface": "וּבֵ֣ין",
        "trailer": " "
      },
      {
        "pos": 12,
        "surface": "הַמַּ֔יִם",
        "trailer": " "
      },
      {
        "pos": 13,
        "surface": "אֲשֶׁ֖ר",
        "trailer": " "
      },
      {
        "pos": 14,
        "surface": "מֵעַ֣ל",
        "trailer": " "
      },
      {
        "pos": 15,
        "surface": "לָרָקִ֑יעַ",
        "trailer": " "
      },
      {
        "pos": 16,
        "surface": "וַֽיְהִי",
        "trailer": "־"
      },
      {
        "pos": 17,
        "surface": "כֵֽן",
        "trailer": "׃"
      }
    ]
  }
];

export const PUBLIC_CATALOG_DATE = "2026-12-02";

export const WORD_OF_THE_WEEK_SLUG = "gen-1-1-1";

export function publicWord(slug: string): PublicWord | null {
  return PUBLIC_WORDS.find((word) => word.slug === slug) ?? null;
}

export function publicVerse(id: string): PublicVerse | null {
  return PUBLIC_VERSES.find((verse) => verse.id === id) ?? null;
}

export function publicVerseText(verse: PublicVerse): string {
  return verse.words.map((word) => word.surface + word.trailer).join("");
}
