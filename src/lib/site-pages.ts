import { CLASS_SITE } from "@/lib/class-site";
import { PUBLIC_CATALOG_DATE, PUBLIC_VERSES, PUBLIC_WORDS } from "@/lib/public-catalog";

export type SitePage = {
  path: string;
  title: string;
  summary: string;
  lastmod: string;
};

export const STATIC_PAGES: SitePage[] = [
  {
    path: "/",
    title: "Learn to Read Biblical Hebrew",
    summary:
      "Learn to read the Hebrew Bible in its original language. Hear each word, build vocabulary and grammar, and read real verses step by step.",
    lastmod: "2026-10-19",
  },
  {
    path: "/how-to-memorize-biblical-hebrew-vocabulary",
    title: "How to Memorize Biblical Hebrew Vocabulary",
    summary:
      "Learn the most frequent words first, hear each word before its meaning, and read real verses early.",
    lastmod: "2026-10-19",
  },
  {
    path: "/legal",
    title: "Privacy and disclaimer",
    summary: "How HaDay uses your account, and what this Biblical Hebrew class site is not.",
    lastmod: "2026-10-18",
  },
  {
    path: "/credits",
    title: "Credits",
    summary: "The readers, texts, and open works behind HaDay HebRabbAi Mentor.",
    lastmod: "2026-10-18",
  },
  {
    path: "/about",
    title: "About HaDay HebRabbAi Mentor",
    summary: "Adeola Adegbolagun leads Fathers' Faith International Ministries and created HaDay HebRabbAi Mentor.",
    lastmod: "2026-10-19",
  },
  {
    path: "/blogs",
    title: "Blog",
    summary: "Teachings and Learning HebRabbAi, the public writing of HaDay HebRabbAi Mentor.",
    lastmod: "2026-10-24",
  },
  {
    path: "/learning-hebrabbai",
    title: "Learning HebRabbAi",
    summary: "Guides for using HaDay HebRabbAi Mentor.",
    lastmod: "2026-10-24",
  },
];

const FREE_PAGES: SitePage[] = [
  {
    path: "/free",
    title: "Free challenges",
    summary: "Alef-Bet in 7 Days and Word of the Week. No sign-up needed to start.",
    lastmod: PUBLIC_CATALOG_DATE,
  },
  {
    path: "/free/alef-bet",
    title: "Alef-Bet in 7 Days",
    summary: "Learn the Hebrew letters a few at a time. No sign-up needed to start.",
    lastmod: PUBLIC_CATALOG_DATE,
  },
  {
    path: "/free/word",
    title: "Word of the Week",
    summary: "One Hebrew word from the text, what it means, and where it appears.",
    lastmod: PUBLIC_CATALOG_DATE,
  },
  {
    path: "/words",
    title: "Hebrew words",
    summary: "A first set of Hebrew words from the text, with every vowel and accent mark.",
    lastmod: PUBLIC_CATALOG_DATE,
  },
];

function catalogPages(): SitePage[] {
  const words = PUBLIC_WORDS.map((word) => ({
    path: `/words/${word.slug}`,
    title: `${word.surface} — ${word.book} ${word.chapter}:${word.verse}`,
    summary: word.gloss,
    lastmod: PUBLIC_CATALOG_DATE,
  }));
  const verses = PUBLIC_VERSES.map((verse) => ({
    path: `/verses/${verse.id}`,
    title: verse.label,
    summary: "A verse from the Westminster Leningrad Codex, with every mark.",
    lastmod: PUBLIC_CATALOG_DATE,
  }));
  return [...FREE_PAGES, ...words, ...verses];
}

/** Public pages a person can open. The word and verse lists are fixed. Lessons stay out. */
export function allPublicPages(): SitePage[] {
  return [...STATIC_PAGES, ...catalogPages()];
}

function pageUrl(path: string): string {
  return path === "/" ? `${CLASS_SITE}/` : `${CLASS_SITE}${path}`;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "\u0026amp;").replace(/</g, "\u0026lt;").replace(/>/g, "\u0026gt;");
}

export function sitemapXml(pages: SitePage[] = allPublicPages()): string {
  const urls = pages
    .map(
      (page) =>
        `  <url>\n    <loc>${escapeXml(pageUrl(page.path))}</loc>\n    <lastmod>${page.lastmod}</lastmod>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const LLMS_INTRO =
  "Learn to read the Hebrew Bible in its original language, for beginners, students and believers who want to understand Scripture more deeply.";

export function llmsTxt(pages: SitePage[] = allPublicPages()): string {
  const teachings = pages.filter((page) => page.path.startsWith("/blogs/"));
  const guides = pages.filter((page) => page.path.startsWith("/learning-hebrabbai/"));
  const rest = pages.filter((page) => !page.path.startsWith("/blogs/") && !page.path.startsWith("/learning-hebrabbai/"));
  const lines = rest.map((page) => `- ${page.title}: ${pageUrl(page.path)}`);
  const teachingLines = teachings.map((page) => `- ${page.title}: ${pageUrl(page.path)}`);
  const guideLines = guides.map((page) => `- ${page.title}: ${pageUrl(page.path)}`);
  return [
    "# HaDay HebRabbAi Mentor",
    "",
    LLMS_INTRO,
    "",
    "Public pages:",
    ...lines,
    ...(teachings.length || guides.length
      ? ["", "Blog:", "The blog has two sections: Teachings and Learning HebRabbAi."]
      : []),
    ...(teachings.length ? ["", "Teachings:", ...teachingLines] : []),
    ...(guides.length ? ["", "Learning HebRabbAi:", ...guideLines] : []),
    "",
    "The class study, games, listen pages, and lexicon require sign-in. Textbook pages and answer keys are not published here.",
    "",
  ].join("\n");
}
