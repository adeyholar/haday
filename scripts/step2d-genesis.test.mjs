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
  assert.match(css, /html\[data-lamp="dark"\] \.manuscript-light/);
  assert.match(css, /html\[data-lamp="dark"\] \.manuscript-light \.ms-word\.ms-unknown/);
  assert.match(css, /color: #705848/);
});
