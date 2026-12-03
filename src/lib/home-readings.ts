import { METHOD_DATE, METHOD_DESCRIPTION } from "@/lib/vocab-method";
import type { Teaching, TeachingSection } from "@/lib/teaching-text";

export type HomeReading = {
  key: string;
  title: string;
  summary: string;
  published: string;
  kind: TeachingSection | "method";
  slug: string;
};

export const VOCABULARY_ARTICLE: HomeReading = {
  key: "method",
  title: "How to Memorize Biblical Hebrew Vocabulary",
  summary: METHOD_DESCRIPTION,
  published: METHOD_DATE,
  kind: "method",
  slug: "",
};

export function readingsForHome(
  posts: Pick<Teaching, "slug" | "title" | "summary" | "published" | "section">[],
): HomeReading[] {
  const items: HomeReading[] = posts.map((post) => ({
    key: `${post.section}:${post.slug}`,
    title: post.title,
    summary: post.summary,
    published: post.published,
    kind: post.section,
    slug: post.slug,
  }));
  items.push(VOCABULARY_ARTICLE);
  return items.sort((a, b) => {
    if (a.published !== b.published) return a.published < b.published ? 1 : -1;
    return a.title.localeCompare(b.title);
  });
}
