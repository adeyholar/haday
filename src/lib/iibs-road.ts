import { IIBS_VOCAB, type IibsVocabLevel, type IibsVocabWord } from "@/lib/iibs-vocab";
import { displayedHebrew } from "@/lib/hebrew";
import type { ListenItem } from "@/lib/listen";
import { bbhVocab, VOCAB, type Pos, type VocabItem } from "@/lib/vocab";
import { vocabClip } from "@/lib/vocab-clips";
import neuralManifest from "../../public/audio/neural/manifest.json";

export const IIBS_ROAD_LEVELS = ["A", "B", "C", "D", "E"] as const;

export type IibsRoadId = IibsVocabLevel | "all";

/** A dagesh or mappiq (U+05BC) may differ only for these ids. */
export const ROAD_DAGESH_TOLERANCE_IDS = ["attah-now"] as const;

const HOLAM = "\u05B9";
const VAV = "\u05D5";
const METEG = "\u05BD";
const DAGESH = "\u05BC";

type NeuralRow = { he?: string; en?: string };
const NEURAL = neuralManifest as Record<string, NeuralRow>;

const BBH_IDS = new Set(bbhVocab().map((item) => item.id));

type VoiceCandidate = {
  id: string;
  index: number;
  bbh: boolean;
  neural: boolean;
};

/** Pointed-spelling key to candidates. Built once; a card looks up its spellings. */
const BY_SPELLING = new Map<string, VoiceCandidate[]>();
/** Same index with dagesh ignored, only for ROAD_DAGESH_TOLERANCE_IDS. */
const BY_DAGESH_SPELLING = new Map<string, VoiceCandidate[]>();

function pushCandidate(map: Map<string, VoiceCandidate[]>, key: string, candidate: VoiceCandidate) {
  if (!key) return;
  const bucket = map.get(key);
  if (bucket) bucket.push(candidate);
  else map.set(key, [candidate]);
}

function pointedForm(hebrew: string): string {
  return displayedHebrew(hebrew).trim();
}

function dageshTolerant(id: string): boolean {
  return (ROAD_DAGESH_TOLERANCE_IDS as readonly string[]).includes(id);
}

function spellingKey(hebrew: string, ignoreDagesh: boolean): string {
  let text = pointedForm(hebrew).replaceAll(METEG, "");
  if (ignoreDagesh) text = text.replaceAll(DAGESH, "");
  return text.replace(new RegExp(`([\u05D0-\u05EA])${HOLAM}${VAV}`, "g"), `$1${VAV}${HOLAM}`);
}

/** Same word under the road spelling rules. Dagesh differs only for ROAD_DAGESH_TOLERANCE_IDS. */
export function roadFormsMatch(cardHebrew: string, otherHebrew: string, id: string): boolean {
  const key = spellingKey(cardHebrew, dageshTolerant(id));
  return key.length > 0 && key === spellingKey(otherHebrew, dageshTolerant(id));
}

/** Pointed card, each " / " spelling, and each comma spelling. A trailing hyphen is ignored. */
export function roadCardSpellings(hebrew: string): string[] {
  const pointed = pointedForm(hebrew);
  const out: string[] = [];
  const push = (raw: string) => {
    const form = raw.trim().replace(/[-\u05BE]+$/u, "").trim();
    if (!form || out.includes(form)) return;
    out.push(form);
  };
  push(pointed);
  for (const slash of pointed.split(" / ")) {
    const piece = slash.trim();
    push(piece);
    for (const comma of piece.split(",")) push(comma);
  }
  return out;
}

function hasNeuralHe(id: string): boolean {
  return Boolean(NEURAL[id]?.he);
}

function ohbLemmaHe(id: string): string | undefined {
  const clip = vocabClip(id);
  if (clip?.source === "eliran" && clip.kind === "lemma" && clip.he) return clip.he;
  return undefined;
}

function candidateForm(item: VocabItem): string {
  const raw = item.hebrew || vocabClip(item.id)?.he || "";
  return pointedForm(raw);
}

VOCAB.forEach((item, index) => {
  const form = candidateForm(item);
  if (!form) return;
  const candidate: VoiceCandidate = {
    id: item.id,
    index,
    bbh: BBH_IDS.has(item.id),
    neural: hasNeuralHe(item.id),
  };
  if (dageshTolerant(item.id)) pushCandidate(BY_DAGESH_SPELLING, spellingKey(form, true), candidate);
  else pushCandidate(BY_SPELLING, spellingKey(form, false), candidate);
});

function clipCountsForCard(id: string, spellings: string[]): boolean {
  if (hasNeuralHe(id)) return true;
  const ohb = ohbLemmaHe(id);
  if (ohb) return spellings.some((spelling) => roadFormsMatch(spelling, ohb, id));
  return true;
}

function candidatesForSpelling(spelling: string): VoiceCandidate[] {
  const found: VoiceCandidate[] = [];
  const strict = spellingKey(spelling, false);
  if (strict) {
    const exact = BY_SPELLING.get(strict);
    if (exact) found.push(...exact);
  }
  const loose = spellingKey(spelling, true);
  if (loose) {
    const dagesh = BY_DAGESH_SPELLING.get(loose);
    if (dagesh) found.push(...dagesh);
  }
  return found;
}

function voiceFor(hebrew: string): string | undefined {
  const spellings = roadCardSpellings(hebrew);
  if (spellings.length === 0) return undefined;
  const byId = new Map<string, VoiceCandidate>();
  for (const spelling of spellings) {
    for (const candidate of candidatesForSpelling(spelling)) byId.set(candidate.id, candidate);
  }
  const matches = [...byId.values()];
  matches.sort((a, b) => {
    if (a.bbh !== b.bbh) return a.bbh ? -1 : 1;
    if (a.neural !== b.neural) return a.neural ? -1 : 1;
    return a.index - b.index;
  });
  for (const candidate of matches) {
    if (clipCountsForCard(candidate.id, spellings)) return candidate.id;
  }
  return undefined;
}

function posOf(kind: string): Pos {
  const k = kind.toLowerCase();
  if (k.includes("gentilic")) return "gentilic";
  if (k.includes("interrogative")) return "particle";
  if (k.includes("object marker") || k.includes("direct object")) return "particle";
  if (k.includes("adverb") || k.includes("particle") || k.includes("conjunction") || k.includes("interjection")) return "particle";
  if (k.includes("verb")) return "verb";
  if (k.includes("adj")) return "adj";
  if (k.includes("prep")) return "prep";
  if (k.includes("pronoun")) return "pron";
  if (k.includes("proper")) return "name";
  return "noun";
}

function roadGloss(gloss: string): string {
  return gloss
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,;])/g, "$1")
    .trim();
}

function pluralLine(plural: string): string {
  return plural
    .split(/[/|]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");
}

/** One gloss is "Baal" and another row has the same pointed form. They become one road card. */
function withBaalMerged(words: readonly IibsVocabWord[]): IibsVocabWord[] {
  const groups = new Map<string, number[]>();
  words.forEach((word, index) => {
    const form = pointedForm(word.hebrew);
    if (!form) return;
    const group = groups.get(form);
    if (group) group.push(index);
    else groups.set(form, [index]);
  });
  const skip = new Set<number>();
  const glossAt = new Map<number, string>();
  for (const indexes of groups.values()) {
    const baalAt = indexes.find((index) => roadGloss(words[index].gloss) === "Baal");
    if (baalAt === undefined) continue;
    const ownerAt = indexes.find((index) => index !== baalAt && roadGloss(words[index].gloss) !== "Baal");
    if (ownerAt === undefined) continue;
    const ownerGloss = roadGloss(words[ownerAt].gloss);
    const baalGloss = roadGloss(words[baalAt].gloss);
    if (!ownerGloss || !baalGloss) continue;
    glossAt.set(ownerAt, `${ownerGloss}; ${baalGloss}`);
    skip.add(baalAt);
  }
  const out: IibsVocabWord[] = [];
  words.forEach((word, index) => {
    if (skip.has(index)) return;
    const gloss = glossAt.get(index);
    out.push(gloss ? { ...word, gloss } : word);
  });
  return out;
}

function cardsFor(level: IibsVocabLevel, seen: Set<string>): ListenItem[] {
  const words = withBaalMerged(IIBS_VOCAB[level].flat());
  const out: ListenItem[] = [];
  let n = 0;
  for (const word of words) out.push(...one(level, word, seen, () => ++n));
  return out;
}

function one(level: IibsVocabLevel, word: IibsVocabWord, seen: Set<string>, next: () => number): ListenItem[] {
  const gloss = roadGloss(word.gloss);
  const form = pointedForm(word.hebrew);
  const key = form ? `${form}\u0000${gloss}` : "";
  if (!key || seen.has(key)) return [];
  seen.add(key);
  if (!gloss) return [];
  const n = next();
  const also = pluralLine(word.plural);
  const voice = voiceFor(word.hebrew);
  return [
    {
      id: `iibs-${level.toLowerCase()}-${n}`,
      hebrew: word.hebrew,
      translit: "",
      gloss,
      alts: [],
      pos: posOf(word.kind),
      chapter: 0,
      freq: 0,
      heVoiceId: voice,
      alsoHebrew: also || undefined,
      plainEnglish: true,
    },
  ];
}

export function isIibsRoadId(value: string | null | undefined): value is IibsRoadId {
  return value === "all" || value === "A" || value === "B" || value === "C" || value === "D" || value === "E";
}

/** One level, in lesson order. A pointed form plus its road gloss is kept once. */
export function iibsRoadList(id: IibsRoadId): ListenItem[] {
  if (id === "all") {
    const seen = new Set<string>();
    return IIBS_ROAD_LEVELS.flatMap((level) => cardsFor(level, seen));
  }
  return cardsFor(id, new Set());
}
