import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const catalog = await jiti.import(new URL("../src/lib/public-catalog.ts", import.meta.url).pathname);
const reading = await jiti.import(new URL("../src/lib/public-reading.ts", import.meta.url).pathname);
const lessons = await jiti.import(new URL("../src/lib/lesson-gate.ts", import.meta.url).pathname);
const guard = await jiti.import(new URL("../src/lib/auth/signup-guard.ts", import.meta.url).pathname);
const challenge = await jiti.import(new URL("../src/lib/free-challenge.ts", import.meta.url).pathname);
const { CONSONANTS } = await jiti.import(new URL("../src/lib/alphabet.ts", import.meta.url).pathname);

const SHIN = "\u05c1";
const SIN = "\u05c2";
const DAGESH = "\u05bc";
const METEG = "\u05bd";
const VOWEL = /[\u05b0-\u05bb\u05c7]/;
const ACCENT = /[\u0591-\u05af]/;

function wlcVerse(book, chapter, verse) {
  const raw = gunzipSync(readFileSync(new URL(`../data/wlc/${book}/${chapter}.json.gz`, import.meta.url)));
  const data = JSON.parse(raw.toString("utf8"));
  return data.verses.find((row) => row.ref === `${book}.${chapter}.${verse}`);
}

test("the public set is 25 words and the verses those words come from", () => {
  assert.equal(catalog.PUBLIC_WORDS.length, 25);
  assert.ok(catalog.PUBLIC_WORDS.length >= 20 && catalog.PUBLIC_WORDS.length <= 30);
  assert.equal(catalog.PUBLIC_VERSES.length, 5);
  assert.equal(new Set(catalog.PUBLIC_WORDS.map((word) => word.slug)).size, 25);
});

test("every public word and verse keeps the WLC marks", () => {
  const surfaces = [];
  for (const word of catalog.PUBLIC_WORDS) {
    const verse = wlcVerse("Gen", word.chapter, word.verse);
    const source = verse.words.find((row) => row.pos === word.pos);
    assert.equal(word.surface, source.surface);
    assert.equal(word.trailer, source.trailer);
    assert.equal(word.surface.includes("\u0000"), false);
    surfaces.push(word.surface);
    assert.match(word.surface, VOWEL);
  }
  assert.ok(surfaces.some((surface) => surface.includes(SHIN)));
  assert.ok(surfaces.some((surface) => surface.includes(SIN)));
  assert.ok(surfaces.some((surface) => surface.includes(DAGESH)));
  assert.ok(surfaces.some((surface) => surface.includes(METEG)));
  assert.ok(surfaces.some((surface) => ACCENT.test(surface)));
  for (const verse of catalog.PUBLIC_VERSES) {
    const source = wlcVerse("Gen", verse.chapter, verse.verse);
    assert.equal(verse.text, source.text);
    assert.equal(catalog.publicVerseText(verse), source.text);
    assert.equal(verse.words.length, source.words.length);
  }
});

test("an unknown word or verse is not in the public set", () => {
  assert.equal(catalog.publicWord("gen-2-1-1"), null);
  assert.equal(catalog.publicVerse("gen-2-1"), null);
  assert.equal(catalog.publicWord("../admin"), null);
});

test("the lexicon line is the Strong's definition", () => {
  const word = catalog.publicWord("gen-1-1-1");
  assert.equal(word.strong, "H7225");
  assert.equal(word.surface, "בְּרֵאשִׁ֖ית");
  const lex = JSON.parse(readFileSync(new URL("../public/lexicon/strongs-hebrew/H7001-H7500.json", import.meta.url), "utf8"));
  assert.equal(word.gloss, lex.H7225.d.replace(/\s+/g, " ").trim());
  assert.match(reading.PUBLIC_TEXT_CREDIT, /public domain/);
  assert.match(reading.PUBLIC_TEXT_CREDIT, /CC BY 4\.0/);
  assert.match(reading.PUBLIC_TEXT_CREDIT, /CC BY-SA 4\.0/);
  const wordPage = readFileSync(new URL("../src/routes/words/$slug.tsx", import.meta.url), "utf8");
  const weekPage = readFileSync(new URL("../src/routes/free/word.tsx", import.meta.url), "utf8");
  assert.equal(wordPage.includes("Chairman"), false);
  assert.equal(weekPage.includes("Chairman"), false);
});

test("home readings include every section and the vocabulary article", async () => {
  const { readingsForHome, VOCABULARY_ARTICLE } = await jiti.import(new URL("../src/lib/home-readings.ts", import.meta.url).pathname);
  const rows = readingsForHome([
    { slug: "a-teaching", title: "A teaching", summary: "From the text.", published: "2026-11-01", section: "teachings" },
    { slug: "two-paths-into-biblical-hebrew", title: "Two paths into Biblical Hebrew", summary: "A guide.", published: "2026-10-24", section: "learning-hebrabbai" },
  ]);
  assert.deepEqual(rows.map((row) => row.title), [
    "A teaching",
    "Two paths into Biblical Hebrew",
    VOCABULARY_ARTICLE.title,
  ]);
  assert.equal(rows.some((row) => row.kind === "method"), true);
});

test("the result card is only the result line and a display name", () => {
  const card = reading.resultCardCopy("Alef-Bet in 7 Days", "  Ada <script> ");
  assert.deepEqual(Object.keys(card).sort(), ["name", "result"]);
  assert.equal(card.result, 'I finished "Alef-Bet in 7 Days" on HebRabbAi.');
  assert.equal(card.name, "Ada script");
  assert.equal(reading.cardDisplayName("ada@example.com"), "A reader");
  assert.equal(reading.SIGNUP_AFTER_CHALLENGE.includes("full lessons"), true);
  assert.equal(reading.SIGNUP_AFTER_CHALLENGE.includes("paid"), false);
  assert.match(reading.SIGNUP_AFTER_CHALLENGE, /Grammar Path/);
  assert.match(reading.SIGNUP_AFTER_CHALLENGE, /Scripture Path/);
});

test("the alef-bet challenge is seven days and uses each consonant once", () => {
  const days = challenge.alefBetDays();
  assert.equal(days.length, 7);
  const ids = days.flatMap((day) => day.letters.map((letter) => letter.id));
  assert.deepEqual(ids, CONSONANTS.map((letter) => letter.id));
  assert.equal(challenge.freeChallengeTitle("alef-bet"), "Alef-Bet in 7 Days");
  assert.equal(challenge.freeChallengeTitle("word"), "Word of the Week");
  assert.equal(challenge.freeChallengeById("lesson"), null);
});

test("lesson HTML is refused on the server when there is no session", () => {
  assert.equal(lessons.lessonRequestBlocked({ path: "/bbh", method: "GET", hasSession: false, authEnabled: true }), true);
  assert.equal(lessons.lessonRequestBlocked({ path: "/study/lesson/1", method: "GET", hasSession: false, authEnabled: true }), true);
  assert.equal(lessons.lessonRequestBlocked({ path: "/iibs/learn", method: "HEAD", hasSession: false, authEnabled: true }), true);
  assert.equal(lessons.lessonRequestBlocked({ path: "/bbh", method: "GET", hasSession: true, authEnabled: true }), false);
  assert.equal(lessons.lessonRequestBlocked({ path: "/bbh", method: "GET", hasSession: false, authEnabled: false }), false);
  assert.equal(lessons.lessonRequestBlocked({ path: "/words/gen-1-1-1", method: "GET", hasSession: false, authEnabled: true }), false);
  assert.equal(lessons.lessonRequestBlocked({ path: "/free/alef-bet", method: "GET", hasSession: false, authEnabled: true }), false);
  assert.equal(lessons.lessonRequestBlocked({ path: "/login", method: "GET", hasSession: false, authEnabled: true }), false);
  assert.equal(lessons.lessonRequestBlocked({ path: "/api/health", method: "GET", hasSession: false, authEnabled: true }), false);
});

test("sign-up is rate limited, and Turnstile stays off until a secret is set", async () => {
  guard.resetSignupRateLimit();
  const now = 1_700_000_000_000;
  for (let i = 0; i < 5; i += 1) assert.equal(guard.signupRateLimited(`person${i}@example.com`, "203.0.113.8", now), false);
  assert.equal(guard.signupRateLimited("another@example.com", "203.0.113.8", now), true);
  assert.equal(guard.turnstileSecret({}), "");
  assert.equal(await guard.turnstilePasses("", "", ""), true);
  let called = 0;
  const fetchImpl = async () => {
    called += 1;
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  };
  assert.equal(await guard.turnstilePasses("", "secret", "", fetchImpl), false);
  assert.equal(called, 0);
  assert.equal(await guard.turnstilePasses("token", "secret", "203.0.113.8", fetchImpl), true);
  assert.equal(called, 1);
  const fail = async () => new Response(JSON.stringify({ success: false }), { status: 200 });
  assert.equal(await guard.turnstilePasses("token", "secret", "", fail), false);
});

test("mail can be switched off without calling a provider", async () => {
  const mail = await jiti.import(new URL("../src/lib/mail.ts", import.meta.url).pathname);
  const previous = process.env.HADAY_MAIL_DISABLED;
  const key = process.env.RESEND_API_KEY;
  process.env.HADAY_MAIL_DISABLED = "1";
  process.env.RESEND_API_KEY = "not-a-real-key";
  try {
    assert.equal(mail.mailSendingDisabled(), true);
    const sent = await mail.sendVerificationMail({ email: "reader@example.com", name: "Reader", url: "http://localhost:8080/confirm" });
    assert.deepEqual(sent, { sent: false, via: "none" });
  } finally {
    if (previous === undefined) delete process.env.HADAY_MAIL_DISABLED;
    else process.env.HADAY_MAIL_DISABLED = previous;
    if (key === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = key;
  }
});
