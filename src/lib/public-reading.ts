import { prefixChip, parseOshbLemma } from "@/lib/oshb-lemma";
import { canonicalUrl } from "@/lib/seo";
import {
  PUBLIC_CATALOG_DATE,
  PUBLIC_VERSES,
  PUBLIC_WORDS,
  WORD_OF_THE_WEEK_SLUG,
  publicVerseText,
  publicWord,
  type PublicVerse,
  type PublicWord,
} from "@/lib/public-catalog";

export { PUBLIC_CATALOG_DATE };

export const CHAIRMAN_SLOT_LABEL = "In the Chairman's words (placeholder until he writes it)";

export const CHAIRMAN_SLOT_BODY = "Placeholder. This note is empty until the Chairman writes it.";

export const NRSV_SLOT_LABEL = "NRSV";

export const NRSV_SLOT_BODY = "Placeholder. The owner adds the licensed NRSV English for this verse.";

export const SIGNUP_AFTER_CHALLENGE =
  "Keep going. Sign up free to unlock the full lessons on the Grammar Path and the Scripture Path.";

/** WLC text is public domain. OSHB morphology is CC BY 4.0. Strong's lexicon line is CC BY-SA via Open Scriptures; the 1890 text is public domain. */
export const PUBLIC_TEXT_CREDIT =
  "Hebrew text: Westminster Leningrad Codex, public domain, J. Alan Groves Center for Advanced Biblical Research, via the Open Scriptures Hebrew Bible (https://hb.openscriptures.org). No marks were added or removed. Morphology: Open Scriptures Hebrew Bible, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Lexicon line: Strong's Hebrew Dictionary as distributed by Open Scriptures (CC BY-SA 4.0); Strong's 1890 text is in the public domain.";

export function wordPath(slug: string): string {
  return `/words/${slug}`;
}

export function versePath(id: string): string {
  return `/verses/${id}`;
}

export function wordOfTheWeek(): PublicWord {
  const word = publicWord(WORD_OF_THE_WEEK_SLUG);
  if (!word) throw new Error("The public word of the week is missing from the catalog.");
  return word;
}

export function prefixNote(lemma: string): string {
  const parsed = parseOshbLemma(lemma);
  if (!parsed.prefixes.length) return "";
  const names = parsed.prefixes.map((letter) => prefixChip(letter));
  return `A prefix on this occurrence: ${names.join(", ")}. The lexicon line is for the base word.`;
}

export function occurrenceLabel(word: Pick<PublicWord, "book" | "chapter" | "verse">): string {
  return `${word.book} ${word.chapter}:${word.verse}`;
}

export function cardDisplayName(raw: string): string {
  let cleaned = "";
  for (const ch of raw) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 32 || ch === "<" || ch === ">") continue;
    cleaned += ch;
  }
  cleaned = cleaned.replace(/\s+/g, " ").trim().slice(0, 40);
  if (!cleaned || cleaned.includes("@")) return "A reader";
  return cleaned;
}

export function resultCardCopy(challengeTitle: string, displayName: string): { result: string; name: string } {
  return {
    result: `I finished "${challengeTitle}" on HebRabbAi.`,
    name: cardDisplayName(displayName),
  };
}

export function wordJsonLd(word: PublicWord) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: word.surface,
    description: word.gloss,
    inLanguage: "he",
    termCode: word.strong,
    url: canonicalUrl(wordPath(word.slug)),
    inDefinedTermSet: canonicalUrl("/words"),
  };
}

export function verseJsonLd(verse: PublicVerse) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: verse.label,
    inLanguage: "he",
    text: publicVerseText(verse),
    url: canonicalUrl(versePath(verse.id)),
    license: "https://creativecommons.org/publicdomain/mark/1.0/",
    isBasedOn: "https://hb.openscriptures.org",
  };
}

export function wordListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Hebrew words",
    numberOfItems: PUBLIC_WORDS.length,
    itemListElement: PUBLIC_WORDS.map((word, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: word.surface,
      url: canonicalUrl(wordPath(word.slug)),
    })),
  };
}

export function verseListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Hebrew verses",
    numberOfItems: PUBLIC_VERSES.length,
    itemListElement: PUBLIC_VERSES.map((verse, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: verse.label,
      url: canonicalUrl(versePath(verse.id)),
    })),
  };
}
