import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { PublicCredit } from "@/components/public-credit";
import { PublicFooter } from "@/components/public-footer";
import { publicWord } from "@/lib/public-catalog";
import { occurrenceLabel, prefixNote, wordJsonLd, wordPath } from "@/lib/public-reading";
import { loadSearchIndexable } from "@/lib/search-indexable";
import { serializeJsonLd } from "@/lib/json-ld";
import { canonicalUrl, shareMeta } from "@/lib/seo";

export const Route = createFileRoute("/words/$slug")({
  loader: async ({ params }) => {
    const word = publicWord(params.slug);
    if (!word) throw notFound();
    return { word, indexable: await loadSearchIndexable() };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const title = `${loaderData.word.surface} | HaDay`;
    const description = `${occurrenceLabel(loaderData.word)}. ${loaderData.word.gloss}`;
    return {
      meta: shareMeta(title, description, wordPath(loaderData.word.slug)),
      links: [{ rel: "canonical", href: canonicalUrl(wordPath(loaderData.word.slug)) }],
    };
  },
  component: WordPage,
});

function WordPage() {
  const { word, indexable } = Route.useLoaderData();
  const prefix = prefixNote(word.lemma);
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
      {/* audited-safe: serializeJsonLd escapes < so word fields cannot break out of the script tag. */}
      {indexable ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(wordJsonLd(word)) }} /> : null}
      <Panel>
        <p className="text-xs font-semibold tracking-[0.08em] text-primary">{word.strong}</p>
        <h1 className="he-word mt-3 text-5xl leading-relaxed" dir="rtl" lang="he">
          {word.surface}
        </h1>
        <p className="mt-3 text-sm text-muted">
          <Link to="/verses/$id" params={{ id: word.verseId }} className="font-semibold text-primary underline-offset-4 hover:underline">
            {occurrenceLabel(word)}
          </Link>
        </p>
        <h2 className="mt-5 text-sm font-semibold text-ink">Lexicon line</h2>
        <p className="mt-2 text-ink">{word.gloss}</p>
        {prefix ? <p className="mt-2 text-sm text-muted">{prefix}</p> : null}
        <PublicCredit />
      </Panel>
      <PublicFooter />
    </main>
  );
}
