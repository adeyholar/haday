import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { PublicCredit } from "@/components/public-credit";
import { PublicFooter } from "@/components/public-footer";
import { PUBLIC_WORDS, publicVerse, publicVerseText } from "@/lib/public-catalog";
import { verseJsonLd, versePath } from "@/lib/public-reading";
import { loadSearchIndexable } from "@/lib/search-indexable";
import { serializeJsonLd } from "@/lib/json-ld";
import { canonicalUrl, shareMeta } from "@/lib/seo";

export const Route = createFileRoute("/verses/$id")({
  loader: async ({ params }) => {
    const verse = publicVerse(params.id);
    if (!verse) throw notFound();
    return { verse, indexable: await loadSearchIndexable() };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const title = `${loaderData.verse.label} | HaDay`;
    return {
      meta: shareMeta(title, "A verse from the Westminster Leningrad Codex, with every mark.", versePath(loaderData.verse.id)),
      links: [{ rel: "canonical", href: canonicalUrl(versePath(loaderData.verse.id)) }],
    };
  },
  component: VersePage,
});

function VersePage() {
  const { verse, indexable } = Route.useLoaderData();
  const linked = PUBLIC_WORDS.filter((word) => word.verseId === verse.id);
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
      {/* audited-safe: serializeJsonLd escapes < so verse fields cannot break out of the script tag. */}
      {indexable ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(verseJsonLd(verse)) }} /> : null}
      <Panel>
        <p className="text-xs font-semibold tracking-[0.08em] text-primary">Westminster Leningrad Codex</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-ink">{verse.label}</h1>
        <p className="he-word mt-4 text-3xl leading-relaxed" dir="rtl" lang="he">
          {publicVerseText(verse)}
        </p>
        {linked.length > 0 ? (
          <>
            <h2 className="mt-5 text-sm font-semibold text-ink">Words from this verse</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {linked.map((word) => (
                <li key={word.slug}>
                  <Link to="/words/$slug" params={{ slug: word.slug }} className="he-word inline-flex min-h-11 items-center text-xl text-primary" dir="rtl" lang="he">
                    {word.surface}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <PublicCredit />
      </Panel>
      <PublicFooter />
    </main>
  );
}
