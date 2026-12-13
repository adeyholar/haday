import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const { iibsRoadList, IIBS_ROAD_LEVELS, ROAD_DAGESH_TOLERANCE_IDS, roadFormsMatch } = await jiti.import(
  new URL("../src/lib/iibs-road.ts", import.meta.url).pathname,
);
const { IIBS_VOCAB } = await jiti.import(new URL("../src/lib/iibs-vocab.ts", import.meta.url).pathname);
const { VOCAB } = await jiti.import(new URL("../src/lib/vocab.ts", import.meta.url).pathname);

const manifest = JSON.parse(readFileSync(new URL("../public/audio/neural/manifest.json", import.meta.url), "utf8"));
const clips = JSON.parse(readFileSync(new URL("../src/lib/vocab-clips.json", import.meta.url), "utf8"));

const DAGESH_OK = ["attah-now"];

function pointed(hebrew) {
  return hebrew.normalize("NFC").replace(/[\u0591-\u05AF]/g, "").trim();
}

function roadGloss(gloss) {
  return gloss
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,;])/g, "$1")
    .trim();
}

function spellingKey(hebrew, ignoreDagesh) {
  let text = pointed(hebrew).replaceAll("\u05BD", "");
  if (ignoreDagesh) text = text.replaceAll("\u05BC", "");
  return text.replace(/([\u05D0-\u05EA])\u05B9\u05D5/g, "$1\u05D5\u05B9");
}

function formsMatch(cardHebrew, otherHebrew, id) {
  const key = spellingKey(cardHebrew, DAGESH_OK.includes(id));
  return key.length > 0 && key === spellingKey(otherHebrew, DAGESH_OK.includes(id));
}

function spellingsOf(hebrew) {
  const form = pointed(hebrew);
  const out = [];
  const push = (raw) => {
    const next = raw.trim().replace(/[-\u05BE]+$/u, "").trim();
    if (!next || out.includes(next)) return;
    out.push(next);
  };
  push(form);
  for (const slash of form.split(" / ")) {
    const piece = slash.trim();
    push(piece);
    for (const comma of piece.split(",")) push(comma);
  }
  return out;
}

function wordAt(level, lesson, place) {
  const word = IIBS_VOCAB[level][lesson - 1]?.[place - 1];
  assert.ok(word, `${level} ${lesson}.${place} is in the lesson data`);
  return word;
}

function cardAt(list, level, lesson, place) {
  const word = wordAt(level, lesson, place);
  const form = pointed(word.hebrew);
  const gloss = roadGloss(word.gloss);
  const hits = list.filter((item) => pointed(item.hebrew) === form && item.gloss === gloss);
  assert.equal(hits.length, 1, `${level} ${lesson}.${place} has one road card`);
  return hits[0];
}

function vocabById(id) {
  return VOCAB.find((item) => item.id === id);
}

function neuralHe(id) {
  return Boolean(manifest[id]?.he);
}

function ohbHe(id) {
  const clip = clips[id];
  if (clip?.source === "eliran" && clip.kind === "lemma" && clip.he) return clip.he;
  return undefined;
}

function playingClipMatches(card) {
  const id = card.heVoiceId;
  const vocab = vocabById(id);
  const spellings = spellingsOf(card.hebrew);
  if (neuralHe(id)) {
    assert.ok(vocab, `${id} is a vocab id`);
    assert.ok(
      spellings.some((spelling) => formsMatch(spelling, vocab.hebrew, id)),
      `${id} neural vocab form matches the card`,
    );
    return;
  }
  const ohb = ohbHe(id);
  if (ohb) {
    assert.ok(
      spellings.some((spelling) => formsMatch(spelling, ohb, id)),
      `${id} Open Hebrew Bible clip matches the card`,
    );
    return;
  }
  assert.ok(vocab, `${id} is a vocab id`);
  assert.ok(
    spellings.some((spelling) => formsMatch(spelling, vocab.hebrew, id)),
    `${id} vocab form matches the card`,
  );
}

test("road counts keep a pointed form with its gloss", () => {
  assert.equal(iibsRoadList("A").length, 480);
  assert.equal(iibsRoadList("B").length, 299);
  assert.equal(iibsRoadList("C").length, 300);
  assert.equal(iibsRoadList("D").length, 300);
  assert.equal(iibsRoadList("E").length, 279);
  assert.equal(iibsRoadList("all").length, 1654);
  const sum = IIBS_ROAD_LEVELS.reduce((total, level) => total + iibsRoadList(level).length, 0);
  assert.ok(iibsRoadList("all").length < sum);
});

test("dagesh tolerance is only attah-now, and a mappiq outside that list does not match", () => {
  assert.deepEqual([...ROAD_DAGESH_TOLERANCE_IDS], ["attah-now"]);
  const now = cardAt(iibsRoadList("A"), "A", 14, 13);
  const attah = vocabById("attah-now");
  assert.ok(attah);
  assert.equal(now.heVoiceId, "attah-now");
  assert.equal(formsMatch(now.hebrew, attah.hebrew, "attah-now"), true);
  assert.equal(formsMatch(now.hebrew, attah.hebrew, "yadah"), false);
  assert.equal(roadFormsMatch(now.hebrew, attah.hebrew, "yadah"), false);

  const yadah = vocabById("yadah");
  const clipHe = clips.yadah?.he;
  assert.ok(yadah && clipHe);
  const bare = (hebrew) => pointed(hebrew).replaceAll("\u05BC", "").replaceAll("\u05BD", "");
  assert.equal(bare(clipHe), bare(yadah.hebrew));
  assert.equal(formsMatch(clipHe, yadah.hebrew, "yadah"), false);
  assert.equal(roadFormsMatch(clipHe, yadah.hebrew, "yadah"), false);
  for (const level of [...IIBS_ROAD_LEVELS, "all"]) {
    for (const item of iibsRoadList(level)) {
      if (item.heVoiceId !== "yadah") continue;
      assert.equal(formsMatch(item.hebrew, clipHe, "yadah"), false);
      assert.ok(formsMatch(item.hebrew, yadah.hebrew, "yadah"));
    }
  }
});

test("every road clip that plays is that card's own word", () => {
  for (const level of [...IIBS_ROAD_LEVELS, "all"]) {
    for (const item of iibsRoadList(level)) {
      assert.notEqual(item.heVoiceId, "azar");
      assert.notEqual(item.heVoiceId, "sipper");
      if (!item.heVoiceId) continue;
      playingClipMatches(item);
    }
  }
  const helped = cardAt(iibsRoadList("A"), "A", 24, 8);
  const told = cardAt(iibsRoadList("B"), "B", 14, 10);
  assert.equal(helped.heVoiceId, undefined);
  assert.equal(told.heVoiceId, undefined);
});

test("Level A homographs each keep their own card and clip", () => {
  const list = iibsRoadList("A");
  const spots = [
    [3, 18],
    [4, 26],
    [4, 24],
    [24, 15],
    [30, 5],
    [6, 19],
    [4, 16],
  ];
  const cards = spots.map(([lesson, place]) => cardAt(list, "A", lesson, place));
  const ids = cards.map((card) => card.heVoiceId);
  assert.ok(ids.every((id) => id));
  assert.equal(new Set(ids).size, ids.length);
  for (const card of cards) {
    const vocab = vocabById(card.heVoiceId);
    assert.ok(vocab);
    assert.ok(spellingsOf(card.hebrew).some((spelling) => formsMatch(spelling, vocab.hebrew, card.heVoiceId)));
  }

  const owner = wordAt("A", 13, 3);
  const baal = wordAt("A", 13, 4);
  assert.equal(pointed(owner.hebrew), pointed(baal.hebrew));
  assert.equal(roadGloss(baal.gloss), "Baal");
  const baalCards = list.filter((item) => pointed(item.hebrew) === pointed(owner.hebrew));
  assert.equal(baalCards.length, 1);
  assert.equal(baalCards[0].gloss, "owner, lord, husband; Baal");
  assert.equal(baalCards[0].heVoiceId, "baal");

  const etWith = wordAt("A", 15, 9);
  const etMarker = wordAt("A", 18, 20);
  assert.equal(pointed(etWith.hebrew), pointed(etMarker.hebrew));
  const etCards = list.filter((item) => pointed(item.hebrew) === pointed(etWith.hebrew));
  assert.equal(etCards.length, 2);

  const at = wordAt("A", 2, 12);
  assert.equal(list.filter((item) => pointed(item.hebrew) === pointed(at.hebrew)).length, 1);
  const el = wordAt("A", 4, 24);
  assert.equal(list.filter((item) => pointed(item.hebrew) === pointed(el.hebrew)).length, 1);
});

test("Level A cards without their own recording stay on that word", () => {
  const list = iibsRoadList("A");
  const undefinedAt = [
    [6, 16],
    [13, 14],
    [20, 9],
    [28, 3],
    [30, 4],
    [30, 1],
    [6, 6],
    [16, 1],
    [24, 8],
  ];
  for (const [lesson, place] of undefinedAt) {
    assert.equal(cardAt(list, "A", lesson, place).heVoiceId, undefined, `A ${lesson}.${place}`);
  }
  const sacrificed = cardAt(list, "A", 17, 7);
  assert.ok(sacrificed.heVoiceId === "zabah" || sacrificed.heVoiceId === undefined);
  assert.notEqual(sacrificed.heVoiceId, "zebah");
  const counted = cardAt(list, "A", 10, 14);
  assert.ok(counted.heVoiceId === "saphar" || counted.heVoiceId === undefined);
  assert.notEqual(counted.heVoiceId, "sefer");
  assert.notEqual(counted.heVoiceId, "sipper");

  assert.equal(cardAt(list, "A", 12, 8).heVoiceId, "be");
  assert.equal(cardAt(list, "A", 12, 9).heVoiceId, "ke");
  assert.equal(cardAt(list, "A", 12, 10).heVoiceId, "le");
});

test("the all road list builds from the spelling index", () => {
  const start = performance.now();
  const list = iibsRoadList("all");
  const ms = performance.now() - start;
  assert.equal(list.length, 1654);
  assert.ok(ms < 200, `all list took ${ms.toFixed(1)} ms`);
});
