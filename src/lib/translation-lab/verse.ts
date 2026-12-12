import { lettersOnly } from "@/lib/hebrew";
import gen13 from "../../../data/translation-lab/gen-1-3.json";
import gen46 from "../../../data/translation-lab/gen-4-6.json";
import gen79 from "../../../data/translation-lab/gen-7-9.json";
import gen1013 from "../../../data/translation-lab/gen-10-13.json";
import gen1417 from "../../../data/translation-lab/gen-14-17.json";
import gen1821 from "../../../data/translation-lab/gen-18-21.json";
import gen2225 from "../../../data/translation-lab/gen-22-25.json";
import gen2629 from "../../../data/translation-lab/gen-26-29.json";

export const LAB_PARTICLES = ["ו", "אֵת", "כִּי", "לֹא", "מִן", "בְּ", "הַ", "לְ", "כְּ", "אֲשֶׁר", "הֲ"] as const;
export type LabParticle = (typeof LAB_PARTICLES)[number];
export type LabRole = "subject" | "verb" | "object" | "particle" | "other";
export type LabPath = "bbh" | "iibs";
export type LabStep = "read" | "chunk" | "say" | "assemble" | "smooth" | "look";

export type LabWord = {
  n: number;
  id: string;
  surface: string;
  trailer: string;
  lemma: string;
  morph: string;
  consonants: string;
};

export type LabChunk = {
  id: string;
  words: number[];
  /** One role per word, in word order. A maqqef group is never split. */
  roles: LabRole[];
  particles: LabParticle[];
  literal: string;
  /** Extra literal forms accepted beside `literal`. Not smooth-only alternates. */
  also: string[];
  smooth: string;
  /** Accepted in the smooth check only. Never a Say tile. */
  smoothAlso?: string[];
  /** Shown after the smooth wording for this chunk is accepted. */
  learnerNote?: string;
  wrong: [string, string];
  wrongSource: [string, string];
};

export type LabReadings = { ylt: string; web: string; jps: string };

export type LabReadNote = {
  text: string;
  /** Word number this note is about, when it names one word. */
  word?: number;
  /** Show this qere before the stored ketiv surface. The stored word stays the ketiv. */
  qere?: { word: number; form: string };
};

/** After submit, these chunks are one line. Tiles and grading stay separate. */
export type LabTogether = { ids: string[]; text: string };

export type LabVerse = {
  ref: string;
  book: string;
  chapter: number;
  verse: number;
  oshb: string;
  dataset: string;
  text: string;
  words: LabWord[];
  chunks: LabChunk[];
  readings: LabReadings;
  /** Flowing English in a literal word order. Not a join of the chunk tiles. */
  sentenceLiteral?: string;
  /** Flowing English after a correct smooth check. Not a join of the chunk tiles. */
  sentenceSmooth?: string;
  /** A sentence that says “Adonai” also accepts “the LORD” (“the LORD God” when the model says “Adonai God”). */
  sentenceAlsoDivineName?: boolean;
  /** After-submit and Read notes. No review commentary. */
  readNotes?: LabReadNote[];
  displayTogether?: LabTogether[];
};

const MAQAF = "־";

function asCatalog(input: readonly object[]): LabVerse[] {
  return input as LabVerse[];
}

/** Genesis order: 1–3, then 4–6, then 7–9, then 10–13, then 14–17, then 18–21, then 22–25, then 26–29. */
export const LAB_VERSES: readonly LabVerse[] = [
  ...asCatalog(gen13),
  ...asCatalog(gen46),
  ...asCatalog(gen79),
  ...asCatalog(gen1013),
  ...asCatalog(gen1417),
  ...asCatalog(gen1821),
  ...asCatalog(gen2225),
  ...asCatalog(gen2629),
];

function requireVerse(ref: string): LabVerse {
  const verse = LAB_VERSES.find((item) => item.ref === ref);
  if (!verse) throw new Error(`Missing lab verse ${ref}`);
  return verse;
}

export const GEN_1_3: LabVerse = requireVerse("Gen.1.3");

export function labVerseByRef(ref: string): LabVerse | undefined {
  return LAB_VERSES.find((item) => item.ref === ref);
}

/** Verses grouped by chapter, in catalog order. */
export function labChapterGroups(verses: readonly LabVerse[] = LAB_VERSES): { chapter: number; verses: LabVerse[] }[] {
  const groups = new Map<number, LabVerse[]>();
  for (const verse of verses) {
    const rows = groups.get(verse.chapter);
    if (rows) rows.push(verse);
    else groups.set(verse.chapter, [verse]);
  }
  return [...groups.keys()].sort((a, b) => a - b).map((chapter) => ({ chapter, verses: groups.get(chapter) ?? [] }));
}

export function nfcHebrew(text: string): string {
  return text.normalize("NFC");
}

export function wordFace(word: LabWord): string {
  return nfcHebrew(word.surface);
}

/** Qere first, stored ketiv beside it. Other words stay the stored surface. */
export function shownWord(word: LabWord, verse: LabVerse): string {
  const qere = verse.readNotes?.find((note) => note.qere?.word === word.n)?.qere?.form;
  const face = wordFace(word);
  if (!qere) return face;
  return `${qere} ${face}`;
}

/** OSHB groups. A maqqef trailer binds this word to the next, including a longer chain. Never split one. */
export function maqafGroups(verse: LabVerse = GEN_1_3): LabWord[][] {
  const groups: LabWord[][] = [];
  let index = 0;
  while (index < verse.words.length) {
    const group: LabWord[] = [];
    const word = verse.words[index];
    if (!word) break;
    group.push(word);
    while (index < verse.words.length - 1 && verse.words[index]?.trailer.includes(MAQAF)) {
      index += 1;
      const next = verse.words[index];
      if (!next) break;
      group.push(next);
    }
    groups.push(group);
    index += 1;
  }
  return groups;
}

export function chunkById(id: string, verse: LabVerse = GEN_1_3): LabChunk | undefined {
  return verse.chunks.find((chunk) => chunk.id === id);
}

export function chunkWords(chunk: LabChunk, verse: LabVerse = GEN_1_3): LabWord[] {
  return chunk.words.map((n) => {
    const word = verse.words.find((item) => item.n === n);
    if (!word) throw new Error(`Missing OSHB word ${verse.ref}#${n}`);
    return word;
  });
}

/** Hebrew of one chunk. A maqqef group is drawn with the maqqef, not a space. */
export function chunkHebrew(chunk: LabChunk, verse: LabVerse = GEN_1_3): string {
  const words = chunkWords(chunk, verse);
  return words
    .map((word, index) => wordFace(word) + (index < words.length - 1 ? word.trailer : ""))
    .join("");
}

/** Same as chunkHebrew, with a qere shown before its ketiv. */
export function chunkShown(chunk: LabChunk, verse: LabVerse = GEN_1_3): string {
  const words = chunkWords(chunk, verse);
  return words
    .map((word, index) => shownWord(word, verse) + (index < words.length - 1 ? word.trailer : ""))
    .join("");
}

export function verseHebrew(verse: LabVerse = GEN_1_3): string {
  return nfcHebrew(verse.text);
}

export function hasDivineName(hebrew: string): boolean {
  return lettersOnly(hebrew).includes("יהוה");
}

/** Hebrew-order lines for Look. A displayTogether group is one line. */
export function lookOrderLines(verse: LabVerse): string[] {
  const lines: string[] = [];
  const skip = new Set<string>();
  for (const chunk of verse.chunks) {
    if (skip.has(chunk.id)) continue;
    const group = verse.displayTogether?.find((item) => item.ids[0] === chunk.id);
    if (group) {
      lines.push(group.text);
      for (const id of group.ids) skip.add(id);
      continue;
    }
    lines.push(chunk.smooth);
  }
  return lines;
}
