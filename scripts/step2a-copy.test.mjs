import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const { verbLabCardLine } = await jiti.import(new URL("../src/lib/verb-lab/card-line.ts", import.meta.url).pathname);
const { hydrateVerbLab, EMPTY_VERB_LAB } = await jiti.import(new URL("../src/lib/verb-lab/progress.ts", import.meta.url).pathname);
const { squareTitle } = await jiti.import(new URL("../src/lib/verb-lab/stems.ts", import.meta.url).pathname);
const { iibsWeekCount, scriptureLearnLessonsLine } = await jiti.import(
  new URL("../src/lib/iibs-weeks.ts", import.meta.url).pathname,
);
const { vocabLessons } = await jiti.import(new URL("../src/lib/iibs-vocab.ts", import.meta.url).pathname);
const { iibsRoadList } = await jiti.import(new URL("../src/lib/iibs-road.ts", import.meta.url).pathname);

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("a fresh Verb Lab account starts at the seven stems", () => {
  assert.equal(verbLabCardLine(hydrateVerbLab(undefined), "grammar"), "Start here: the seven stems");
  assert.equal(verbLabCardLine({ ...EMPTY_VERB_LAB, boxes: {}, due: {}, cleared: [] }, "scripture"), "Start here: the seven stems");
});

test("Verb Lab names the stem when nothing is due", () => {
  const progress = hydrateVerbLab({ continueId: "strong|Piel.qatal", welcomed: true });
  assert.equal(verbLabCardLine(progress, "grammar"), "Continue: Piel");
  assert.equal(verbLabCardLine(progress, "scripture"), "Continue: Pi·el");
});

test("Verb Lab keeps the old line when the stem cannot be read", () => {
  const welcomed = hydrateVerbLab({ welcomed: true });
  assert.equal(verbLabCardLine(welcomed, "grammar"), "Next: Continue where you stopped");
  const unread = { ...EMPTY_VERB_LAB, boxes: {}, due: {}, cleared: [], continueId: "nope", welcomed: false };
  assert.equal(verbLabCardLine(unread, "grammar"), "Next: Continue where you stopped");
});

test("Verb Lab still counts forms that are due", () => {
  const progress = hydrateVerbLab({
    due: { "strong|Qal.qatal": 3 },
    continueId: "strong|Piel.qatal",
    welcomed: true,
  });
  const title = squareTitle("grammar", "Qal.qatal");
  assert.equal(verbLabCardLine(progress, "grammar"), `Next: 3 forms due · ${title}`);
});

test("the exam page links back to its own chapter", () => {
  const exam = read("src/routes/study/term2/exam/$chapter.tsx");
  assert.equal(exam.includes("StudyMenu"), false);
  assert.equal(exam.includes("Back to Chapter {chapter}"), true);
  assert.match(exam, /to="\/study\/term2\/\$chapter"/);
  assert.match(exam, /Chapter \{chapter - 1\} exam/);
});

test("the More menu drops the class inventory hint", () => {
  const shell = read("src/components/signed-in-shell.tsx");
  assert.equal(shell.includes("Class inventory"), false);
  assert.match(shell, /label: "Suggest a feature"/);
});

test("Level A labels use the vocab count and the listening count", () => {
  const lessons = vocabLessons("A");
  const words = lessons.reduce((sum, row) => sum + row.length, 0);
  assert.equal(words, 481);
  assert.equal(iibsRoadList("A").length, 480);
  const road = read("src/routes/iibs/road.tsx");
  assert.equal(road.includes("453"), false);
  assert.equal(road.includes("480"), false);
  assert.equal(road.includes("481"), false);
  assert.match(road, /listening words/);
  assert.equal(road.includes("repeats removed"), false);
  assert.match(road, /current\.items\.length/);
  assert.equal(road.includes("vocabLessons"), false);
  assert.match(road, /Listen on the road · Level \$\{room\.level\}/);
  assert.match(road, /The list loops until you stop\. Only \$\{current\.title\} words play\./);
  assert.equal(road.includes("This level repeats"), false);
  assert.equal(road.includes("This level"), false);
  assert.equal(road.includes("<Link"), false);
  assert.match(road, /block text-base text-ink/);
  assert.doesNotMatch(road, /listening words\.`\}\s*<br \/>/);
  assert.doesNotMatch(road, /<br \/>/);
  assert.match(road, /setLabelAsText/);
  assert.equal(/<Panel[^>]*>\s*<Link to="\/iibs"/.test(road), false);
  const deck = read("src/components/road-deck.tsx");
  assert.match(deck, /setLabelAsText \? null/);
  assert.match(deck, /border-ink bg-parchment text-ink dark-seg-off/);
  assert.match(deck, /dark-seg-on/);
  const css = read("src/styles.css");
  const shared = css.slice(css.indexOf(".seg-tab-on"));
  assert.match(shared, /html\[data-lamp="dark"\] \.dark-seg-on/);
  assert.match(shared, /html\[data-lamp="dark"\] \.dark-seg-off/);
  assert.match(shared, /#f6f1e8/);
  assert.match(shared, /#2f4a42/);
  assert.match(shared, /#c9a45c/);
  assert.equal(shared.includes("var(--color-parchment)"), false);
  assert.equal(shared.includes("text-parchment"), false);
  assert.match(read("src/components/iibs-door.tsx"), /seg-tab-on/);
  assert.match(read("src/components/signed-in-shell.tsx"), /dark-seg-off/);
  assert.match(read("src/components/wlc-player.tsx"), /dark-seg-off/);
  assert.match(read("src/components/reading-loop-bar.tsx"), /dark-seg-off/);
});

test("the Scripture Learn line comes from the week count and the open level", () => {
  assert.equal(scriptureLearnLessonsLine(null), "Thirty lessons in the level you are in.");
  assert.equal(scriptureLearnLessonsLine("A"), `${iibsWeekCount("A")} lessons in Level A`);
  assert.equal(scriptureLearnLessonsLine("B"), `${iibsWeekCount("B")} lessons in Level B`);
  const src = read("src/lib/iibs-weeks.ts");
  const fn = src.slice(src.indexOf("function scriptureLearnLessonsLine"));
  assert.equal(fn.includes("Level A"), false);
  assert.equal(fn.includes('"Thirty"'), false);
  const page = read("src/routes/iibs/learn.tsx");
  assert.match(page, /scriptureLearnLessonsLine\(room\.level\)/);
  assert.equal(page.includes("Thirty"), false);
});

test("parse mode buttons mark the selected mode", () => {
  const src = read("src/components/parse-lab-session.tsx");
  const mode = src.slice(src.indexOf(">Mode<"), src.indexOf("Counting nouns and verbs"));
  assert.match(mode, /aria-pressed=\{mode === "guided"\}/);
  assert.match(mode, /aria-pressed=\{mode === "independent"\}/);
  assert.match(mode, /bg-primary text-primary-foreground/);
  assert.match(mode, /border border-ink\/40/);
  assert.match(mode, /✓/);
});

test("hub and home copy matches the quick-win batch", () => {
  const hub = read("src/components/path-hub.tsx");
  assert.match(hub, /Semester 2: derived stems\. Start with the next chapter\./);
  assert.match(hub, /title: "Daily keep \(Zakhor\)"/);
  const home = read("src/routes/bbh.tsx");
  assert.match(home, /Your next step is below\./);
  assert.equal(home.includes("Learn the words that open the text. Your next step is below."), false);
  assert.match(home, /How to use HaDay/);
  assert.equal(home.includes("Zakhor · Daily keep"), false);
  assert.match(home, /Daily keep \(Zakhor\)/);
  const guide = read("src/routes/guide.tsx");
  assert.match(guide, /Daily keep \(Zakhor\)/);
  assert.match(guide, /<Tool name="Lexicon"/);
  assert.equal(guide.includes('name="Lex"'), false);
});
