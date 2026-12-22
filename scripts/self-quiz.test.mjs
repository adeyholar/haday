import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const { itemsForSelection, itemsForWeek, itemsForChapter, quizChoices, VOCAB } = await jiti.import(new URL("../src/lib/vocab.ts", import.meta.url).pathname);
const { VOCAB_S2, itemsForTerm2Chapters, itemsForTerm2Week, term2CardRank, TERM2_PALA_IDS } = await jiti.import(
  new URL("../src/lib/vocab-s2.ts", import.meta.url).pathname,
);
const { lettersOnly } = await jiti.import(new URL("../src/lib/hebrew.ts", import.meta.url).pathname);
const { leadWithWeak, vocabRank } = await jiti.import(new URL("../src/lib/weak-lead.ts", import.meta.url).pathname);
const { applyRating, newCard } = await jiti.import(new URL("../src/lib/srs.ts", import.meta.url).pathname);
const { finalExamDrillItems } = await jiti.import(new URL("../src/lib/final-vocab.ts", import.meta.url).pathname);
const { secondTermBlock } = await jiti.import(new URL("../src/lib/path.ts", import.meta.url).pathname);
const { verseFor } = await jiti.import(new URL("../src/lib/verses.ts", import.meta.url).pathname);
const { tanakhVerseFor } = await jiti.import(new URL("../src/lib/tanakh-pool.ts", import.meta.url).pathname);
const { lessonById } = await jiti.import(new URL("../src/lib/ladder.ts", import.meta.url).pathname);

const TERM2_CHAPTER_LIST = [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];

test("self-quiz deck is the full week/chapter union, not a 12-cap", () => {
  const week3 = itemsForWeek(3);
  const ch5 = itemsForChapter(5);
  const mix = itemsForSelection([3], [5]);
  assert.ok(week3.length > 12, "week 3 has more than a short round");
  assert.equal(mix.length, new Set(mix.map((v) => v.id)).size);
  assert.ok(mix.length >= week3.length);
  assert.ok(mix.length >= ch5.length);
  assert.ok(mix.every((v) => v.hebrew && v.gloss));
});

test("Alef letter Drill is still not week quiz", () => {
  const lesson = lessonById("alef-bereshit");
  const drill = lesson.actions.find((a) => a.kind === "drill");
  assert.ok(drill);
  assert.notEqual(drill.href, "/drill");
});

test("four-way choices are the gloss plus three nearby traps", () => {
  const week3 = itemsForWeek(3);
  const item = week3.find((v) => v.pos === "noun") ?? week3[0];
  const choices = quizChoices(item, week3);
  assert.equal(choices.length, 4);
  assert.equal(new Set(choices).size, 4);
  assert.ok(choices.includes(item.gloss));
  const traps = choices.filter((c) => c !== item.gloss);
  for (const g of traps) {
    const src = VOCAB.find((v) => v.gloss === g);
    assert.ok(src, g);
    const near = Math.abs(src.chapter - item.chapter) <= 4 || src.pos === item.pos;
    assert.ok(near, `${g} (ch ${src.chapter} ${src.pos}) is too far from ${item.gloss}`);
  }
});

test("complete-miss Tanakh examples have Hebrew and English", () => {
  const week3 = itemsForWeek(3);
  const hits = week3.filter((v) => {
    const verse = verseFor(v.id) ?? tanakhVerseFor(v.id);
    return Boolean(verse?.he && verse?.en);
  });
  assert.ok(hits.length >= Math.min(8, week3.length), "most week-3 lemmas have a short Tanakh line");
});

test("semester 2 self-quiz is open, and the hall still sends it home", () => {
  assert.equal(secondTermBlock("/self-quiz", 2), null);
  assert.equal(secondTermBlock("/self-quiz", 2, false), null);
  assert.equal(secondTermBlock("/self-quiz", 2, true), "/bbh");
  assert.equal(secondTermBlock("/self-quiz", 2, { hall: true }), "/bbh");
  assert.equal(secondTermBlock("/cards", 2), "/bbh");
});

test("itemsForTerm2Chapters reads VOCAB_S2, drops only the true repeat, and stays empty for []", () => {
  assert.deepEqual(itemsForTerm2Chapters([]), []);
  const mix = itemsForTerm2Chapters(TERM2_CHAPTER_LIST);
  assert.equal(VOCAB_S2.length, 206);
  assert.equal(mix.length, 205);
  assert.ok(mix.every((item) => item.id.startsWith("s2-")));
  assert.equal(mix.some((item) => item.id.startsWith("f-")), false);
  const finalIds = new Set(finalExamDrillItems().map((item) => item.id));
  assert.equal(mix.some((item) => finalIds.has(item.id)), false);

  const byLemma = new Map();
  for (const item of VOCAB_S2) {
    const key = `${item.hebrew}\0${item.pos}`;
    const list = byLemma.get(key) ?? [];
    list.push(item);
    byLemma.set(key, list);
  }
  const repeats = [...byLemma.values()].filter((list) => list.length > 1);
  assert.equal(repeats.length, 1);
  assert.equal(repeats[0].length, 2);
  assert.equal(mix.filter((item) => item.hebrew === repeats[0][0].hebrew && item.pos === repeats[0][0].pos).length, 1);
  assert.equal(mix.find((item) => item.hebrew === repeats[0][0].hebrew && item.pos === repeats[0][0].pos)?.id, repeats[0][0].id);

  const byLetters = new Map();
  for (const item of VOCAB_S2) {
    const key = lettersOnly(item.hebrew);
    const list = byLetters.get(key) ?? [];
    list.push(item);
    byLetters.set(key, list);
  }
  const sharing = [...byLetters.values()].filter((list) => {
    const keys = new Set(list.map((item) => `${item.hebrew}\0${item.pos}`));
    return keys.size > 1;
  });
  assert.equal(sharing.length, 10);
  for (const group of sharing) {
    const kept = new Set(group.map((item) => `${item.hebrew}\0${item.pos}`));
    for (const key of kept) {
      assert.ok(
        mix.some((item) => `${item.hebrew}\0${item.pos}` === key),
        `consonant-sharing pair ${key} stayed in the mix`,
      );
    }
  }

  const chapter20 = itemsForTerm2Chapters([20]);
  assert.deepEqual(
    chapter20.map((item) => item.id),
    itemsForTerm2Week(101).map((item) => item.id),
  );
  assert.ok(chapter20.every((item) => VOCAB_S2.some((row) => row.id === item.id)));
  const semester1Chapter20 = itemsForChapter(20);
  assert.ok(semester1Chapter20.length > chapter20.length);
  assert.equal(chapter20.some((item) => semester1Chapter20.some((row) => row.id === item.id)), false);

  const src = readFileSync(new URL("../src/lib/vocab-s2.ts", import.meta.url).pathname, "utf8");
  const fn = src.slice(src.indexOf("export function itemsForTerm2Chapters"), src.indexOf("export const TERM2_PALA_IDS"));
  assert.equal(fn.includes("itemsForChapter"), false);
  assert.equal(fn.includes("itemsForSelection"), false);
  assert.match(fn, /VOCAB_S2/);
});

test("a 1–3 card Semester 2 retry keeps four-choice glosses on VOCAB_S2", () => {
  const mix = itemsForTerm2Chapters([20]);
  for (const size of [1, 2, 3]) {
    const tiny = mix.slice(0, size);
    const item = tiny[0];
    const choices = quizChoices(item, tiny, 4, VOCAB_S2);
    assert.equal(choices.length, 4, `pool of ${size}`);
    assert.equal(new Set(choices).size, 4);
    assert.ok(choices.includes(item.gloss));
    for (const gloss of choices) {
      assert.ok(
        VOCAB_S2.some((row) => row.gloss === gloss),
        `${gloss} is not a Semester 2 gloss`,
      );
      assert.equal(
        VOCAB.some((row) => row.gloss === gloss) && !VOCAB_S2.some((row) => row.gloss === gloss),
        false,
        `${gloss} leaked from Semester 1`,
      );
    }
  }
});

test("a miss on the later פָּלָא card still leads a 24+32 mix", () => {
  const later = VOCAB_S2.find((item) => item.id === TERM2_PALA_IDS[1]);
  const earlier = VOCAB_S2.find((item) => item.id === TERM2_PALA_IDS[0]);
  assert.ok(later && earlier);
  assert.equal(later.hebrew, earlier.hebrew);
  const mix = itemsForTerm2Chapters([24, 32]);
  assert.ok(mix.some((item) => item.id === earlier.id));
  assert.equal(mix.some((item) => item.id === later.id), false);
  let missed = newCard();
  missed = applyRating(missed, "again");
  const cards = { [later.id]: missed };
  assert.equal(vocabRank(cards, earlier.id), 0);
  assert.ok(vocabRank(cards, later.id) > 0);
  const led = leadWithWeak(
    mix,
    (item) => term2CardRank((id) => vocabRank(cards, id), item.id),
    (item) => item.id,
    (list) => list,
  );
  assert.equal(led[0].id, earlier.id);
});

test("self-quiz page resets on term switch and keeps study stamps", () => {
  const src = readFileSync(new URL("../src/routes/self-quiz.tsx", import.meta.url).pathname, "utf8");
  assert.match(src, /key=\{term\}/);
  assert.match(src, /<SelfQuizBody key=\{term\}/);
  assert.match(src, /rate\(id,/);
  assert.match(src, /onAttempt=\{noteActiveStudy\}/);
  assert.match(src, /itemsForTerm2Chapters/);
  assert.match(src, /VOCAB_S2/);
  assert.equal(src.includes("wrong"), false);
  const play = readFileSync(new URL("../src/components/self-quiz-play.tsx", import.meta.url).pathname, "utf8");
  assert.match(play, /quizChoices\(item, trapPool, 4, fallback\)/);
});

test("Practice hub lists Quiz myself after Quiz in both semesters", () => {
  const hub = readFileSync(new URL("../src/components/path-hub.tsx", import.meta.url).pathname, "utf8");
  const term2At = hub.indexOf("const TERM2");
  const term1 = hub.slice(0, term2At);
  const term2 = hub.slice(term2At);
  assert.match(term1, /title: "Quiz"[\s\S]*title: "Quiz myself"[\s\S]*Combine weeks and chapters into one quiz/);
  assert.match(term2, /title: "Quiz"[\s\S]*title: "Quiz myself"[\s\S]*Combine chapters into one quiz/);
  assert.match(hub, /card\.title === "Quiz myself"/);
  assert.equal(term2.includes('title: "Final exam vocab"'), false);
  assert.equal(term2.includes("/drill?set=final"), false);
  assert.equal(hub.includes("wrong"), false);
});
