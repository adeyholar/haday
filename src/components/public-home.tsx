import { Link } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { PublicFooter } from "@/components/public-footer";
import { ReadingLink } from "@/components/reading-link";
import { ALEF_BET_BLURB, ALEF_BET_TITLE, WORD_WEEK_BLURB, WORD_WEEK_TITLE } from "@/lib/free-challenge";
import type { HomeReading } from "@/lib/home-readings";
import { serializeJsonLd } from "@/lib/json-ld";
import { SITE_JSON_LD } from "@/lib/seo";

export function PublicHome({ blogs, indexable }: { blogs: HomeReading[]; indexable: boolean }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
      {/* audited-safe: serializeJsonLd escapes < so site JSON-LD cannot break out of the script tag. */}
      {indexable ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(SITE_JSON_LD) }} /> : null}
      <Panel className="text-center">
        <p className="text-xs font-semibold tracking-[0.08em] text-primary">HaDay · HebRabbAi Mentor</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Read the Hebrew Bible in its own words.
        </h1>
        <p className="mx-auto mt-3 max-w-prose text-muted">
          Start with one letter, one word, one verse. When you're ready, choose the Grammar Path or the Scripture Path.
        </p>
        <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/free"
            className="inline-flex min-h-11 items-center rounded-[var(--radius-md)] bg-ink px-4 text-sm font-semibold text-parchment"
          >
            Try a free challenge
          </Link>
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center rounded-[var(--radius-md)] bg-card px-4 text-sm font-semibold text-ink shadow-[var(--shadow-border)]"
          >
            Create a free account
          </Link>
        </div>
      </Panel>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Link to="/free/alef-bet" className="rounded-[var(--radius-xl)] bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-display text-2xl font-semibold text-ink">{ALEF_BET_TITLE}</h2>
          <p className="mt-2 text-sm text-muted">{ALEF_BET_BLURB}</p>
        </Link>
        <Link to="/free/word" className="rounded-[var(--radius-xl)] bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-display text-2xl font-semibold text-ink">{WORD_WEEK_TITLE}</h2>
          <p className="mt-2 text-sm text-muted">{WORD_WEEK_BLURB}</p>
        </Link>
      </div>

      {blogs.length > 0 ? (
        <Panel className="mt-4">
          <h2 className="font-display text-2xl font-semibold text-ink">From the blog</h2>
          <ul className="mt-3 space-y-3">
            {blogs.map((post) => (
              <li key={post.key}>
                <ReadingLink item={post} className="font-semibold text-primary underline-offset-4 hover:underline" />
                <p className="text-sm text-muted">{post.summary}</p>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <p className="mt-4 text-center text-sm">
        <Link to="/words" className="font-semibold text-primary underline-offset-4 hover:underline">
          Hebrew words from the text
        </Link>
      </p>
      <PublicFooter />
    </main>
  );
}
