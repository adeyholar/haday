/**
 * Reading Lab word faces: one text run per word, stress overlay sibling,
 * spoken highlight does not change the button box.
 *
 * SSR checks run in CI with `node --test scripts/*.test.mjs`.
 * The bounding-box check needs the app:
 *   WLC_E2E_BASE=http://127.0.0.1:8095 node --test scripts/wlc-reading-face.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { alias: { "@": join(root, "src") }, jsx: true });
const { wlcClusters, clusterOffsets } = await jiti.import(join(root, "src/lib/wlc.ts"));
const React = await jiti.import("react");
globalThis.React = React;
const { renderToStaticMarkup } = await jiti.import("react-dom/server");
const { WlcReading } = await jiti.import(join(root, "src/components/wlc-desk.tsx"));

const gen1 = JSON.parse(gunzipSync(readFileSync(join(root, "data/wlc/Gen/1.json.gz"))).toString("utf8"));

function shownWords(chapter) {
  const out = [];
  for (const verse of chapter.verses) {
    for (const word of verse.words) {
      if (word.kq_role !== "qere") out.push(word);
    }
  }
  return out;
}

/** Each `<button class="ms-word …">…</button>`. */
function wordButtons(html) {
  const out = [];
  const open = /<button\b[^>]*\bms-word\b[^>]*>/g;
  let m;
  while ((m = open.exec(html))) {
    const start = m.index;
    const tag = /<\/?button\b[^>]*>/g;
    tag.lastIndex = start;
    let depth = 0;
    let t;
    while ((t = tag.exec(html))) {
      depth += t[0].startsWith("</") ? -1 : 1;
      if (depth === 0) break;
    }
    out.push(html.slice(start, tag.lastIndex));
    open.lastIndex = tag.lastIndex;
  }
  return out;
}

function innerOf(html, className) {
  const re = new RegExp(`<span\\b[^>]*\\b${className}\\b[^>]*>`);
  const m = re.exec(html);
  if (!m) return null;
  const start = m.index + m[0].length;
  const tag = /<\/?span\b[^>]*>/g;
  tag.lastIndex = m.index;
  let depth = 0;
  let t;
  while ((t = tag.exec(html))) {
    depth += t[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return html.slice(start, t.index);
  }
  return null;
}

function decode(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'");
}

test("clusterOffsets returns UTF-16 [start,end) ranges that match wlcClusters", () => {
  assert.equal(typeof clusterOffsets, "function");
  for (const word of shownWords(gen1)) {
    const clusters = wlcClusters(word.surface);
    const offsets = clusterOffsets(word.surface);
    assert.equal(offsets.length, clusters.length, word.surface);
    for (let i = 0; i < clusters.length; i++) {
      const { start, end } = offsets[i];
      assert.equal(word.surface.slice(start, end), clusters[i].letter + clusters[i].marks, `${word.id} cluster ${i}`);
      if (i > 0) assert.equal(start, offsets[i - 1].end);
    }
    if (offsets.length) {
      assert.equal(offsets[0].start, 0);
      assert.equal(offsets[offsets.length - 1].end, word.surface.length);
    }
  }
  const tehom = gen1.verses.find((v) => v.ref.endsWith(".1.2")).words.find((w) => w.surface.includes("תְה"));
  assert.ok(tehom, "Gen 1:2 has the dataset form of תהום");
  const clusters = wlcClusters(tehom.surface);
  const vav = clusters.findIndex((c) => c.letter === "ו");
  assert.ok(vav >= 0);
  assert.ok(clusters[vav].marks.includes("\u05B9"), "holam sits on the vav in the dataset form");
  const slice = tehom.surface.slice(clusterOffsets(tehom.surface)[vav].start, clusterOffsets(tehom.surface)[vav].end);
  assert.equal(slice, clusters[vav].letter + clusters[vav].marks);
});

test("every Genesis 1 .ms-word-face has exactly one text node and no element children", () => {
  const html = renderToStaticMarkup(
    React.createElement(WlcReading, { chapter: gen1, tone: "light", size: "page", showNote: false, spot: null }),
  );
  const buttons = wordButtons(html);
  const words = shownWords(gen1);
  assert.equal(buttons.length, words.length, "one button per shown Genesis 1 word");
  for (let i = 0; i < words.length; i++) {
    const face = innerOf(buttons[i], "ms-word-face");
    assert.ok(face != null, `${words[i].id} has a word face`);
    assert.equal(face.includes("<"), false, `${words[i].id} face has element children: ${face}`);
    assert.equal(decode(face), words[i].surface, `${words[i].id} face is the whole surface`);
    const overlay = buttons[i].match(/<span\b[^>]*\bms-stress\b[^>]*>/);
    if (words[i].stress) {
      assert.ok(overlay, `${words[i].id} has a stress overlay sibling`);
      assert.match(overlay[0], /aria-hidden="true"/);
      assert.equal(face.includes("ms-stress"), false);
    } else {
      assert.equal(overlay, null, `${words[i].id} has no stress overlay`);
    }
  }
});

test("the stress overlay index matches the old ms-stress cluster for every Genesis 1 word", () => {
  const html = renderToStaticMarkup(
    React.createElement(WlcReading, { chapter: gen1, tone: "light", size: "page", showNote: false, spot: null }),
  );
  const buttons = wordButtons(html);
  const words = shownWords(gen1);
  assert.equal(buttons.length, words.length);
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const clusters = wlcClusters(word.surface);
    const oldIndex = word.stress?.letter_index;
    if (oldIndex == null) {
      assert.doesNotMatch(buttons[i], /\bms-stress\b/);
      continue;
    }
    assert.ok(oldIndex >= 0 && oldIndex < clusters.length, `${word.id} stress index in range`);
    const marked = buttons[i].match(/data-stress-index="(\d+)"/);
    assert.ok(marked, `${word.id} overlay carries data-stress-index`);
    assert.equal(Number(marked[1]), oldIndex, `${word.id} overlay index`);
    const offsets = clusterOffsets(word.surface);
    const cluster = word.surface.slice(offsets[oldIndex].start, offsets[oldIndex].end);
    assert.equal(cluster, clusters[oldIndex].letter + clusters[oldIndex].marks);
  }
});

test("spoken, picked, and unknown styles keep the word button box unchanged", () => {
  const css = readFileSync(join(root, "src/styles.css"), "utf8");
  const desk = readFileSync(join(root, "src/components/wlc-desk.tsx"), "utf8");
  assert.match(desk, /note \? note\.q : word\.surface/);
  assert.doesNotMatch(desk, /clusters\.map/);
  assert.match(desk, /clusterOffsets/);
  assert.match(desk, /getClientRects/);
  assert.match(desk, /useLayoutEffect/);
  assert.match(desk, /document\.fonts\.ready/);
  assert.match(desk, /ResizeObserver/);
  assert.match(css, /\.manuscript-light \.ms-word\.ms-spoken/);
  assert.match(css, /rgba\(201,\s*164,\s*92,\s*0\.26\)/);
  assert.match(css, /\.manuscript-dim \.ms-word\.ms-spoken/);
  assert.match(css, /prefers-reduced-motion/);
  const spokenBlock = css.slice(css.indexOf(".manuscript-sheet .ms-spoken"));
  assert.doesNotMatch(spokenBlock.slice(0, 400), /box-shadow:\s*inset 0 -2px 0 currentColor/);
  assert.doesNotMatch(css, /\.ms-word-face[^{]*\{[^}]*overflow:\s*hidden/);
  assert.doesNotMatch(css, /\.ms-word[^{]*\{[^}]*overflow:\s*hidden/);
});

function specificity(selector) {
  const ids = (selector.match(/#[\w-]+/g) || []).length;
  const classes = (selector.match(/\.[\w-]+|\[[^\]]+\]|:[\w-]+/g) || []).length;
  const types = (selector.match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length;
  return ids * 100 + classes * 10 + types;
}

function ruleBackgrounds(css) {
  const rules = [];
  const re = /([^{}]+)\{([^{}]+)\}/g;
  let m;
  let order = 0;
  while ((m = re.exec(css))) {
    const body = m[2];
    const bg = body.match(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/);
    if (!bg) {
      order += 1;
      continue;
    }
    for (const selector of m[1].split(",")) {
      const sel = selector.trim();
      if (!sel || sel.startsWith("@")) continue;
      rules.push({ selector: sel, background: bg[1].trim(), order, spec: specificity(sel) });
    }
    order += 1;
  }
  return rules;
}

function matchesWord(selector, state) {
  if (selector.includes("html[data-lamp") && !selector.includes(`data-lamp="${state.lamp}"`) && !selector.includes(`data-lamp=${state.lamp}`)) {
    return false;
  }
  if (selector.includes(".manuscript-light") && state.sheet !== "light") return false;
  if (selector.includes(".manuscript-dim") && state.sheet !== "dim") return false;
  if (selector.includes(".ms-spoken") && !state.spoken) return false;
  if (selector.includes(".ms-picked") && !state.picked) return false;
  if (selector.includes(".ms-unknown") && !state.unknown) return false;
  if (selector.includes(":hover") && !state.hover) return false;
  if (selector.includes(":focus-visible") && !state.focusVisible) return false;
  if (selector.includes(":not(.ms-spoken)") && state.spoken) return false;
  if (!selector.includes(".ms-word") && !selector.includes(".ms-picked") && !selector.includes(".ms-spoken")) return false;
  return true;
}

function winningBackground(css, state) {
  const matched = ruleBackgrounds(css).filter((rule) => matchesWord(rule.selector, state));
  matched.sort((a, b) => a.spec - b.spec || a.order - b.order);
  return matched.at(-1) ?? null;
}

test("a word that is both picked and spoken gets the spoken background colour", () => {
  const css = readFileSync(join(root, "src/styles.css"), "utf8");
  const light = winningBackground(css, {
    sheet: "light",
    lamp: "light",
    spoken: true,
    picked: true,
    unknown: false,
    hover: true,
    focusVisible: false,
  });
  const dark = winningBackground(css, {
    sheet: "light",
    lamp: "dark",
    spoken: true,
    picked: true,
    unknown: false,
    hover: true,
    focusVisible: false,
  });
  const dim = winningBackground(css, {
    sheet: "dim",
    lamp: "dim",
    spoken: true,
    picked: true,
    unknown: false,
    hover: true,
    focusVisible: false,
  });
  assert.ok(light, "Light picked+spoken has a background rule");
  assert.match(light.background, /rgba\(\s*201\s*,\s*164\s*,\s*92\s*,\s*0\.26\s*\)/);
  assert.ok(dark, "dark-lamp picked+spoken has a background rule");
  assert.match(dark.background, /rgba\(\s*201\s*,\s*164\s*,\s*92\s*,\s*0\.26\s*\)/);
  assert.ok(dim, "Dim picked+spoken has a background rule");
  assert.match(dim.background, /rgba\(\s*246\s*,\s*241\s*,\s*232\s*,\s*0\.10\s*\)/);
  assert.match(css, /\.manuscript-sheet\.manuscript-light \.ms-word\.ms-spoken\.ms-picked:hover/);
  assert.match(css, /\.manuscript-sheet\.manuscript-dim \.ms-word\.ms-spoken\.ms-picked:hover/);
  assert.match(css, /\.manuscript-light \.ms-word\.ms-picked:not\(\.ms-spoken\)/);
  assert.match(css, /\.manuscript-dim \.ms-word\.ms-picked:not\(\.ms-spoken\)/);
});

const base = process.env.WLC_E2E_BASE;

test(
  "the active-word class swaps with no change in the button bounding box",
  { skip: !base && "set WLC_E2E_BASE to run against the app" },
  async () => {
    const { webkit } = await import("playwright");
    const browser = await webkit.launch();
    try {
      const ctx = await browser.newContext({
        viewport: { width: 820, height: 1180 },
        deviceScaleFactor: 2,
      });
      await ctx.addInitScript(() => {
        sessionStorage.setItem("haday-open-door", "iibs");
        localStorage.setItem("haday.wlc.sheet", "light");
        localStorage.setItem("haday.wlc.size", "page");
        localStorage.setItem("haday.wlc.width", "normal");
      });
      const page = await ctx.newPage();
      await page.goto(`${base}/`, { waitUntil: "networkidle" });
      const college = page.getByRole("button", { name: "College or school" });
      if (await college.count()) {
        await college.click();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.getByRole("button", { name: /Personal study/ }).click();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.getByRole("button", { name: /Scripture Path/ }).click();
        await page.getByRole("button", { name: /Confirm/ }).click();
        await page.waitForURL(/\/iibs/, { timeout: 15000 });
      }
      await page.goto(`${base}/iibs/wlc/Gen/1`, { waitUntil: "networkidle" });
      await page.waitForSelector(".ms-word", { timeout: 20000 });
      await page.evaluate(() => document.fonts.ready);
      const before = await page.locator(".ms-word").nth(2).boundingBox();
      assert.ok(before);
      await page.locator(".ms-word").nth(2).evaluate((el) => el.classList.add("ms-spoken"));
      await page.waitForTimeout(200);
      const during = await page.locator(".ms-word").nth(2).boundingBox();
      assert.ok(during);
      assert.equal(during.x, before.x);
      assert.equal(during.y, before.y);
      assert.equal(during.width, before.width);
      assert.equal(during.height, before.height);
      const faces = await page.evaluate(() =>
        [...document.querySelectorAll(".ms-word-face")].map((face) => ({
          texts: [...face.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).length,
          elements: face.querySelectorAll("*").length,
        })),
      );
      assert.ok(faces.length > 0);
      for (const face of faces) {
        assert.equal(face.texts, 1);
        assert.equal(face.elements, 0);
      }
    } finally {
      await browser.close();
    }
  },
);

test(
  "a tapped spoken word keeps the spoken background while the pointer stays on it",
  { skip: !base && "set WLC_E2E_BASE to run against the app" },
  async () => {
    const { webkit } = await import("playwright");
    const browser = await webkit.launch();
    try {
      const ctx = await browser.newContext({
        viewport: { width: 820, height: 1180 },
        deviceScaleFactor: 2,
      });
      await ctx.addInitScript(() => {
        sessionStorage.setItem("haday-open-door", "iibs");
        localStorage.setItem("haday.wlc.sheet", "light");
        localStorage.setItem("haday.wlc.size", "page");
        localStorage.setItem("haday.wlc.width", "normal");
      });
      const page = await ctx.newPage();
      await page.goto(`${base}/`, { waitUntil: "networkidle" });
      const college = page.getByRole("button", { name: "College or school" });
      if (await college.count()) {
        await college.click();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.getByRole("button", { name: /Personal study/ }).click();
        await page.getByRole("button", { name: "Continue" }).click();
        await page.getByRole("button", { name: /Scripture Path/ }).click();
        await page.getByRole("button", { name: /Confirm/ }).click();
        await page.waitForURL(/\/iibs/, { timeout: 15000 });
      }
      await page.goto(`${base}/iibs/wlc/Gen/1`, { waitUntil: "networkidle" });
      await page.waitForSelector(".ms-word", { timeout: 20000 });
      await page.evaluate(() => document.fonts.ready);
      const word = page.locator(".ms-verse").nth(1).locator(".ms-word").nth(2);
      await word.click();
      await word.evaluate((el) => el.classList.add("ms-spoken"));
      const box = await word.boundingBox();
      assert.ok(box);
      await page.mouse.move(box.x + box.width / 2, box.y + 8);
      await page.waitForTimeout(400);
      const settled = await word.boundingBox();
      assert.ok(settled);
      await page.mouse.move(settled.x + settled.width / 2, settled.y + 8);
      await page.waitForTimeout(100);
      const light = await word.evaluate((el) => ({
        hover: el.matches(":hover"),
        picked: el.classList.contains("ms-picked"),
        spoken: el.classList.contains("ms-spoken"),
        bg: getComputedStyle(el).backgroundColor,
      }));
      assert.equal(light.picked, true);
      assert.equal(light.spoken, true);
      assert.equal(light.hover, true);
      assert.equal(light.bg, "rgba(201, 164, 92, 0.26)");

      await page.evaluate(() => {
        document.documentElement.dataset.lamp = "dark";
      });
      await page.waitForTimeout(200);
      const dark = await word.evaluate((el) => getComputedStyle(el).backgroundColor);
      assert.equal(dark, "rgba(201, 164, 92, 0.26)");
    } finally {
      await browser.close();
    }
  },
);
