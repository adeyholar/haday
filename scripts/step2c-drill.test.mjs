import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createJiti } from "jiti";

const root = new URL("..", import.meta.url);
const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const { showGenesisDrillLinks } = await jiti.import(new URL("../src/lib/drill-empty.ts", import.meta.url).pathname);

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

const MESSAGE = "Nothing to drill yet. Tap a word you don't know in the Reading Lab and it will wait for you here.";

test("Genesis drill links are only for Semester 1 outside the hall", () => {
  assert.equal(showGenesisDrillLinks(1, false), true);
  assert.equal(showGenesisDrillLinks(1, true), false);
  assert.equal(showGenesisDrillLinks(2, false), false);
  assert.equal(showGenesisDrillLinks(2, true), false);
});

test("both drill empty states use the term and hall check", () => {
  const grammar = read("src/routes/drill.tsx");
  const scripture = read("src/routes/iibs/drill.tsx");
  for (const src of [grammar, scripture]) {
    assert.match(src, /showGenesisDrillLinks\(term, hall\)/);
    assert.match(src, /useOpenTerm\(\)/);
    assert.match(src, /useTermHall\(\)/);
    assert.equal(src.includes(MESSAGE), true);
    assert.match(src, /Open Genesis 1/);
    assert.match(src, /Choose a chapter/);
  }
  assert.match(grammar, /to="\/listen\/read\/\$book\/\$ch"/);
  assert.match(grammar, /to="\/listen\/read"/);
  assert.match(grammar, /Open the study set/);
  assert.match(grammar, /‹ Practice/);
  assert.match(grammar, /to="\/hub\/practice"/);
  const empty = grammar.slice(grammar.indexOf("if (passage && !pack)"), grammar.indexOf("<DrillSitting"));
  assert.equal(empty.includes("StudyMenu"), false);
  assert.match(grammar, /<StudyMenu \/>/);
  assert.equal(grammar.includes("/iibs/wlc"), false);
  assert.match(scripture, /to="\/iibs\/wlc\/\$book\/\$ch"/);
  assert.match(scripture, /to="\/iibs\/wlc"/);
  assert.match(scripture, /‹ Reading Lab/);
  assert.equal(scripture.includes("Back to the reading"), false);
  assert.equal(scripture.includes("/listen/read"), false);
});
