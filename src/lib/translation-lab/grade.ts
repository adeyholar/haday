import { ADONAI_NOTE } from "@/lib/translation-lab/credits";
import {
  chunkById,
  chunkWords,
  hasDivineName,
  maqafGroups,
  type LabChunk,
  type LabParticle,
  type LabPath,
  type LabRole,
  type LabStep,
  type LabVerse,
  GEN_1_3,
} from "@/lib/translation-lab/verse";

export type ChunkMark = {
  id: string;
  roles: readonly LabRole[];
  particles: readonly string[];
};

function sameParticles(marked: readonly string[], expected: readonly LabParticle[]): boolean {
  if (marked.length !== expected.length) return false;
  const have = [...marked].sort();
  const need = [...expected].sort();
  return have.every((item, index) => item === need[index]);
}

/** Parts of the last OSHB block, after the language mark. Prefixes stay in front. */
function morphParts(morph: string): string[] {
  const blocks = morph
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);
  const block = blocks[blocks.length - 1] ?? "";
  const body = block.startsWith("H") || block.startsWith("A") ? block.slice(1) : block;
  return body
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean);
}

function hasPronominalSuffix(morph: string): boolean {
  const parts = morphParts(morph);
  const last = parts[parts.length - 1] ?? "";
  return last.startsWith("Sp");
}

/** Head stem. A pronominal suffix (Sp…) is not the stem: the part before it is. */
function headPart(morph: string): string {
  const parts = morphParts(morph);
  const last = parts[parts.length - 1] ?? "";
  if (last.startsWith("Sp") && parts.length >= 2) return parts[parts.length - 2] ?? "";
  return last;
}

/** Last OSHB stem letter, ignoring a pronominal suffix. Prefixes stay in front of the head. */
export function stemLetter(morph: string): string {
  return headPart(morph)[0] ?? "";
}

/**
 * A noun role cannot sit on a verb stem, and a verb role cannot sit on a noun stem.
 * `other` does not fight a morph. The key must still match exactly.
 */
export function roleFitsMorph(role: LabRole, morph: string): boolean {
  const head = headPart(morph);
  const stem = head[0] ?? "";
  switch (role) {
    case "verb":
      return stem === "V";
    case "subject":
      if (stem === "N") return true;
      if (head.startsWith("Pp")) return true;
      return head.startsWith("Ac") && hasPronominalSuffix(morph);
    case "object":
      return stem === "N" || head.startsWith("To");
    case "particle":
      if (stem === "" || stem === "V" || stem === "N") return false;
      if (stem === "R" && hasPronominalSuffix(morph)) return false;
      return true;
    case "other":
      return true;
    default: {
      const exhaustive: never = role;
      return exhaustive;
    }
  }
}

function rolesFitWords(roles: readonly LabRole[], morphs: readonly string[]): boolean {
  return roles.length === morphs.length && roles.every((role, index) => roleFitsMorph(role, morphs[index] ?? ""));
}

/** Role per word, plus particles. A key that fights the morph is a miss. */
export function gradeChunks(marks: readonly ChunkMark[], verse: LabVerse = GEN_1_3): { ok: boolean; missed: string[] } {
  const missed: string[] = [];
  for (const chunk of verse.chunks) {
    const morphs = chunkWords(chunk, verse).map((word) => word.morph);
    const mark = marks.find((item) => item.id === chunk.id);
    const keyOk = rolesFitWords(chunk.roles, morphs);
    const markOk =
      keyOk &&
      !!mark &&
      rolesFitWords(mark.roles, morphs) &&
      mark.roles.length === chunk.roles.length &&
      mark.roles.every((role, index) => role === chunk.roles[index]) &&
      sameParticles(mark.particles, chunk.particles);
    if (!markOk) missed.push(chunk.id);
  }
  return { ok: missed.length === 0, missed };
}

/** Say tiles: the chunk literal, plus `also`. Smooth is not accepted here unless it is already in `also`. */
export function acceptedGlosses(chunk: LabChunk): readonly string[] {
  return [chunk.literal, ...chunk.also];
}

export function sayAccepted(chunk: LabChunk, choice: string): boolean {
  const text = choice.trim();
  return acceptedGlosses(chunk).some((gloss) => gloss === text);
}

export function gradeSay(chunkId: string, choice: string, verse: LabVerse = GEN_1_3): boolean {
  const chunk = chunkById(chunkId, verse);
  if (!chunk) return false;
  return sayAccepted(chunk, choice);
}

function choiceSeed(id: string): number {
  let seed = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    seed ^= id.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  return seed >>> 0;
}

/** Three tiles. The order is fixed per chunk, and the literal is not always in the middle. */
export function sayChoices(chunk: LabChunk): [string, string, string] {
  const tiles = [chunk.literal, chunk.wrong[0], chunk.wrong[1]];
  let seed = choiceSeed(chunk.id);
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const swap = tiles[i] ?? chunk.literal;
    tiles[i] = tiles[j] ?? swap;
    tiles[j] = swap;
  }
  const [first, second, third] = tiles;
  if (first === undefined || second === undefined || third === undefined) {
    return [chunk.literal, chunk.wrong[0], chunk.wrong[1]];
  }
  return [first, second, third];
}

export function gradeAssemble(order: readonly string[], verse: LabVerse = GEN_1_3): boolean {
  const accepted = verse.chunks.map((chunk) => chunk.literal);
  return accepted.length === order.length && accepted.every((tile, index) => tile === order[index]);
}

/** Smooth slot: the chunk `smooth`, or a `smoothAlso` alternate. Say tiles stay out. */
export function smoothAccepted(chunk: LabChunk, choice: string): boolean {
  const text = choice.trim();
  if (chunk.smooth === text) return true;
  return (chunk.smoothAlso ?? []).some((item) => item === text);
}

/** True only when every slot is that chunk’s smooth wording, in Hebrew order. */
export function gradeSmooth(order: readonly string[], verse: LabVerse = GEN_1_3): boolean {
  return verse.chunks.length === order.length && verse.chunks.every((chunk, index) => smoothAccepted(chunk, order[index] ?? ""));
}

export function smoothTiles(verse: LabVerse = GEN_1_3): { id: string; label: string }[] {
  return [...verse.chunks].reverse().map((chunk) => ({ id: chunk.id, label: chunk.smooth }));
}

const LORD = "the LORD";
const ADONAI = "Adonai";

/** The flowing sentence, plus “the LORD” (“the LORD God” for “Adonai God”) where that verse allows it. */
export function flowingSentences(verse: LabVerse, which: "literal" | "smooth"): string[] {
  const model = which === "literal" ? verse.sentenceLiteral : verse.sentenceSmooth;
  if (!model) return [];
  if (verse.sentenceAlsoDivineName && model.includes(ADONAI)) {
    return [model, model.replaceAll(ADONAI, LORD)];
  }
  return [model];
}

export function gradeFlowingSentence(text: string, verse: LabVerse, which: "literal" | "smooth"): boolean {
  return flowingSentences(verse, which).includes(text.trim());
}

export function assembleTiles(verse: LabVerse = GEN_1_3): { id: string; label: string }[] {
  return [...verse.chunks].reverse().map((chunk) => ({ id: chunk.id, label: chunk.literal }));
}

export function lookReadings(verse: LabVerse = GEN_1_3): { ylt: string; web: string; jps: string; note: string | null } {
  return {
    ylt: verse.readings.ylt,
    web: verse.readings.web,
    jps: verse.readings.jps,
    note: hasDivineName(verse.text) ? ADONAI_NOTE : null,
  };
}

/** Published English waits for Look. */
export function publishedEnglishVisible(step: LabStep): boolean {
  return step === "look";
}

/** A note with Latin letters carries an English gloss. Hebrew-only notes do not. */
export function noteCarriesEnglishGloss(text: string): boolean {
  return /[A-Za-z]/.test(text);
}

/**
 * On Read, a gloss-bearing note stays hidden until the gloss tap.
 * Hebrew-only notes, and every note after Read, stay visible.
 */
export function readNoteVisible(text: string, step: LabStep, englishTapped: boolean): boolean {
  if (step !== "read") return true;
  if (!noteCarriesEnglishGloss(text)) return true;
  return englishTapped;
}

/** Both paths keep the class gloss behind a tap. */
export function glossVisible(path: LabPath, englishTapped: boolean): boolean {
  switch (path) {
    case "bbh":
    case "iibs":
      return englishTapped;
    default: {
      const exhaustive: never = path;
      return exhaustive;
    }
  }
}

/** /iibs/lab hides the Say tiles until a tap. /listen/lab shows them. */
export function sayChoicesVisible(path: LabPath, revealed: boolean): boolean {
  switch (path) {
    case "iibs":
      return revealed;
    case "bbh":
      return true;
    default: {
      const exhaustive: never = path;
      return exhaustive;
    }
  }
}

/** /iibs/lab hides the assemble tiles until a tap. /listen/lab shows them. */
export function assembleEnglishVisible(path: LabPath, revealed: boolean): boolean {
  switch (path) {
    case "iibs":
      return revealed;
    case "bbh":
      return true;
    default: {
      const exhaustive: never = path;
      return exhaustive;
    }
  }
}

/** /iibs/lab hides the smooth tiles until a tap. /listen/lab shows them. */
export function smoothEnglishVisible(path: LabPath, revealed: boolean): boolean {
  switch (path) {
    case "iibs":
      return revealed;
    case "bbh":
      return true;
    default: {
      const exhaustive: never = path;
      return exhaustive;
    }
  }
}

/** /iibs/lab hides Look until a tap. /listen/lab shows it once the step is Look. */
export function lookEnglishVisible(path: LabPath, step: LabStep, revealed: boolean): boolean {
  if (!publishedEnglishVisible(step)) return false;
  switch (path) {
    case "iibs":
      return revealed;
    case "bbh":
      return true;
    default: {
      const exhaustive: never = path;
      return exhaustive;
    }
  }
}

/** A wrong tile must not be a YLT or WEB reading, or the JPS line. */
export function isPublishedReading(choice: string, verse: LabVerse = GEN_1_3): boolean {
  const text = choice.trim();
  const published = [verse.readings.ylt, verse.readings.web, verse.readings.jps];
  return published.some((line) => line === text);
}

/** A chunk may hold more than one maqqef group. A group is never split across chunks. */
export function chunksFollowMaqaf(verse: LabVerse = GEN_1_3): boolean {
  const groups = maqafGroups(verse).filter((group) => group.length > 1);
  return groups.every((group) => {
    const numbers = group.map((word) => word.n);
    const owner = verse.chunks.find((chunk) => numbers.every((n) => chunk.words.includes(n)));
    if (!owner) return false;
    const start = owner.words.indexOf(numbers[0] ?? -1);
    return numbers.every((n, index) => owner.words[start + index] === n);
  });
}
