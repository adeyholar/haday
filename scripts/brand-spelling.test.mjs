import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;
/** The old ROADMAP title spelling, built from parts so this file does not contain it. */
const oldSpelling = ["Heb", "Rabb", "AI"].join("");
const textExt = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".md", ".mdx", ".json", ".css", ".sql", ".html", ".yml", ".yaml"]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name === ".output") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

function extension(path) {
  const dot = path.lastIndexOf(".");
  return dot === -1 ? "" : path.slice(dot);
}

/** Route ids, slugs, and migration values may keep an older token. Visible copy may not. */
function ignored(rel, text, index) {
  const slash = rel.replaceAll("\\", "/");
  if (slash.includes("/migrations/") || slash.includes("/migration/") || slash.endsWith(".sql")) return true;
  const before = text[index - 1] ?? "";
  if (before === "/" || before === "-") return true;
  const lineStart = text.lastIndexOf("\n", index) + 1;
  const lineEnd = text.indexOf("\n", index);
  const line = text.slice(lineStart, lineEnd === -1 ? text.length : lineEnd);
  if (/^\s*["'`][^"'`]*["'`]\s*,?\s*$/.test(line) && line.toLowerCase().includes(oldSpelling.toLowerCase()) && !line.includes(oldSpelling)) {
    return true;
  }
  return false;
}

function hitsIn(dir) {
  const hits = [];
  for (const path of walk(dir)) {
    if (!textExt.has(extension(path))) continue;
    const rel = relative(root, path);
    const text = readFileSync(path, "utf8");
    let from = 0;
    while (from < text.length) {
      const index = text.indexOf(oldSpelling, from);
      if (index === -1) break;
      if (!ignored(rel, text, index)) hits.push(rel);
      from = index + oldSpelling.length;
    }
  }
  return hits;
}

test("src and docs use the HebRabbAi spelling", () => {
  const hits = [...hitsIn(join(root, "src")), ...hitsIn(join(root, "docs"))];
  assert.deepEqual(hits, []);
});

test("the plan title uses the HebRabbAi spelling", () => {
  const title = readFileSync(join(root, "docs/ROADMAP.md"), "utf8").split("\n")[0];
  assert.equal(title, "# HaDay → HebRabbAi plan");
});
