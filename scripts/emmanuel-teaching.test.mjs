import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../src", import.meta.url).pathname } });
const {
  EMMANUEL_OG_IMAGE,
  TEACHING_BODY_MAX,
  isBlogImageUrl,
  postHead,
  postShareImage,
  renderTeaching,
  validateTeaching,
} = await jiti.import(new URL("../src/lib/teaching-text.ts", import.meta.url).pathname);
const { postJsonLd } = await jiti.import(new URL("../src/lib/blog-jsonld.ts", import.meta.url).pathname);
const { sitemapXml } = await jiti.import(new URL("../src/lib/site-pages.ts", import.meta.url).pathname);

const previewHtml = readFileSync(new URL("./fixtures/emmanuel-god-with-us-PREVIEW.html", import.meta.url), "utf8");
const body = readFileSync(new URL("./fixtures/emmanuel-god-with-us.md", import.meta.url), "utf8").trim();
const migration = readFileSync(new URL("../migrations/0019_emmanuel_post.sql", import.meta.url), "utf8");
const admin = readFileSync(new URL("../src/routes/admin.blogs.tsx", import.meta.url), "utf8");
const sitemapRoute = readFileSync(new URL("../src/routes/sitemap[.]xml.ts", import.meta.url), "utf8");
const teachingsLib = readFileSync(new URL("../src/lib/teachings.ts", import.meta.url), "utf8");

const fields = {
  title: "The letter aleph",
  summary: "A short reading about the first letter.",
  path: "grammar",
  section: "teachings",
  published: "2026-10-19",
};

function words(text) {
  return text
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

const NAMED = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  nbsp: " ",
  copy: "©",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  ldquo: "“",
  rdquo: "”",
  lsquo: "‘",
  rsquo: "’",
  uuml: "ü",
  Mu: "Μ",
  Theta: "Θ",
  alpha: "α",
  delta: "δ",
  epsilon: "ε",
  eta: "η",
  gamma: "γ",
  iota: "ι",
  kappa: "κ",
  lambda: "λ",
  mu: "μ",
  nu: "ν",
  omega: "ω",
  omicron: "ο",
  pi: "π",
  rho: "ρ",
  sigma: "σ",
  sigmaf: "ς",
  tau: "τ",
  theta: "θ",
  upsilon: "υ",
  xi: "ξ",
};

function decode(html) {
  return html.replace(/&(#x?[0-9a-fA-F]+|[A-Za-z]+);/g, (all, ent) => {
    if (ent[0] === "#") {
      const code = ent[1] === "x" || ent[1] === "X" ? Number.parseInt(ent.slice(2), 16) : Number.parseInt(ent.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : all;
    }
    return NAMED[ent] ?? all;
  });
}

function previewArticleWords() {
  const article = previewHtml.slice(previewHtml.indexOf("<article>"), previewHtml.indexOf("</article>"));
  const stripped = article
    .replace(/<figure class="hero">[\s\S]*?<\/figure>/, "")
    .replace(/<h1[\s\S]*?<\/h1>/, "")
    .replace(/<p class="byline">[\s\S]*?<\/p>/, "")
    .replace(/<img\b[^>]*>/g, "")
    .replace(/<\/(p|h1|h2|h3|li|blockquote|figcaption|div|nav|ul|article|figure)>/gi, " ")
    .replace(/<[^>]+>/g, "");
  return words(decode(stripped));
}

function markdownWords(markdown) {
  const text = markdown
    .replace(/\[image [^\]]*caption="([^"]*)"[^\]]*\]/g, " $1 ")
    .replace(/\[image [^\]]*\]/g, " ")
    .replace(/^#{1,3}\s+/gm, "")
    .replace(/\s*\{#[^}]*\}/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1$2")
    .replace(/^>\s?/gm, "")
    .replace(/^[-*]\s+/gm, "");
  return words(text);
}

test("a heading id is kept and a bad id is dropped from the visible text", () => {
  const good = renderTeaching("## Introduction {#introduction}");
  assert.match(good, /<h3 id="introduction">Introduction<\/h3>/);
  assert.equal(good.includes("{#introduction}"), false);
  const bad = renderTeaching("## Introduction {#Bad_ID}");
  assert.match(bad, /<h3>Introduction<\/h3>/);
  assert.equal(bad.includes("id="), false);
  assert.equal(bad.includes("{#Bad_ID}"), false);
  const plain = renderTeaching("## Introduction");
  assert.equal(plain, "<h3>Introduction</h3>");
});

test("in-page hash links are allowed and unsafe schemes stay blocked", () => {
  const jump = renderTeaching("[Introduction](#introduction)");
  assert.match(jump, /<a href="#introduction">Introduction<\/a>/);
  const script = renderTeaching("[click](javascript:alert(1))");
  assert.equal(script.includes('href="javascript:'), false);
  assert.match(script, /\[click\]\(javascript:alert\(1\)\)/);
  const data = renderTeaching("[click](data:text/html,hi)");
  assert.equal(data.includes('href="data:'), false);
  const badHash = renderTeaching("[click](#Bad_ID)");
  assert.equal(badHash.includes('href="#Bad_ID"'), false);
  const punct = renderTeaching("[click](#foo.bar)");
  assert.equal(punct.includes('href="#foo.bar"'), false);
});

test("one Hebrew phrase stays in a single right-to-left span", () => {
  const phrase = "עִמָּנוּ אֵל";
  const html = renderTeaching(`The name ${phrase} is here.`);
  assert.match(html, new RegExp(`<span lang="he" dir="rtl" class="he">${phrase}</span>`));
  assert.equal((html.match(/class="he"/g) ?? []).length, 1);
  const mixed = renderTeaching("English עִם and אֵל stay apart.");
  assert.equal((mixed.match(/class="he"/g) ?? []).length, 2);
  const trailing = renderTeaching("See עִמָּנוּ אֵל ");
  assert.match(trailing, /class="he">עִמָּנוּ אֵל<\/span>/);
  assert.equal(trailing.includes("עִמָּנוּ אֵל </span>"), false);
  const maqqef = renderTeaching("Read לְגַן־עֵדֶן here.");
  assert.match(maqqef, /class="he">לְגַן־עֵדֶן<\/span>/);
});

test("a 40,000-character body is accepted and 40,001 is rejected", () => {
  assert.equal(TEACHING_BODY_MAX, 40000);
  const ok = validateTeaching({ ...fields, body: "a".repeat(40000) });
  assert.equal(ok.ok, true);
  const over = validateTeaching({ ...fields, body: "a".repeat(40001) });
  assert.equal(over.ok, false);
  if (!over.ok) assert.match(over.error, /too long/);
  assert.match(admin, /TEACHING_BODY_MAX/);
  assert.match(admin, /form\.body\.replace/);
});

test("html stays escaped after the heading and link changes", () => {
  const html = renderTeaching('## Safe {#introduction}\n\nA <script>alert(1)</script> line.');
  assert.equal(html.includes("<script>"), false); // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag -- assertion that renderTeaching escaped the payload
  assert.match(html, /&lt;script&gt;/);
});

test("the seeded Christmas teaching matches the preview wording", () => {
  assert.equal(migration.includes("on conflict (slug) do nothing"), true);
  assert.equal(migration.includes(body), true);
  assert.deepEqual(markdownWords(body), previewArticleWords());
  const html = renderTeaching(body);
  const ids = [
    "introduction",
    "what-emmanuel-means-in-hebrew",
    "eden-god-dwelling-with-man",
    "tabernacle-god-dwelling-among-israel",
    "israel-presence-lost-again",
    "isaiah-7-14-birth-of-christ",
    "this-christmas",
    "conclusion",
  ];
  for (const id of ids) {
    assert.match(html, new RegExp(`href="#${id}"`));
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /id="sources"/);
  assert.match(html, /<span lang="he" dir="rtl" class="he">עִמָּנוּ אֵל<\/span>/);
  const fourth = html.indexOf('id="isaiah-7-14-birth-of-christ"');
  const manger = html.indexOf("emmanuel-god-with-us-manger.webp");
  const fourthPara = html.indexOf("The fourth movement is the one the church celebrates");
  assert.ok(fourth >= 0 && manger > fourth && fourthPara > manger);
  assert.match(html, /Christmas is Emmanuel: the light that filled the tabernacle now lies among us\./);
  const conclusion = html.indexOf('id="conclusion"');
  const cta = html.indexOf("Go deeper this Christmas.");
  const sources = html.indexOf('id="sources"');
  assert.ok(conclusion >= 0 && cta > conclusion && sources > cta);
  assert.match(html, /href="https:\/\/hebrewmentor\.haday\.app\/login"/);
  assert.equal(html.includes("Brother Ade"), false);
  assert.equal(html.includes("<h1>"), false);
  assert.equal(html.includes("noindex"), false);
  assert.equal(html.includes("Local preview only"), false);
});

test("the Christmas post share image and sitemap path are absolute", () => {
  const post = {
    slug: "emmanuel-god-with-us",
    title: "Christmas Is Emmanuel: Christ Among the Masses, God With Us",
    summary:
      'Emmanuel means "with us is God." This Christmas, trace that name from Eden to the tabernacle to Christ, God come to dwell among the masses.',
    body,
    path: "scripture",
    section: "teachings",
    tags: ["emmanuel", "christmas"],
    related: [],
    image: "https://images.haday.app/emmanuel-god-with-us/emmanuel-god-with-us-hero.webp",
    imageAlt: "An ancient stone archway and olive tree framing dawn over the hills, with a modern city skyline on the horizon.",
    searchTitle: "Christmas Is Emmanuel",
    draft: false,
    published: "2026-12-25",
    updated: "2026-12-25",
  };
  assert.equal(isBlogImageUrl(post.image), true);
  assert.equal(postShareImage(post.image, post.slug), EMMANUEL_OG_IMAGE);
  assert.equal(EMMANUEL_OG_IMAGE, "https://images.haday.app/emmanuel-god-with-us/emmanuel-god-with-us-og.jpg");
  const head = postHead(post);
  assert.equal(head.meta.some((item) => item.property === "og:image" && item.content === EMMANUEL_OG_IMAGE), true);
  assert.equal(head.meta.some((item) => item.name === "twitter:image" && item.content === EMMANUEL_OG_IMAGE), true);
  const ld = postJsonLd(post);
  assert.equal(ld["@graph"][0].image, EMMANUEL_OG_IMAGE);
  assert.equal(ld["@graph"][0].author.name, "Adeola Adegbolagun");
  assert.equal(ld["@graph"][0].author.alternateName, "Brother Ade");
  const xml = sitemapXml([
    {
      path: "/blogs/emmanuel-god-with-us",
      title: post.title,
      summary: post.summary,
      lastmod: "2026-12-25",
    },
  ]);
  assert.match(xml, /\/blogs\/emmanuel-god-with-us/);
  assert.match(sitemapRoute, /sitemapPages/);
  assert.match(teachingsLib, /listPublishedTeachings/);
  assert.match(teachingsLib, /postPath\(post\.section, post\.slug\)/);
});
