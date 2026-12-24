import { Link } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { PublicFooter } from "@/components/public-footer";
import { ReadingLink } from "@/components/reading-link";
import { blogIndexJsonLd } from "@/lib/blog-jsonld";
import { serializeJsonLd } from "@/lib/json-ld";
import { VOCABULARY_ARTICLE, type HomeReading } from "@/lib/home-readings";
import {
  BLOG_HOME,
  BLOG_TABS,
  blogDate,
  TEACHING_SECTIONS,
  type BlogFilter,
  type Teaching,
} from "@/lib/teaching-text";

function readingFromPost(post: Teaching): HomeReading {
  return {
    key: `${post.section}:${post.slug}`,
    title: post.title,
    summary: post.summary,
    published: post.published,
    kind: post.section,
    slug: post.slug,
  };
}

type BlogListItem = { kind: "post"; post: Teaching } | { kind: "article"; reading: HomeReading };

function listItems(filter: BlogFilter, posts: Teaching[]): BlogListItem[] {
  const rows: BlogListItem[] = posts.map((post) => ({ kind: "post", post }));
  if (filter !== "all") return rows;
  const article: BlogListItem = { kind: "article", reading: VOCABULARY_ARTICLE };
  const newer = rows.filter((item) => item.kind === "post" && item.post.published >= VOCABULARY_ARTICLE.published);
  const older = rows.filter((item) => item.kind === "post" && item.post.published < VOCABULARY_ARTICLE.published);
  return [...newer, article, ...older];
}

export function BlogIndex({ filter, posts }: { filter: BlogFilter; posts: Teaching[] }) {
  const heading = filter === "all" ? BLOG_HOME.label : TEACHING_SECTIONS[filter].label;
  const intro = filter === "all" ? BLOG_HOME.intro : TEACHING_SECTIONS[filter].intro;
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      {/* audited-safe: serializeJsonLd escapes < so index JSON-LD cannot break out of the script tag. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogIndexJsonLd(filter, posts)) }} />
      <Panel>
        <nav aria-label="Breadcrumb">
          <p className="text-sm text-muted">
            <Link to="/" className="font-semibold text-primary underline-offset-4 hover:underline">
              Home
            </Link>
            {" / "}
            {filter === "all" ? (
              <span aria-current="page">Blog</span>
            ) : (
              <>
                <Link to="/blogs" className="font-semibold text-primary underline-offset-4 hover:underline">
                  Blog
                </Link>
                {" / "}
                <span aria-current="page">{TEACHING_SECTIONS[filter].label}</span>
              </>
            )}
          </p>
        </nav>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ink">{heading}</h1>
        <p className="mt-3 max-w-prose text-muted">{intro}</p>
        <nav aria-label="Blog" className="mt-4 flex flex-wrap gap-2">
          {BLOG_TABS.map((tab) =>
            tab.id === "teachings" ? (
              <Link
                key={tab.id}
                to="/blogs"
                search={{ section: "teachings" }}
                aria-current={tab.id === filter ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold text-ink aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
              >
                {tab.label}
              </Link>
            ) : tab.id === "learning-hebrabbai" ? (
              <Link
                key={tab.id}
                to="/learning-hebrabbai"
                aria-current={tab.id === filter ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold text-ink aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
              >
                {tab.label}
              </Link>
            ) : (
              <Link
                key={tab.id}
                to="/blogs"
                aria-current={tab.id === filter ? "page" : undefined}
                className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold text-ink aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
              >
                {tab.label}
              </Link>
            ),
          )}
        </nav>
        {filter !== "learning-hebrabbai" ? (
          <p className="mt-3 flex flex-wrap gap-x-5 text-sm">
            <Link to="/blogs/rss.xml" className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">
              HaDay Teachings
            </Link>
            <Link to="/learning-hebrabbai/rss.xml" className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">
              HaDay Learning HebRabbAi
            </Link>
          </p>
        ) : null}
      </Panel>
      {listItems(filter, posts).map((item) =>
        item.kind === "post" ? (
          <Panel key={item.post.slug} className="mt-4">
            {item.post.image ? (
              <div className="mb-3 aspect-[16/9] overflow-hidden rounded-[var(--radius-md)]">
                <img src={item.post.image} alt={item.post.imageAlt} width={1200} height={675} loading="lazy" className="h-full w-full object-cover" />
              </div>
            ) : null}
            <h2 className="font-display text-2xl font-semibold text-ink">
              <ReadingLink
                item={readingFromPost(item.post)}
                className="underline-offset-4 hover:underline"
              />
            </h2>
            <p className="mt-2 max-w-prose text-muted">{item.post.summary}</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-primary">{TEACHING_SECTIONS[item.post.section].label}</p>
            <p className="mt-1 text-sm text-muted">
              <time dateTime={item.post.published}>{blogDate(item.post.published)}</time>
            </p>
          </Panel>
        ) : (
          <Panel key={item.reading.key} className="mt-4">
            <h2 className="font-display text-2xl font-semibold text-ink">
              <ReadingLink item={item.reading} className="underline-offset-4 hover:underline" />
            </h2>
            <p className="mt-2 max-w-prose text-muted">{item.reading.summary}</p>
            <p className="mt-1 text-sm text-muted">
              <time dateTime={item.reading.published}>{blogDate(item.reading.published)}</time>
            </p>
          </Panel>
        ),
      )}
      <PublicFooter />
    </main>
  );
}
