import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const strongs = await jiti.import(new URL("../src/lib/strongs.ts", import.meta.url).pathname);

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("a failed lexicon load is not a missing entry, and Try again fetches again", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => {
      throw new Error("offline");
    };
    const failed = await strongs.lookupStrongResult("H8123");
    assert.equal(failed.status, "failed");
    assert.equal(await strongs.lookupStrong("H8123"), null);
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      return { ok: true, json: async () => ({}) };
    };
    const cached = await strongs.lookupStrongResult("H8123");
    assert.equal(cached.status, "failed");
    assert.equal(calls, 0);
    strongs.clearStrongLoad("H8123");
    const missing = await strongs.lookupStrongResult("H8123");
    assert.equal(missing.status, "missing");
    assert.equal(calls, 1);
    assert.equal(await strongs.lookupStrong("H8123"), null);
  } finally {
    strongs.clearStrongLoad("H8123");
    globalThis.fetch = original;
  }
});

test("the lexicon status names loading, a slow lookup, a retry, and a missing entry", () => {
  const status = read("src/components/lexicon-status.tsx");
  assert.match(status, /sr-only">Opening the lexicon</);
  assert.doesNotMatch(status, /Opening the lexicon…/);
  assert.match(status, /Still looking…/);
  assert.match(status, /The lexicon didn't load\./);
  assert.match(status, /Try again/);
  assert.match(status, /bg-\[#2f4a42\]/);
  assert.match(status, /text-\[#f6f1e8\]/);
  assert.match(status, /clearStrongLoad/);
  assert.match(status, /No lexicon entry for/);
  assert.match(status, /4000/);
  assert.match(status, /10000/);
  const lexicon = read("src/components/wlc-lexicon.tsx");
  assert.match(lexicon, /LexiconStatus/);
  const close = lexicon.indexOf("</LexiconStatus>");
  const ready = lexicon.slice(lexicon.indexOf("<LexiconStatus"), close);
  assert.match(ready, /wlc-bdb-slot/);
  assert.doesNotMatch(lexicon.slice(close), /wlc-bdb-slot/);
  assert.match(read("src/components/strong-glance.tsx"), /LexiconStatus/);
});

test("blocked reading arrows are a faded ink glyph, and the tip sits outside the scroll row", () => {
  const button = read("src/components/edge-step-button.tsx");
  assert.match(button, /aria-disabled=\{blocked\}/);
  assert.match(button, /tabIndex=\{0\}/);
  assert.match(button, /if \(blocked\) return/);
  assert.match(button, /text-ink\/40/);
  assert.doesNotMatch(button, /border /);
  assert.match(button, /createPortal/);
  assert.match(button, /document\.body/);
  assert.match(button, /role="tooltip"/);
  assert.match(button, /aria-describedby=\{blocked \? tipId/);
  assert.match(button, /onFocus=\{show\}/);
  assert.equal(button.includes(" disabled="), false);
  assert.doesNotMatch(button, /text-muted|text-subtle/);
  const player = read("src/components/wlc-player.tsx");
  assert.match(player, /label="Previous verse"/);
  assert.match(player, /This is the first verse/);
  assert.match(player, /This is the last verse/);
  assert.match(player, /Verse-by-verse steps aren't ready for this chapter yet\./);
  const page = read("src/routes/iibs/wlc/$book/$ch.tsx");
  assert.match(page, /label="Previous chapter"/);
  assert.match(page, /This is the first chapter/);
  assert.match(page, /This is the last chapter/);
  const css = read("src/styles.css");
  const dark = css.slice(css.indexOf('html[data-lamp="dark"] .manuscript-light'), css.indexOf(".manuscript-dim"));
  assert.match(dark, /background-color: #e2d0b0/);
  assert.match(dark, /rgba\(120, 84, 40, 0\.1\)/);
  assert.match(dark, /color: #5e4a3a/);
  assert.match(dark, /color: #604c3c/);
  assert.equal(dark.includes("#e8d7b8"), false);
  assert.equal(dark.includes("var(--color-ink)"), false);
  const card = css.slice(css.indexOf(".wlc-card {"), css.indexOf(".wlc-card > div"));
  assert.equal(card.includes("top:"), false);
  assert.equal(/max-height:\s*none/.test(card), false);
  assert.match(card, /max-height: min\(55dvh, 26rem, calc\(100dvh - 7\.25rem - var\(--nav-h\) - var\(--dock-h, 0px\)\)\)/);
  const sheet = css.slice(css.indexOf('.wlc-card[data-place="sheet"]'));
  assert.match(sheet, /max-height: min\(55dvh, 26rem\);/);
  assert.match(player, /retryRecording/);
  assert.match(player, /aria-live="polite"/);
  assert.match(player, /The recording did not load\./);
  const bar = player.slice(player.indexOf('className="read-dock-sheet"'), player.indexOf("<audio"));
  assert.match(bar, /retryRecording/);
  const desk = read("src/components/wlc-desk.tsx");
  assert.match(desk, /card\.current\?\.getBoundingClientRect\(\)\.top/);
  assert.match(desk, /flex flex-col items-start/);
  assert.match(desk, /Drill the lemmas this passage needs/);
  assert.match(desk, /Parse this verse/);
});
