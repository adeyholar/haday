import { createFileRoute, Link } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { PublicCredit } from "@/components/public-credit";
import { PublicFooter } from "@/components/public-footer";
import { PUBLIC_WORDS } from "@/lib/public-catalog";
import { occurrenceLabel, wordListJsonLd } from "@/lib/public-reading";
import { loadSearchIndexable } from "@/lib/search-indexable";
import { serializeJsonLd } from "@/lib/json-ld";
import { canonicalUrl, shareMeta } from "@/lib/seo";

const TITLE = "Hebrew words | HaDay";
const DESCRIPTION = "A first set of Hebrew words from the text, with every vowel and accent mark.";

export const Route = createFileRoute("/words/")({
  loader: async () => ({ indexable: await loadSearchIndexable() }),
  head: () => ({
    meta: shareMeta(TITLE, DESCRIPTION, "/words"),
    links: [{ rel: "canonical", href: canonicalUrl("/words") }],
  }),
  component: WordIndex,
});

function WordIndex() {
  const { indexable } = Route.useLoaderData();
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
      {/* audited-safe: serializeJsonLd escapes < so catalog fields cannot break out of the script tag. */}
      {indexable ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(wordListJsonLd()) }} /> : null}
      <Panel>
        <p className="text-xs font-semibold tracking-[0.08em] text-primary">HaDay · HebRabbAi Mentor</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-ink">Hebrew words</h1>
        <p className="mt-3 max-w-prose text-sm text-muted">
          These {PUBLIC_WORDS.length} words are the first public set, taken from Genesis 1. Each page keeps the marks from the text.
        </p>
        <ul className="mt-4 divide-y divide-border">
          {PUBLIC_WORDS.map((word) => (
            <li key={word.slug}>
              <Link to="/words/$slug" params={{ slug: word.slug }} className="flex items-baseline justify-between gap-3 py-3">
                <span className="he-word text-2xl" dir="rtl" lang="he">
                  {word.surface}
                </span>
                <span className="text-sm text-muted">{occurrenceLabel(word)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <PublicCredit />
      </Panel>
      <PublicFooter />
    </main>
  );
}
