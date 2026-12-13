import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { alias: { "@": join(root, "src") } });
const { translationLabFlagOn } = await jiti.import(join(root, "src/lib/translation-lab/flag.ts"));
const { showTranslationLabListenCard } = await jiti.import(join(root, "src/lib/translation-lab/listen-card.ts"));
const { LAB_CREDITS, ADONAI_NOTE } = await jiti.import(join(root, "src/lib/translation-lab/credits.ts"));
const { GEN_1_3, LAB_VERSES, LAB_PARTICLES, chunkHebrew, verseHebrew, maqafGroups, hasDivineName, shownWord, lookOrderLines, labChapterGroups } =
  await jiti.import(join(root, "src/lib/translation-lab/verse.ts"));
const { secondTermBlock } = await jiti.import(join(root, "src/lib/path.ts"));
const {
  gradeChunks,
  gradeSay,
  gradeAssemble,
  gradeSmooth,
  gradeFlowingSentence,
  flowingSentences,
  sayChoices,
  lookReadings,
  publishedEnglishVisible,
  glossVisible,
  sayChoicesVisible,
  lookEnglishVisible,
  assembleEnglishVisible,
  noteCarriesEnglishGloss,
  readNoteVisible,
  smoothEnglishVisible,
  isPublishedReading,
  chunksFollowMaqaf,
  assembleTiles,
  roleFitsMorph,
} = await jiti.import(join(root, "src/lib/translation-lab/grade.ts"));

const labDir = join(root, "src/lib/translation-lab");
const labFiles = ["flag.ts", "credits.ts", "verse.ts", "grade.ts"].map((name) => readFileSync(join(labDir, name), "utf8"));
labFiles.push(readFileSync(join(root, "src/components/translation-lab.tsx"), "utf8"));
labFiles.push(readFileSync(join(root, "src/components/translation-lab-open.tsx"), "utf8"));
labFiles.push(readFileSync(join(root, "src/routes/listen/lab.tsx"), "utf8"));
labFiles.push(readFileSync(join(root, "src/routes/iibs/lab.tsx"), "utf8"));

test("the lab flag is off unless the build turns it on", () => {
  assert.equal(translationLabFlagOn(undefined), false);
  assert.equal(translationLabFlagOn(""), false);
  assert.equal(translationLabFlagOn("false"), false);
  assert.equal(translationLabFlagOn("true"), true);
  const flag = readFileSync(join(labDir, "flag.ts"), "utf8");
  assert.match(flag, /VITE_TRANSLATION_LAB === "true"/);
  const workflow = readFileSync(join(root, ".github/workflows/main_haday.yml"), "utf8");
  assert.match(workflow, /VITE_TRANSLATION_LAB=true/);
  assert.doesNotMatch(workflow, /VITE_TRANSLATION_LAB=false/);
  const page = readFileSync(join(root, "src/components/translation-lab.tsx"), "utf8");
  assert.match(page, /translationLabEnabled\(\)/);
  assert.match(page, /import\.meta\.env\.VITE_TRANSLATION_LAB !== "true"/);
  assert.match(page, /This lab is closed/);
  assert.doesNotMatch(page, /from "@\/lib\/translation-lab\/verse"/);
  assert.doesNotMatch(page, /from "@\/lib\/translation-lab\/grade"/);
  assert.doesNotMatch(page, /gen-1-3/);
  assert.doesNotMatch(readFileSync(join(root, "src/components/listen-menu.tsx"), "utf8"), /\/listen\/lab/);
  assert.doesNotMatch(readFileSync(join(root, "src/routes/iibs/index.tsx"), "utf8"), /\/iibs\/lab/);
});

test("the listen menu shows the lab card only while the flag is on", () => {
  assert.equal(showTranslationLabListenCard(1, true), true);
  assert.equal(showTranslationLabListenCard(1, false), false);
  assert.equal(showTranslationLabListenCard(2, true), true);
  assert.equal(showTranslationLabListenCard(2, false), false);
  const hub = readFileSync(join(root, "src/components/path-hub.tsx"), "utf8");
  assert.match(hub, /title: "Translation Lab"/);
  assert.match(hub, /to: "\/listen\/lab"/);
  assert.match(hub, /line: "Translate Genesis verse by verse\."/);
  assert.match(hub, /showTranslationLabListenCard\(term, translationLabEnabled\(\)\)/);
});

test("Semester 2 may open the lab page and not the reader", () => {
  assert.equal(secondTermBlock("/listen/lab", 2), null);
  assert.equal(secondTermBlock("/listen/lab", 2, true), "/bbh");
  assert.equal(secondTermBlock("/listen/read/Gen/1", 2), "/bbh");
  assert.equal(secondTermBlock("/listen/read", 2), "/bbh");
  assert.equal(secondTermBlock("/listen", 2), "/bbh");
  assert.equal(secondTermBlock("/hub/listen", 2), null);
});

test("the lab groups 194 verses into 29 chapters and has no continue button", () => {
  const groups = labChapterGroups(LAB_VERSES);
  assert.equal(groups.length, 29);
  assert.equal(groups.reduce((sum, group) => sum + group.verses.length, 0), 194);
  assert.equal(groups[0].chapter, 1);
  assert.equal(groups[28].chapter, 29);
  const open = readFileSync(join(root, "src/components/translation-lab-open.tsx"), "utf8");
  assert.match(open, /labChapterGroups/);
  assert.match(open, /Genesis \$\{group\.chapter\}/);
  assert.match(open, /aria-expanded=\{expanded\}/);
  assert.match(open, /aria-controls=\{listId\}/);
  assert.match(open, /expanded \? "▾" : "▸"/);
  assert.match(open, /hover:bg-\[#f6f1e8\]/);
  assert.match(open, /focus-visible:outline-\[#2f4a42\]/);
  assert.match(open, /lab-chapter-row/);
  const css = readFileSync(join(root, "src/styles.css"), "utf8");
  assert.match(css, /html\[data-lamp="dark"\] \.lab-chapter-row:hover \{[^}]*background: transparent;[^}]*text-decoration: underline;/);
  assert.match(css, /html\[data-lamp="dark"\] \.lab-chapter-row:focus-visible \{[^}]*outline-color: #c9a45c;/);
  assert.match(open, /dark-seg-on/);
  assert.match(open, /setExtraOpen/);
  assert.match(open, /‹ Back/);
  assert.match(open, /to="\/hub\/listen"/);
  assert.match(open, /bg-\[#2f4a42\] px-2 py-1 text-\[#f6f1e8\]/);
  assert.match(open, /aria-current=\{current \? "step" : undefined\}/);
  assert.equal(open.includes("Continue: Genesis"), false);
  assert.equal(open.includes('to="/listen"'), false);
  assert.equal(open.includes("<main"), false);
  const page = readFileSync(join(root, "src/components/translation-lab.tsx"), "utf8");
  assert.equal(page.includes("<main"), false);
  assert.match(page, /data-lab-open/);
});

test("the manuscript desk and the Scripture reader are untouched", () => {
  const desk = readFileSync(join(root, "src/components/wlc-desk.tsx"), "utf8");
  const reader = readFileSync(join(root, "src/routes/iibs/wlc/$book/$ch.tsx"), "utf8");
  assert.doesNotMatch(desk, /translation-lab/);
  assert.doesNotMatch(reader, /translation-lab/);
});

test("the lab pins its snapshot and does not call Sefaria", () => {
  const sums = readFileSync(join(root, "data/translation-lab/SHA256SUMS"), "utf8")
    .trim()
    .split("\n");
  const names = [];
  for (const line of sums) {
    const [hex, name] = line.trim().split(/\s+/);
    names.push(name);
    const file = readFileSync(join(root, "data/translation-lab", name));
    assert.equal(createHash("sha256").update(file).digest("hex"), hex, name);
  }
  const pins = [
    "gen-1-3.json",
    "gen-4-6.json",
    "gen-7-9.json",
    "gen-10-13.json",
    "gen-14-17.json",
    "gen-18-21.json",
    "gen-22-25.json",
    "gen-26-29.json",
    ...LAB_VERSES.map((verse) => `jps1917/GEN.${verse.chapter}.${verse.verse}.txt`),
  ];
  assert.deepEqual(names, pins);
  assert.equal(GEN_1_3.oshb, "3d15126fb1ef74867fc1434be1942e837932691f");
  assert.equal(GEN_1_3.dataset, "1.2.0");
  const joined = labFiles.join("\n");
  assert.doesNotMatch(joined, /sefaria\.org/);
  assert.doesNotMatch(joined, /askHaday/);
  assert.doesNotMatch(joined, /<textarea/);
  assert.doesNotMatch(joined, /fetch\(/);
});

test("Genesis 1:3 is the pinned OSHB verse, in NFC, and the maqqef stays one chunk", () => {
  const chapter = JSON.parse(gunzipSync(readFileSync(join(root, "data/wlc/Gen/1.json.gz"))).toString("utf8"));
  const verse = chapter.verses.find((item) => item.ref === "Gen.1.3");
  assert.equal(GEN_1_3.words.length, verse.words.length);
  GEN_1_3.words.forEach((word, index) => {
    const source = verse.words[index];
    assert.equal(word.id, source.id);
    assert.equal(word.surface, source.surface);
    assert.equal(word.trailer, source.trailer);
    assert.equal(word.lemma, source.lemma);
    assert.equal(word.morph, source.morph);
    assert.equal(word.surface, source.surface);
  });
  assert.equal(GEN_1_3.text, verse.text);
  assert.equal(verseHebrew(), verse.text.normalize("NFC"));
  assert.equal(chunksFollowMaqaf(), true);
  assert.deepEqual(
    maqafGroups().map((group) => group.map((word) => word.n)),
    [[1], [2], [3], [4], [5, 6]],
  );
  assert.ok(chunkHebrew(GEN_1_3.chunks[4]).includes("־"));
  const reader = JSON.parse(readFileSync(join(root, "src/lib/genesis-1-5.json"), "utf8"));
  const dropped = reader.chapters["1"].find((item) => item.v === 3).words;
  assert.equal(dropped.some((word) => word.includes("־")), false);
  assert.equal(GEN_1_3.readings.web, reader.chapters["1"].find((item) => item.v === 3).en);
});

test("say, assemble, and look follow the lab rules for Genesis 1:3", () => {
  assert.equal(GEN_1_3.chunks.length, 5);
  assert.equal(GEN_1_3.chunks.reduce((n, chunk) => n + chunk.wrong.length, 0), 10);
  assert.deepEqual(GEN_1_3.chunks[3].roles, ["subject"]);
  assert.deepEqual(GEN_1_3.chunks[4].roles, ["verb", "subject"]);
  assert.equal(roleFitsMorph("verb", GEN_1_3.words[3].morph), false);
  assert.equal(roleFitsMorph("subject", GEN_1_3.words[3].morph), true);
  assert.equal(roleFitsMorph("subject", GEN_1_3.words[0].morph), false);
  assert.equal(roleFitsMorph("verb", GEN_1_3.words[0].morph), true);
  const literalSlots = [];
  for (const chunk of GEN_1_3.chunks) {
    assert.equal(chunk.roles.length, chunk.words.length);
    assert.equal(gradeSay(chunk.id, chunk.literal), true);
    for (const extra of chunk.also) assert.equal(gradeSay(chunk.id, extra), true, extra);
    if (chunk.smooth !== chunk.literal && !chunk.also.includes(chunk.smooth)) {
      assert.equal(gradeSay(chunk.id, chunk.smooth), false);
    }
    if (chunk.also.includes(chunk.smooth)) assert.equal(gradeSay(chunk.id, chunk.smooth), true);
    assert.equal(gradeSay(chunk.id, chunk.wrong[0]), false);
    assert.equal(gradeSay(chunk.id, chunk.wrong[1]), false);
    const choices = sayChoices(chunk);
    assert.equal(choices.length, 3);
    assert.deepEqual(sayChoices(chunk), choices);
    assert.ok(choices.includes(chunk.literal));
    literalSlots.push(choices.indexOf(chunk.literal));
    assert.equal(isPublishedReading(chunk.wrong[0]), false);
    assert.equal(isPublishedReading(chunk.wrong[1]), false);
    assert.notEqual(chunk.wrong[0], GEN_1_3.readings.ylt);
    assert.notEqual(chunk.wrong[1], GEN_1_3.readings.web);
    assert.equal(chunk.wrongSource[0].length > 0, true);
    assert.equal(chunk.wrongSource[1].length > 0, true);
    const words = chunk.words.map((n) => GEN_1_3.words.find((word) => word.n === n));
    if (words.some((word) => word.consonants === "אלהים")) {
      assert.deepEqual(new Set(chunk.wrong), new Set(["Adonai", "gods"]));
    }
    const tags = new Set(words.map((word) => word.morph));
    for (const source of chunk.wrongSource) {
      if (!source.startsWith("misparse")) continue;
      const codes = source.match(/[HA][A-Z][A-Za-z0-9]*(?:\/[A-Za-z0-9]+)*/g) ?? [];
      assert.ok(codes.some((code) => tags.has(code)), source);
      const misread = source.match(/read as (\S+)/)?.[1];
      assert.equal(typeof misread, "string", source);
      assert.ok(codes.includes(misread), source);
      assert.equal(tags.has(misread), false, source);
    }
  }
  const c3 = GEN_1_3.chunks.find((chunk) => chunk.id === "c3");
  assert.equal(c3.wrongSource[0], "misparse: HVqj3ms read as HC/Vqw3ms (word 5)");
  assert.equal(c3.wrongSource[0].match(/read as (\S+)/)[1], "HC/Vqw3ms");
  for (const chunk of GEN_1_3.chunks) {
    const accepted = new Set([chunk.literal, ...chunk.also]);
    for (const tile of chunk.wrong) assert.equal(accepted.has(tile), false, tile);
  }
  assert.equal(gradeSay("c1", "and said"), true);
  assert.equal(gradeSay("c3", "let be"), true);
  assert.equal(gradeSay("c3", "let it be"), true);
  assert.ok(GEN_1_3.chunks.find((chunk) => chunk.id === "c3").also.includes("let it be"));
  assert.equal(gradeSay("c5", "and light was"), true);
  assert.equal(new Set(literalSlots).size > 1, true);
  assert.equal(literalSlots.every((slot) => slot === 1), false);
  assert.equal(isPublishedReading(GEN_1_3.readings.ylt), true);
  assert.equal(isPublishedReading(GEN_1_3.readings.web), true);
  assert.equal(isPublishedReading(GEN_1_3.readings.jps), true);
  const literal = GEN_1_3.chunks.map((chunk) => chunk.literal);
  const smooth = GEN_1_3.chunks.map((chunk) => chunk.smooth);
  assert.equal(gradeAssemble(literal), true);
  assert.equal(gradeAssemble(smooth), false);
  assert.equal(gradeSmooth(smooth), true);
  assert.equal(gradeSmooth(literal), false);
  assert.equal(gradeAssemble(assembleTiles().map((tile) => tile.label)), false);
  const marks = GEN_1_3.chunks.map((chunk) => ({ id: chunk.id, roles: chunk.roles, particles: chunk.particles }));
  assert.equal(gradeChunks(marks).ok, true);
  marks[0] = { ...marks[0], roles: ["object"] };
  assert.deepEqual(gradeChunks(marks).missed, ["c1"]);
  const badVerse = {
    ...GEN_1_3,
    chunks: GEN_1_3.chunks.map((chunk) => (chunk.id === "c4" ? { ...chunk, roles: ["verb"] } : chunk)),
  };
  const badMarks = badVerse.chunks.map((chunk) => ({ id: chunk.id, roles: chunk.roles, particles: chunk.particles }));
  assert.deepEqual(gradeChunks(badMarks, badVerse).missed, ["c4"]);
  const look = lookReadings();
  assert.equal(look.ylt, GEN_1_3.readings.ylt);
  assert.equal(look.web, GEN_1_3.readings.web);
  assert.equal(look.jps, GEN_1_3.readings.jps);
  assert.equal(look.note, null);
  assert.equal(lookReadings({ ...GEN_1_3, text: "בְּיוֹם עֲשׂוֹת יְהוָה" }).note, ADONAI_NOTE);
  assert.equal(hasDivineName(GEN_1_3.text), false);
  assert.equal(publishedEnglishVisible("read"), false);
  assert.equal(publishedEnglishVisible("chunk"), false);
  assert.equal(publishedEnglishVisible("say"), false);
  assert.equal(publishedEnglishVisible("assemble"), false);
  assert.equal(publishedEnglishVisible("smooth"), false);
  assert.equal(publishedEnglishVisible("look"), true);
  assert.equal(smoothEnglishVisible("bbh", false), true);
  assert.equal(smoothEnglishVisible("iibs", false), false);
  assert.equal(smoothEnglishVisible("iibs", true), true);
  assert.equal(glossVisible("bbh", false), false);
  assert.equal(glossVisible("bbh", true), true);
  assert.equal(glossVisible("iibs", false), false);
  assert.equal(glossVisible("iibs", true), true);
  assert.equal(sayChoicesVisible("bbh", false), true);
  assert.equal(sayChoicesVisible("iibs", false), false);
  assert.equal(sayChoicesVisible("iibs", true), true);
  assert.equal(lookEnglishVisible("bbh", "look", false), true);
  assert.equal(lookEnglishVisible("iibs", "look", false), false);
  assert.equal(lookEnglishVisible("iibs", "look", true), true);
  assert.equal(lookEnglishVisible("iibs", "say", true), false);
  assert.equal(assembleEnglishVisible("bbh", false), true);
  assert.equal(assembleEnglishVisible("iibs", false), false);
  assert.equal(assembleEnglishVisible("iibs", true), true);
  assert.equal(LAB_CREDITS, "Morphology: STEP Bible, www.STEPBible.org (CC BY 4.0). Lexicon: Brown-Driver-Briggs (1906). English: YLT, WEB, JPS 1917 (public domain).");
  const page = readFileSync(join(root, "src/components/translation-lab-open.tsx"), "utf8");
  assert.match(page, /LAB_CREDITS/);
  assert.match(page, /Young's Literal Translation/);
  assert.match(page, /World English Bible/);
  assert.match(page, /JPS 1917/);
  assert.match(page, /<bdi lang="he" dir="rtl">/);
  assert.match(page, /aria-pressed/);
  assert.match(page, /aria-expanded/);
  assert.match(page, /aria-controls/);
  assert.match(page, /aria-controls="lab-assemble"/);
  assert.match(page, /look\.jps/);
  assert.doesNotMatch(page, /jps1917\/GEN\.1\.3\.txt/);
  assert.match(page, /LAB_VERSES/);
  assert.doesNotMatch(page, /GEN_1_3/);
  const ylt = JSON.parse(readFileSync(join(root, "data/paradigms/ylt.json"), "utf8"));
  const book = JSON.parse(readFileSync(join(root, "public/tanakh/books/Gen.json"), "utf8"));
  const row = book.chapters["1"].find((item) => item.v === 3);
  assert.equal(GEN_1_3.readings.ylt, ylt.verses["Gen.1.3"]);
  assert.equal(GEN_1_3.readings.ylt, row.ylt.lines[0].text);
  assert.equal(GEN_1_3.readings.web, row.en.lines[0].text);
  const jpsVerse = readFileSync(join(root, "data/translation-lab/jps1917/GEN.1.3.txt"), "utf8").replace(/\n$/, "");
  assert.equal(GEN_1_3.readings.jps, jpsVerse);
  const sources = readFileSync(join(root, "data/translation-lab/SOURCES.md"), "utf8");
  assert.match(sources, /7c76696c0ab2a5b69258342522fdb2c5db055200/);
  assert.match(sources, /jps1917\/GEN\.1\.3\.txt/);
  assert.match(sources, /Public Domain/);
  assert.doesNotMatch(sources, /sefaria/i);
  assert.doesNotMatch(sources, /Genesis 1:3 only/);
});

const ACCEPT_BOTH = [
  ["Gen.1.5", "c10", "the first day"],
  ["Gen.1.4", "c5", "and separated"],
  ["Gen.3.10", "c2", "your voice"],
  ["Gen.3.10", "c6", "because naked"],
  ["Gen.3.20", "c5", "because"],
  ["Gen.2.18", "c9", "suitable for him"],
  ["Gen.1.27", "c3", "mankind"],
  ["Gen.2.7", "c11", "a living being"],
  ["Gen.2.17", "c8", "when you eat"],
  ["Gen.2.17", "c10", "you will surely die"],
  ["Gen.3.19", "c2", "your face"],
];

test("the one hundred ninety-four Genesis 1–29 items match OSHB and grade under the lab rules", () => {
  const gen13 = ["1:1", "1:3", "1:4", "1:5", "1:8", "1:10", "1:27", "1:31", "2:7", "2:15", "2:17", "2:18", "2:25", "3:1", "3:9", "3:10", "3:13", "3:19", "3:20", "3:23"];
  const gen46 = ["4:1", "4:2", "4:6", "4:8", "4:9", "4:10", "4:16", "5:1", "5:2", "5:5", "5:24", "5:29", "6:5", "6:6", "6:8", "6:9", "6:11", "6:22"];
  const gen79 = ["7:1", "7:4", "7:11", "7:16", "7:21", "7:24", "8:1", "8:4", "8:7", "8:11", "8:20", "8:22", "9:1", "9:6", "9:9", "9:11", "9:13", "9:20", "9:26"];
  const gen1013 = ["10:1", "10:8", "10:9", "10:25", "11:1", "11:4", "11:5", "11:8", "11:9", "12:1", "12:2", "12:3", "12:4", "12:7", "12:13", "13:2", "13:8", "13:12", "13:16", "13:17"];
  const gen1417 = ["14:12", "14:13", "14:18", "14:19", "14:20", "15:1", "15:5", "15:6", "15:7", "15:13", "15:18", "16:1", "16:2", "16:4", "16:7", "16:11", "17:1", "17:3", "17:5", "17:10", "17:15", "17:19", "17:22"];
  const gen1821 = ["18:1", "18:2", "18:6", "18:17", "18:18", "18:20", "18:23", "18:33", "19:1", "19:7", "19:13", "19:16", "19:24", "19:26", "19:27", "19:29", "20:2", "20:3", "20:11", "20:17", "20:18", "21:1", "21:2", "21:5", "21:6", "21:8", "21:10", "21:19", "21:33"];
  const gen2225 = ["22:1", "22:6", "22:8", "22:11", "22:14", "22:18", "23:1", "23:2", "23:4", "23:16", "23:20", "24:1", "24:12", "24:16", "24:19", "24:27", "24:58", "24:63", "24:67", "25:8", "25:11", "25:21", "25:27", "25:28", "25:30", "25:34"];
  const gen2629 = ["26:2", "26:4", "26:5", "26:8", "26:10", "26:12", "26:19", "26:22", "26:25", "26:31", "27:1", "27:11", "27:22", "27:28", "27:34", "27:36", "27:41", "27:43", "28:3", "28:10", "28:12", "28:16", "28:17", "28:22", "29:1", "29:4", "29:14", "29:17", "29:20", "29:23", "29:24", "29:25", "29:26", "29:27", "29:28", "29:29", "29:30", "29:31", "29:32"];
  assert.equal(LAB_VERSES.length, 194);
  assert.equal(gen1417.includes("14:22"), false);
  assert.equal(gen1821.includes("18:25"), false);
  assert.equal(gen1821.includes("21:4"), false);
  assert.equal(gen1821.includes("21:14"), false);
  assert.equal(gen2225.includes("22:10"), false);
  assert.equal(gen2225.includes("25:22"), false);
  assert.equal(gen2225.includes("25:23"), false);
  assert.equal(gen2225.includes("25:31"), false);
  assert.equal(gen2225.includes("25:33"), false);
  assert.equal(gen2629.includes("26:18"), false);
  assert.equal(gen2629.includes("28:6"), false);
  assert.equal(gen2629.includes("29:10"), false);
  assert.equal(gen2629.includes("29:13"), false);
  assert.equal(gen2629.includes("29:21"), false);
  assert.deepEqual(
    LAB_VERSES.map((verse) => `${verse.chapter}:${verse.verse}`),
    [...gen13, ...gen46, ...gen79, ...gen1013, ...gen1417, ...gen1821, ...gen2225, ...gen2629],
  );
  for (const name of ["gen-1-3.json", "gen-4-6.json", "gen-7-9.json", "gen-10-13.json", "gen-14-17.json", "gen-18-21.json", "gen-22-25.json", "gen-26-29.json"]) {
    const catalog = readFileSync(join(root, "data/translation-lab", name), "utf8");
    assert.equal(catalog.includes('"draft"'), false, name);
    assert.equal(catalog.includes("tutorVerdict"), false, name);
    assert.equal(catalog.includes("roleLabel"), false, name);
    assert.equal(catalog.includes("_readme"), false, name);
  }
  const ylt = JSON.parse(readFileSync(join(root, "data/paradigms/ylt.json"), "utf8"));
  const book = JSON.parse(readFileSync(join(root, "public/tanakh/books/Gen.json"), "utf8"));
  const chapters = new Map();
  const roles = new Set(["subject", "verb", "object", "particle", "other"]);
  const particles = new Set(LAB_PARTICLES);
  for (const verse of LAB_VERSES) {
    if (!chapters.has(verse.chapter)) {
      const chapter = JSON.parse(gunzipSync(readFileSync(join(root, `data/wlc/Gen/${verse.chapter}.json.gz`))).toString("utf8"));
      chapters.set(verse.chapter, chapter);
    }
    const source = chapters.get(verse.chapter).verses.find((item) => item.ref === verse.ref);
    assert.equal(verse.oshb, "3d15126fb1ef74867fc1434be1942e837932691f");
    assert.equal(verse.dataset, "1.2.0");
    assert.equal(verse.text, source.text);
    assert.equal(verse.words.length, source.words.length);
    verse.words.forEach((word, index) => {
      const oshb = source.words[index];
      assert.equal(word.n, oshb.pos);
      assert.equal(word.id, oshb.id);
      assert.equal(word.surface, oshb.surface);
      assert.equal(word.trailer, oshb.trailer);
      assert.equal(word.lemma, oshb.lemma);
      assert.equal(word.morph, oshb.morph);
      assert.equal(word.consonants, oshb.consonants);
    });
    const seen = new Map();
    for (const chunk of verse.chunks) {
      for (const n of chunk.words) seen.set(n, (seen.get(n) ?? 0) + 1);
    }
    for (let n = 1; n <= verse.words.length; n += 1) assert.equal(seen.get(n), 1, `${verse.ref}#${n}`);
    assert.equal(verse.readings.ylt.length > 0, true);
    assert.equal(verse.readings.web.length > 0, true);
    assert.equal(verse.readings.jps.length > 0, true);
    assert.equal(verse.readings.ylt, ylt.verses[verse.ref]);
    const row = book.chapters[String(verse.chapter)].find((item) => item.v === verse.verse);
    assert.equal(verse.readings.web, row.en.lines[0].text);
    const jpsPath = join(root, `data/translation-lab/jps1917/GEN.${verse.chapter}.${verse.verse}.txt`);
    assert.equal(verse.readings.jps, readFileSync(jpsPath, "utf8").replace(/\n$/, ""));
    assert.equal(chunksFollowMaqaf(verse), true, verse.ref);
    const literals = verse.chunks.map((chunk) => chunk.literal);
    const smooths = verse.chunks.map((chunk) => chunk.smooth);
    const smoothsMatchLiterals = verse.chunks.every((chunk) => chunk.smooth === chunk.literal);
    assert.equal(gradeAssemble(literals, verse), true);
    assert.equal(gradeAssemble(smooths, verse), false);
    assert.equal(gradeSmooth(smooths, verse), true);
    assert.equal(gradeSmooth(literals, verse), smoothsMatchLiterals);
    const marks = verse.chunks.map((chunk) => ({ id: chunk.id, roles: chunk.roles, particles: chunk.particles }));
    assert.equal(gradeChunks(marks, verse).ok, true, verse.ref);
    for (const chunk of verse.chunks) {
      assert.equal(chunk.roles.length, chunk.words.length);
      assert.equal(chunk.wrong.length, 2);
      assert.equal(chunk.wrongSource.length, 2);
      for (const role of chunk.roles) assert.equal(roles.has(role), true, role);
      for (const particle of chunk.particles) assert.equal(particles.has(particle), true, particle);
      assert.equal(gradeSay(chunk.id, chunk.literal, verse), true);
      for (const extra of chunk.also) assert.equal(gradeSay(chunk.id, extra, verse), true, `${verse.ref} ${chunk.id} ${extra}`);
      assert.equal(gradeSay(chunk.id, chunk.wrong[0], verse), false);
      assert.equal(gradeSay(chunk.id, chunk.wrong[1], verse), false);
      if (chunk.smooth !== chunk.literal && !chunk.also.includes(chunk.smooth)) {
        assert.equal(gradeSay(chunk.id, chunk.smooth, verse), false, `${verse.ref} ${chunk.id}`);
      }
      for (const alt of chunk.smoothAlso ?? []) {
        const order = verse.chunks.map((item) => (item.id === chunk.id ? alt : item.smooth));
        assert.equal(gradeSmooth(order, verse), true, `${verse.ref} ${chunk.id}`);
      }
      const choices = sayChoices(chunk);
      assert.equal(choices.length, 3);
      assert.ok(choices.includes(chunk.literal));
      assert.equal(isPublishedReading(chunk.wrong[0], verse), false);
      assert.equal(isPublishedReading(chunk.wrong[1], verse), false);
      const accepted = new Set([chunk.literal, ...chunk.also]);
      for (const tile of chunk.wrong) {
        assert.equal(accepted.has(tile), false, `${verse.ref} ${chunk.id} ${tile}`);
        assert.notEqual(tile, verse.readings.ylt);
        assert.notEqual(tile, verse.readings.web);
        assert.notEqual(tile, verse.readings.jps);
      }
      const words = chunk.words.map((n) => verse.words.find((word) => word.n === n));
      const tags = new Set(words.map((word) => word.morph));
      for (const sourceLine of chunk.wrongSource) {
        if (!sourceLine.startsWith("misparse")) continue;
        assert.match(sourceLine, /^misparse: \S+ read as \S+/);
        const codes = sourceLine.match(/[HA][A-Z][A-Za-z0-9]*(?:\/[A-Za-z0-9]+)*/g) ?? [];
        assert.ok(codes.some((code) => tags.has(code)), sourceLine);
        const misread = sourceLine.match(/read as (\S+)/)?.[1];
        assert.equal(typeof misread, "string", sourceLine);
        assert.ok(codes.includes(misread), sourceLine);
        assert.equal(tags.has(misread), false, sourceLine);
      }
    }
    if (verse.sentenceLiteral) assert.equal(gradeFlowingSentence(verse.sentenceLiteral, verse, "literal"), true, verse.ref);
    if (verse.sentenceSmooth) assert.equal(gradeFlowingSentence(verse.sentenceSmooth, verse, "smooth"), true, verse.ref);
    if (verse.sentenceAlsoDivineName) {
      assert.equal(gradeFlowingSentence(verse.sentenceSmooth.replaceAll("Adonai", "the LORD"), verse, "smooth"), true, verse.ref);
      assert.equal(gradeFlowingSentence(verse.sentenceLiteral.replaceAll("Adonai", "the LORD"), verse, "literal"), true, verse.ref);
      // Some approved smooth lines already say "the LORD". Replacing "Adonai" there changes nothing.
      if (verse.sentenceSmooth.includes("Adonai")) {
        assert.equal(gradeFlowingSentence(verse.sentenceSmooth.replaceAll("Adonai", "God"), verse, "smooth"), false, verse.ref);
      }
    } else if (verse.sentenceSmooth?.includes("Adonai")) {
      assert.equal(gradeFlowingSentence(verse.sentenceSmooth.replaceAll("Adonai", "the LORD"), verse, "smooth"), false, verse.ref);
    }
    if (verse.chapter <= 3) {
      for (const which of ["literal", "smooth"]) {
        const model = which === "literal" ? verse.sentenceLiteral : verse.sentenceSmooth;
        const expected = model && verse.sentenceAlsoDivineName && model.includes("Adonai God")
          ? [model, model.replaceAll("Adonai God", "the LORD God")]
          : model
            ? [model]
            : [];
        assert.deepEqual(flowingSentences(verse, which), expected, `${verse.ref} ${which}`);
      }
    }
  }

  const begin = LAB_VERSES.find((verse) => verse.ref === "Gen.1.1");
  const beginChunk = begin.chunks.find((chunk) => chunk.id === "c1");
  assert.equal(gradeSay("c1", "in beginning", begin), true);
  assert.equal(gradeSay("c1", "In the beginning", begin), false);
  assert.equal(begin.chunks.map((chunk) => chunk.smooth)[0], "In the beginning");
  assert.equal(gradeSmooth(begin.chunks.map((chunk) => chunk.smooth), begin), true);
  assert.equal(beginChunk.learnerNote?.includes("no “the”"), true);
  assert.equal(beginChunk.also.includes("In the beginning"), false);

  const earth = LAB_VERSES.find((verse) => verse.ref === "Gen.1.10").chunks.find((chunk) => chunk.id === "c4");
  const earthVerse = LAB_VERSES.find((verse) => verse.ref === "Gen.1.10");
  assert.equal(gradeSay("c4", "Land", earthVerse), false);
  assert.equal(gradeSay("c4", "Earth", earthVerse), true);
  const earthSmooth = earthVerse.chunks.map((chunk) => (chunk.id === "c4" ? "Land" : chunk.smooth));
  assert.equal(gradeSmooth(earthSmooth, earthVerse), true);
  assert.deepEqual(earth.smoothAlso, ["Land"]);
  assert.equal(earth.literal, "Earth");
  assert.equal(earth.smooth, "Earth");

  const made = LAB_VERSES.find((verse) => verse.ref === "Gen.1.27");
  for (const id of ["c7", "c11"]) {
    const chunk = made.chunks.find((item) => item.id === id);
    assert.deepEqual(chunk.roles, ["object"]);
    const morph = made.words.find((word) => word.n === chunk.words[0]).morph;
    assert.equal(roleFitsMorph("object", morph), true);
  }

  for (const [ref, id] of [
    ["Gen.3.10", "c7"],
    ["Gen.3.19", "c12"],
    ["Gen.3.20", "c6"],
    ["Gen.2.25", "c2"],
  ]) {
    const verse = LAB_VERSES.find((item) => item.ref === ref);
    const chunk = verse.chunks.find((item) => item.id === id);
    assert.deepEqual(chunk.roles, ["subject"], `${ref} ${id}`);
    const morph = verse.words.find((word) => word.n === chunk.words[0]).morph;
    assert.equal(roleFitsMorph("subject", morph), true, morph);
  }

  const day = LAB_VERSES.find((verse) => verse.ref === "Gen.1.31");
  assert.ok(maqafGroups(day).some((group) => group.map((word) => word.n).join(",") === "3,4,5"));
  assert.deepEqual(day.displayTogether, [{ ids: ["c5", "c6"], text: "and behold, it was very good" }]);
  assert.ok(lookOrderLines(day).includes("and behold, it was very good"));
  assert.equal(lookOrderLines(day).includes("and behold, it was good"), false);
  assert.equal(lookOrderLines(day).includes("very"), false);
  const dayMarks = day.chunks.map((chunk) => ({ id: chunk.id, roles: chunk.roles, particles: chunk.particles }));
  assert.equal(gradeChunks(dayMarks, day).ok, true);
  assert.equal(gradeSay("c5", day.chunks.find((chunk) => chunk.id === "c5").literal, day), true);
  assert.equal(gradeSay("c6", day.chunks.find((chunk) => chunk.id === "c6").literal, day), true);

  const qereVerse = LAB_VERSES.find((verse) => verse.ref === "Gen.3.20");
  const qereWord = qereVerse.words.find((word) => word.n === 7);
  assert.equal(qereWord.surface, "הִ֥וא");
  assert.equal(shownWord(qereWord, qereVerse).startsWith("הִיא "), true);
  assert.ok(shownWord(qereWord, qereVerse).includes(qereWord.surface));

  assert.equal(roleFitsMorph("particle", "HR"), true);
  assert.equal(roleFitsMorph("particle", "HR/Sp3ms"), false);
  assert.equal(roleFitsMorph("other", "HR/Sp3ms"), true);
  assert.equal(roleFitsMorph("verb", "HNcmsa"), false);
  assert.equal(roleFitsMorph("subject", "HC/Vqw3ms"), false);
  assert.equal(roleFitsMorph("other", "HC/Vqw3ms"), true);
  assert.equal(roleFitsMorph("verb", "HC/Vqw3ms/Sp3ms"), true);
  const verbKey = GEN_1_3.chunks.map((chunk) => ({ id: chunk.id, roles: chunk.roles, particles: chunk.particles }));
  const markedOther = verbKey.map((mark) => (mark.id === "c1" ? { ...mark, roles: ["other"] } : mark));
  assert.deepEqual(gradeChunks(markedOther).missed, ["c1"]);
  const verbMarkedOther = {
    ...GEN_1_3,
    chunks: GEN_1_3.chunks.map((chunk) => (chunk.id === "c1" ? { ...chunk, roles: ["other"] } : chunk)),
  };
  const otherMarks = verbMarkedOther.chunks.map((chunk) => ({ id: chunk.id, roles: chunk.roles, particles: chunk.particles }));
  assert.equal(gradeChunks(otherMarks, verbMarkedOther).ok, true);

  const split = {
    ...GEN_1_3,
    chunks: GEN_1_3.chunks.flatMap((chunk) =>
      chunk.id === "c5"
        ? [
            { ...chunk, id: "c5a", words: [5], roles: ["verb"] },
            { ...chunk, id: "c5b", words: [6], roles: ["subject"] },
          ]
        : [chunk],
    ),
  };
  assert.equal(chunksFollowMaqaf(split), false);
  const together = LAB_VERSES.find((verse) => verse.ref === "Gen.3.9");
  assert.equal(together.chunks.find((chunk) => chunk.id === "c2").words.length > 1, true);
  assert.equal(chunksFollowMaqaf(together), true);

  for (const [ref, id, gloss] of ACCEPT_BOTH) {
    const verse = LAB_VERSES.find((item) => item.ref === ref);
    const chunk = verse.chunks.find((item) => item.id === id);
    assert.notEqual(chunk.smooth, chunk.literal, `${ref} ${id}`);
    assert.equal(chunk.also.includes(gloss), true, `${ref} ${id}`);
    assert.equal(gradeSay(id, gloss, verse), true);
    assert.equal(chunk.smooth === gloss || chunk.also.includes(chunk.smooth), true);
  }
  assert.equal(ACCEPT_BOTH.length, 11);

  const cain = LAB_VERSES.find((verse) => verse.ref === "Gen.4.9");
  assert.equal(cain.sentenceAlsoDivineName, true);
  assert.equal(gradeFlowingSentence(cain.sentenceSmooth.replaceAll("Adonai", "the LORD"), cain, "smooth"), true);

  const called = LAB_VERSES.find((verse) => verse.ref === "Gen.3.9");
  assert.equal(called.sentenceAlsoDivineName, true);
  assert.equal(gradeFlowingSentence(called.sentenceSmooth, called, "smooth"), true);
  assert.equal(gradeFlowingSentence(called.sentenceSmooth.replaceAll("Adonai God", "the LORD God"), called, "smooth"), true);
  assert.equal(gradeFlowingSentence(begin.sentenceSmooth.replaceAll("God", "the LORD God"), begin, "smooth"), false);
  // The Name alone ("Adonai said …"): "the LORD" is accepted too where the verse sets sentenceAlsoDivineName.
  const nameAlone = { ...called, sentenceSmooth: "Adonai said to Cain.", sentenceLiteral: "And Adonai said to Cain.", sentenceAlsoDivineName: true };
  assert.equal(gradeFlowingSentence("Adonai said to Cain.", nameAlone, "smooth"), true);
  assert.equal(gradeFlowingSentence("the LORD said to Cain.", nameAlone, "smooth"), true);
  assert.equal(gradeFlowingSentence("And the LORD said to Cain.", nameAlone, "literal"), true);
  assert.equal(gradeFlowingSentence("God said to Cain.", nameAlone, "smooth"), false);
  assert.equal(gradeFlowingSentence("the LORD said to Cain.", { ...nameAlone, sentenceAlsoDivineName: false }, "smooth"), false);
  // Gen 1–3 behaviour is unchanged: "Adonai God" still gives "the LORD God", and only that.
  assert.deepEqual(flowingSentences(called, "smooth"), [called.sentenceSmooth, called.sentenceSmooth.replaceAll("Adonai God", "the LORD God")]);
  assert.equal(lookReadings(called).note, ADONAI_NOTE);
});

test("a gloss-bearing read note stays hidden until the gloss tap", () => {
  assert.equal(readNoteVisible("Words 7 and 11 are read as “from it”.", "read", false), false);
  assert.equal(readNoteVisible("Read הִיא, “she”.", "read", false), false);
  assert.equal(readNoteVisible("the serpent says “you” to both", "read", false), false);
  assert.equal(readNoteVisible("Words 7 and 11 are read as “from it”.", "read", true), true);
  assert.equal(readNoteVisible("הִיא", "read", false), true);
  assert.equal(noteCarriesEnglishGloss("הִיא"), false);
  assert.equal(readNoteVisible("Read הִיא, “she”.", "look", false), true);
  const tutor320 = "Word 7 is printed הִוא. Read it הִיא, “she.” In the Torah the word “she” is usually written with the letters הוא, and the vowels show it is read הִיא.";
  assert.equal(LAB_VERSES.find((item) => item.ref === "Gen.3.20").readNotes[0].text, tutor320);
  for (const ref of ["Gen.2.17", "Gen.3.1", "Gen.3.20"]) {
    const verse = LAB_VERSES.find((item) => item.ref === ref);
    assert.ok(verse.readNotes?.length, ref);
    for (const note of verse.readNotes) {
      assert.equal(noteCarriesEnglishGloss(note.text), true, ref);
      assert.equal(readNoteVisible(note.text, "read", false), false, `${ref} before tap`);
      assert.equal(readNoteVisible(note.text, "read", true), true, `${ref} after tap`);
    }
  }
  const page = readFileSync(join(root, "src/components/translation-lab-open.tsx"), "utf8");
  assert.match(page, /readNoteVisible\(note\.text, step, englishTapped\)/);
  assert.match(page, /step="read" englishTapped=\{englishTap !== null\}/);
  assert.match(page, /Not quite\. That is not the Hebrew order\./);
  assert.doesNotMatch(page, /setSmoothNote\("That is not the Hebrew order\."\)/);
});

function hebrewAt(verse, path) {
  if (path === "text") return verse.text;
  if (path.startsWith("word:")) {
    const [, n, field] = path.split(":");
    const word = verse.words.find((item) => item.n === Number(n));
    return word[field];
  }
  if (path.startsWith("readNote:")) return verse.readNotes[0].text;
  if (path.startsWith("learnerNote:")) {
    const id = path.split(":")[1];
    return verse.chunks.find((chunk) => chunk.id === id).learnerNote;
  }
  throw new Error(`Unknown Hebrew sample path ${path}`);
}

test("a sample of Genesis 4–9 Hebrew bytes matches the Tutor-approved input", () => {
  const { samples } = JSON.parse(readFileSync(join(root, "scripts/translation-lab-gen-4-9-hebrew-bytes.json"), "utf8"));
  assert.equal(samples.length >= 8, true);
  const files = new Map();
  let nonNfc = 0;
  for (const sample of samples) {
    if (!files.has(sample.file)) files.set(sample.file, readFileSync(join(root, "data/translation-lab", sample.file)));
    const file = files.get(sample.file);
    const catalog = JSON.parse(file.toString("utf8"));
    const verse = catalog.find((item) => item.ref === sample.ref);
    const value = hebrewAt(verse, sample.path);
    const expected = Buffer.from(sample.utf8);
    assert.ok(Buffer.from(value, "utf8").equals(expected), `${sample.ref} ${sample.path}`);
    assert.ok(file.includes(expected), `${sample.file} ${sample.ref} ${sample.path}`);
    if (sample.notNfc) {
      nonNfc += 1;
      assert.notEqual(value, value.normalize("NFC"), `${sample.ref} ${sample.path}`);
    }
  }
  assert.equal(nonNfc >= 4, true);
  assert.ok(files.has("gen-4-6.json"));
  assert.ok(files.has("gen-7-9.json"));
});

test("a sample of Genesis 10–17 Hebrew bytes matches the Tutor-approved input", () => {
  const { samples } = JSON.parse(readFileSync(join(root, "scripts/translation-lab-gen-10-17-hebrew-bytes.json"), "utf8"));
  assert.equal(samples.length >= 8, true);
  const files = new Map();
  let nonNfc = 0;
  for (const sample of samples) {
    if (!files.has(sample.file)) files.set(sample.file, readFileSync(join(root, "data/translation-lab", sample.file)));
    const file = files.get(sample.file);
    const catalog = JSON.parse(file.toString("utf8"));
    const verse = catalog.find((item) => item.ref === sample.ref);
    const value = hebrewAt(verse, sample.path);
    const expected = Buffer.from(sample.utf8);
    assert.ok(Buffer.from(value, "utf8").equals(expected), `${sample.ref} ${sample.path}`);
    assert.ok(file.includes(expected), `${sample.file} ${sample.ref} ${sample.path}`);
    if (sample.notNfc) {
      nonNfc += 1;
      assert.notEqual(value, value.normalize("NFC"), `${sample.ref} ${sample.path}`);
    }
  }
  assert.equal(nonNfc >= 4, true);
  assert.ok(files.has("gen-10-13.json"));
  assert.ok(files.has("gen-14-17.json"));
  const tsere = samples.find((sample) => sample.ref === "Gen.16.2" && sample.path === "word:16:surface");
  assert.ok(tsere);
  const bytes = Buffer.from(tsere.utf8);
  assert.ok(bytes.includes(Buffer.from([0xd6, 0xb5])), "Gen 16:2 word 16 keeps tsere");
  assert.equal(bytes.includes(Buffer.from([0xd6, 0xb6])), false);
});

test("a sample of Genesis 18–21 Hebrew bytes matches the Tutor-approved input", () => {
  const { samples } = JSON.parse(readFileSync(join(root, "scripts/translation-lab-gen-18-21-hebrew-bytes.json"), "utf8"));
  assert.equal(samples.length >= 8, true);
  const files = new Map();
  let nonNfc = 0;
  for (const sample of samples) {
    if (!files.has(sample.file)) files.set(sample.file, readFileSync(join(root, "data/translation-lab", sample.file)));
    const file = files.get(sample.file);
    const catalog = JSON.parse(file.toString("utf8"));
    const verse = catalog.find((item) => item.ref === sample.ref);
    const value = hebrewAt(verse, sample.path);
    const expected = Buffer.from(sample.utf8);
    assert.ok(Buffer.from(value, "utf8").equals(expected), `${sample.ref} ${sample.path}`);
    assert.ok(file.includes(expected), `${sample.file} ${sample.ref} ${sample.path}`);
    if (sample.notNfc) {
      nonNfc += 1;
      assert.notEqual(value, value.normalize("NFC"), `${sample.ref} ${sample.path}`);
    }
  }
  assert.equal(nonNfc >= 4, true);
  assert.ok(files.has("gen-18-21.json"));
});

test("a sample of Genesis 22–25 Hebrew bytes matches the Tutor-approved input", () => {
  const { samples } = JSON.parse(readFileSync(join(root, "scripts/translation-lab-gen-22-25-hebrew-bytes.json"), "utf8"));
  assert.equal(samples.length >= 8, true);
  const files = new Map();
  let nonNfc = 0;
  for (const sample of samples) {
    if (!files.has(sample.file)) files.set(sample.file, readFileSync(join(root, "data/translation-lab", sample.file)));
    const file = files.get(sample.file);
    const catalog = JSON.parse(file.toString("utf8"));
    const verse = catalog.find((item) => item.ref === sample.ref);
    const value = hebrewAt(verse, sample.path);
    const expected = Buffer.from(sample.utf8);
    assert.ok(Buffer.from(value, "utf8").equals(expected), `${sample.ref} ${sample.path}`);
    assert.ok(file.includes(expected), `${sample.file} ${sample.ref} ${sample.path}`);
    if (sample.notNfc) {
      nonNfc += 1;
      assert.notEqual(value, value.normalize("NFC"), `${sample.ref} ${sample.path}`);
    }
  }
  assert.equal(nonNfc >= 4, true);
  assert.ok(files.has("gen-22-25.json"));
});

test("a sample of Genesis 26–29 Hebrew bytes matches the Tutor-approved input", () => {
  const { samples } = JSON.parse(readFileSync(join(root, "scripts/translation-lab-gen-26-29-hebrew-bytes.json"), "utf8"));
  assert.equal(samples.length >= 8, true);
  const files = new Map();
  let nonNfc = 0;
  for (const sample of samples) {
    if (!files.has(sample.file)) files.set(sample.file, readFileSync(join(root, "data/translation-lab", sample.file)));
    const file = files.get(sample.file);
    const catalog = JSON.parse(file.toString("utf8"));
    const verse = catalog.find((item) => item.ref === sample.ref);
    const value = hebrewAt(verse, sample.path);
    const expected = Buffer.from(sample.utf8);
    assert.ok(Buffer.from(value, "utf8").equals(expected), `${sample.ref} ${sample.path}`);
    assert.ok(file.includes(expected), `${sample.file} ${sample.ref} ${sample.path}`);
    if (sample.notNfc) {
      nonNfc += 1;
      assert.notEqual(value, value.normalize("NFC"), `${sample.ref} ${sample.path}`);
    }
  }
  assert.equal(nonNfc >= 4, true);
  assert.ok(files.has("gen-26-29.json"));
});
