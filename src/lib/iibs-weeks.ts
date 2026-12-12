import { A_PRIOR_IDS, A_REPAIR_SLOTS, A_SLOT_FREEZE, A_SPLITS } from "@/lib/iibs-a-freeze";
import { B_PRIOR_IDS, B_REPAIR_SLOTS, B_SLOT_FREEZE, B_SPLITS } from "@/lib/iibs-b-freeze";
import { C_PRIOR_IDS, C_REPAIR_SLOTS, C_SLOT_FREEZE, C_SPLITS } from "@/lib/iibs-c-freeze";
import { D_PRIOR_IDS, D_REPAIR_SLOTS, D_SLOT_FREEZE, D_SPLITS } from "@/lib/iibs-d-freeze";
import { E_PRIOR_IDS, E_REPAIR_SLOTS, E_SLOT_FREEZE, E_SPLITS } from "@/lib/iibs-e-freeze";
import { vocabLessons, type IibsVocabLevel, type IibsVocabWord } from "@/lib/iibs-vocab";
import type { Pos, VocabItem } from "@/lib/vocab";

/** Scripture Path study. Each level's words stay in lesson order and split across thirty weeks. The same pointed word with the same meaning is kept once. Different vowels stay. */
export const IIBS_WEEK_LEVELS = ["A", "B", "C", "D", "E"] as const;
export const IIBS_WEEKS = 30;

export function isIibsWeekLevel(value: string | null | undefined): value is IibsVocabLevel {
  return value === "A" || value === "B" || value === "C" || value === "D" || value === "E";
}

export function iibsWeekCount(level: IibsVocabLevel): number {
  return levelWords(level).length ? IIBS_WEEKS : 0;
}

/** Lessons line on Scripture Learn. No level yet keeps the earlier sentence. */
export function scriptureLearnLessonsLine(level: IibsVocabLevel | null): string {
  if (!level) return "Thirty lessons in the level you are in.";
  return `${iibsWeekCount(level)} lessons in Level ${level}`;
}

export function iibsWeekItems(level: IibsVocabLevel, week: number): VocabItem[] {
  const all = levelWords(level);
  if (week < 1 || week > IIBS_WEEKS || !all.length) return [];
  const base = Math.floor(all.length / IIBS_WEEKS);
  const extra = all.length % IIBS_WEEKS;
  let start = 0;
  for (let n = 1; n < week; n += 1) start += base + (n <= extra ? 1 : 0);
  const size = base + (week <= extra ? 1 : 0);
  return all.slice(start, start + size);
}

export function iibsWeekLabel(level: string, week: number): string {
  return `Level ${level} · Week ${week}`;
}

/** Every Scripture Path lemma, levels A–E, plus the people-words below. Used by the reading loop, not by a week sitting. */
let iibsAll: VocabItem[] | null = null;
export function iibsPathItems(): VocabItem[] {
  if (!iibsAll) iibsAll = [...IIBS_WEEK_LEVELS.flatMap((level) => levelWords(level)), ...readingLemmas()];
  return iibsAll;
}

const WORDS = new Map<IibsVocabLevel, VocabItem[]>();
const LEGACY = new Map<string, string>();
let studyIds: Set<string> | null = null;
let repairsLinked = false;
let repairsLinking = false;

/** Stable id. It is a hash of the pointed word and its meaning, not its place in the lesson. */
export function iibsWordId(level: IibsVocabLevel, hebrew: string, gloss: string): string {
  let hash = 2166136261;
  const text = `${hebrew}\n${gloss}`;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `iibs-${level.toLowerCase()}-${(hash >>> 0).toString(36)}`;
}

/**
 * People-words the coursebook still files under a place or a person.
 * Reading-pool only. Not a lesson row, so the lesson counts stay put.
 * יְמִינִי is the people-word inside בֶן־יְמִינִי, not the compound name.
 */
const BENJAMITE = "יְמִינִי";
let readingAll: VocabItem[] | null = null;
function readingCard(level: IibsVocabLevel, hebrew: string, gloss: string): VocabItem {
  return {
    id: iibsWordId(level, hebrew, gloss),
    hebrew,
    translit: "",
    gloss,
    alts: [],
    pos: "gentilic",
    chapter: 0,
    freq: 0,
  };
}
function readingLemmas(): VocabItem[] {
  if (readingAll) return readingAll;
  const specs: { level: IibsVocabLevel; gloss: string; from: string }[] = [
    { level: "A", gloss: "Levite", from: "Levi, Levite" },
    { level: "A", gloss: "Assyrian", from: "Asshur, Assyria" },
    { level: "B", gloss: "Chaldean", from: "Chaldeans" },
    { level: "E", gloss: "Mede", from: "Media, Medes" },
    { level: "E", gloss: "Persian", from: "Persia" },
  ];
  const out: VocabItem[] = [];
  for (const spec of specs) {
    const hebrew = levelWords(spec.level).find((item) => item.gloss === spec.from)?.hebrew;
    if (!hebrew) continue;
    out.push(readingCard(spec.level, hebrew, spec.gloss));
  }
  out.push(readingCard("A", BENJAMITE, "Benjamite"));
  readingAll = out;
  return out;
}

function levelWords(level: IibsVocabLevel): VocabItem[] {
  const cached = WORDS.get(level);
  if (cached) return cached;
  const seen = new Set<string>();
  const out: VocabItem[] = [];
  const lessons = vocabLessons(level) ?? [];
  lessons.forEach((lesson, lessonIndex) => {
    lesson.forEach((word, index) => {
      const item = toItem(level, lessonIndex + 1, index + 1, word, seen);
      if (item) out.push(item);
    });
  });
  noteTwinMeanings(out);
  WORDS.set(level, out);
  return out;
}

type RepairSplit = { from: string; slots: readonly string[] };
type RepairBook = {
  freeze: ReadonlyMap<string, string>;
  prior: ReadonlyMap<string, string>;
  slots: readonly string[];
  splits: readonly RepairSplit[];
};

const A_FREEZE_ID = new Map(A_SLOT_FREEZE.map((row) => [row.slot, row.id]));
const A_PRIOR_ID = new Map(A_PRIOR_IDS.map((row) => [row.slot, row.id]));
const B_FREEZE_ID = new Map(B_SLOT_FREEZE.map((row) => [row.slot, row.id]));
const B_PRIOR_ID = new Map(B_PRIOR_IDS.map((row) => [row.slot, row.id]));
const C_FREEZE_ID = new Map(C_SLOT_FREEZE.map((row) => [row.slot, row.id]));
const C_PRIOR_ID = new Map(C_PRIOR_IDS.map((row) => [row.slot, row.id]));
const D_FREEZE_ID = new Map(D_SLOT_FREEZE.map((row) => [row.slot, row.id]));
const D_PRIOR_ID = new Map(D_PRIOR_IDS.map((row) => [row.slot, row.id]));
const E_FREEZE_ID = new Map(E_SLOT_FREEZE.map((row) => [row.slot, row.id]));
const E_PRIOR_ID = new Map(E_PRIOR_IDS.map((row) => [row.slot, row.id]));

/** Ids from before a study gloss was cleaned. A slot may list more than one. Same chain as the freeze. */
export const GLOSS_PRIOR_IDS: readonly { slot: string; id: string }[] = [
  { slot: "iibs-a-14-16", id: "iibs-a-1nyfg4t" },
  { slot: "iibs-b-10-07", id: "iibs-b-1ei05zb" },
  { slot: "iibs-b-10-07", id: "iibs-b-b4vibj" },
  { slot: "iibs-b-24-08", id: "iibs-b-ww04e3" },
  { slot: "iibs-b-24-08", id: "iibs-b-u5rdge" },
  { slot: "iibs-b-25-09", id: "iibs-b-1o0fj5v" },
  { slot: "iibs-c-09-02", id: "iibs-c-bxw4cx" },
  { slot: "iibs-c-09-07", id: "iibs-c-1rem5dj" },
  { slot: "iibs-c-11-05", id: "iibs-c-u7hrii" },
  { slot: "iibs-c-19-04", id: "iibs-c-11oywpf" },
  { slot: "iibs-c-24-08", id: "iibs-c-hdsa70" },
  { slot: "iibs-c-28-03", id: "iibs-c-cb9a47" },
  { slot: "iibs-c-28-06", id: "iibs-c-1b6s778" },
  { slot: "iibs-c-28-06", id: "iibs-c-1xcifal" },
  { slot: "iibs-c-29-01", id: "iibs-c-6vnddv" },
  { slot: "iibs-d-04-01", id: "iibs-d-z6rwq7" },
  { slot: "iibs-d-04-01", id: "iibs-d-81iy5q" },
  { slot: "iibs-d-08-05", id: "iibs-d-1gv6fru" },
  { slot: "iibs-d-08-05", id: "iibs-d-1lhpv2x" },
  { slot: "iibs-d-13-01", id: "iibs-d-1ywerk3" },
  { slot: "iibs-d-13-07", id: "iibs-d-1cg7cwu" },
  { slot: "iibs-d-13-07", id: "iibs-d-roklih" },
  { slot: "iibs-e-19-04", id: "iibs-e-1jenyn0" },
  { slot: "iibs-e-26-04", id: "iibs-e-iozz0a" },
];

/** One book per level. A, B, C, D, and E have a frozen repair. The live guard runs after every level is built. */
const REPAIR_BOOKS: Partial<Record<IibsVocabLevel, RepairBook>> = {
  A: { freeze: A_FREEZE_ID, prior: A_PRIOR_ID, slots: A_REPAIR_SLOTS, splits: A_SPLITS },
  B: { freeze: B_FREEZE_ID, prior: B_PRIOR_ID, slots: B_REPAIR_SLOTS, splits: B_SPLITS },
  C: { freeze: C_FREEZE_ID, prior: C_PRIOR_ID, slots: C_REPAIR_SLOTS, splits: C_SPLITS },
  D: { freeze: D_FREEZE_ID, prior: D_PRIOR_ID, slots: D_REPAIR_SLOTS, splits: D_SPLITS },
  E: { freeze: E_FREEZE_ID, prior: E_PRIOR_ID, slots: E_REPAIR_SLOTS, splits: E_SPLITS },
};

/** One old id is carried to the first real new word and not to any word after it. */
export function firstRepairTarget(targets: readonly string[]): string | undefined {
  for (const slot of targets) {
    if (slot) return slot;
  }
  return undefined;
}

function liveWordIds(): Set<string> {
  const live = new Set<string>();
  for (const items of WORDS.values()) {
    for (const item of items) live.add(item.id);
  }
  return live;
}

/** A live study id is never stored as an old id. */
function linkOld(live: Set<string>, oldId: string, nextId: string) {
  if (!oldId || !nextId || oldId === nextId || live.has(oldId)) return;
  if (!LEGACY.has(oldId)) LEGACY.set(oldId, nextId);
}

/** Pre-fix hashes chain to the id the place has now. A later edit chains the id it replaced. A split keeps the first live target only. */
function linkLevelRepairs(level: IibsVocabLevel, live: Set<string>) {
  const book = REPAIR_BOOKS[level];
  if (!book) return;
  const slots = new Set<string>([...book.slots, ...book.prior.keys()]);
  for (const slot of slots) {
    const from = book.freeze.get(slot);
    const current = LEGACY.get(slot);
    if (!from || !current || from === current) continue;
    const mid = book.prior.get(slot);
    if (mid && mid !== current && mid !== from && !live.has(mid)) {
      linkOld(live, mid, current);
      linkOld(live, from, mid);
    } else {
      linkOld(live, from, current);
    }
    if (!live.has(slot)) LEGACY.set(slot, from);
  }
  for (const split of book.splits) {
    const slot = firstRepairTarget(split.slots);
    if (!slot) continue;
    let target = LEGACY.get(slot) ?? slot;
    const seen = new Set<string>();
    while (LEGACY.has(target) && !seen.has(target)) {
      seen.add(target);
      const next = LEGACY.get(target);
      if (!next || next === target) break;
      target = next;
    }
    if (!live.has(target)) continue;
    linkOld(live, split.from, target);
  }
}

function ensureRepairLinks() {
  if (repairsLinked || repairsLinking) return;
  repairsLinking = true;
  for (const level of IIBS_WEEK_LEVELS) levelWords(level);
  const live = liveWordIds();
  for (const row of GLOSS_PRIOR_IDS) {
    const current = LEGACY.get(row.slot);
    if (current) linkOld(live, row.id, current);
  }
  for (const level of IIBS_WEEK_LEVELS) linkLevelRepairs(level, live);
  repairsLinked = true;
  repairsLinking = false;
}

/** The place-based id dealt on 14 Oct, then any later hash of the same word. A live id is not an old id. */
export function iibsLegacyId(id: string): string | undefined {
  ensureRepairLinks();
  const live = iibsStudyIdSet();
  if (live.has(id)) return undefined;
  let current = id;
  const seen = new Set<string>();
  let hopped = false;
  while (LEGACY.has(current) && !seen.has(current)) {
    seen.add(current);
    const next = LEGACY.get(current);
    if (!next || next === current) break;
    current = next;
    hopped = true;
    if (live.has(current)) break;
  }
  return hopped ? current : undefined;
}

/** Ids the week builder actually deals, plus the reading-pool people-words. A save may keep these and no other `iibs-` key. */
export function iibsStudyIdSet(): Set<string> {
  if (studyIds) return studyIds;
  const ids = new Set<string>();
  for (const level of IIBS_WEEK_LEVELS) {
    for (const item of levelWords(level)) ids.add(item.id);
  }
  for (const item of readingLemmas()) ids.add(item.id);
  studyIds = ids;
  return ids;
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

/** Drop a parenthetical note, including a note inside a note. A stray parenthesis is dropped too. */
export function cleanGloss(gloss: string): string {
  let out = "";
  let depth = 0;
  for (const ch of gloss) {
    if (ch === "(") {
      if (depth === 0) out = out.replace(/\s+$/, "");
      depth += 1;
      continue;
    }
    if (ch === ")") {
      if (depth > 0) depth -= 1;
      continue;
    }
    if (depth === 0) out += ch;
  }
  return out.replace(/\s+/g, " ").replace(/\s+([,;])/g, "$1").trim();
}

function toItem(
  level: IibsVocabLevel,
  lesson: number,
  place: number,
  word: IibsVocabWord,
  seen: Set<string>,
): VocabItem | null {
  const gloss = cleanGloss(word.gloss);
  if (!word.hebrew || !gloss) return null;
  const key = `${word.hebrew}\n${gloss}`;
  if (seen.has(key)) return null;
  seen.add(key);
  const id = iibsWordId(level, word.hebrew, gloss);
  const slot = `iibs-${level.toLowerCase()}-${String(lesson).padStart(2, "0")}-${String(place).padStart(2, "0")}`;
  if (slot !== id) LEGACY.set(slot, id);
  const plural = word.plural.replace(/\s+/g, " ").trim();
  return {
    id,
    hebrew: word.hebrew,
    translit: "",
    gloss,
    alts: [],
    pos: posOf(word.kind),
    chapter: 0,
    freq: 0,
    stems: plural ? `Plural ${plural}` : undefined,
  };
}

/** The same pointed spelling kept twice, with two meanings, accepts either meaning. */
function noteTwinMeanings(items: VocabItem[]) {
  const twins = new Map<string, VocabItem[]>();
  for (const item of items) {
    if (item.gloss.toLowerCase().includes("object marker")) continue;
    const group = twins.get(item.hebrew) ?? [];
    group.push(item);
    twins.set(item.hebrew, group);
  }
  for (const group of twins.values()) {
    if (group.length < 2) continue;
    for (const item of group) {
      const others = group.filter((other) => other !== item).map((other) => other.gloss);
      item.alts = others;
      const note = `Also ${others.join("; ")}`;
      item.stems = item.stems ? `${item.stems}. ${note}` : note;
    }
  }
}
