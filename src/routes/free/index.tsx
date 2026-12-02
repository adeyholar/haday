import { createFileRoute, Link } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { PublicFooter } from "@/components/public-footer";
import { ALEF_BET_BLURB, ALEF_BET_TITLE, WORD_WEEK_BLURB, WORD_WEEK_TITLE } from "@/lib/free-challenge";
import { canonicalUrl, shareMeta } from "@/lib/seo";

const TITLE = "Free challenges | HaDay";
const DESCRIPTION = "Alef-Bet in 7 Days and Word of the Week. No sign-up needed to start.";

export const Route = createFileRoute("/free/")({
  head: () => ({
    meta: shareMeta(TITLE, DESCRIPTION, "/free"),
    links: [{ rel: "canonical", href: canonicalUrl("/free") }],
  }),
  component: FreeIndex,
});

function FreeIndex() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
      <Panel>
        <p className="text-xs font-semibold tracking-[0.08em] text-primary">HaDay · HebRabbAi Mentor</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-ink">Try a free challenge</h1>
        <p className="mt-3 text-sm text-muted">Placeholder. Two short starts. The full lessons stay on the Grammar Path and the Scripture Path.</p>
      </Panel>
      <div className="mt-4 grid gap-3">
        <Link to="/free/alef-bet" className="rounded-[var(--radius-xl)] bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-display text-2xl font-semibold text-ink">{ALEF_BET_TITLE}</h2>
          <p className="mt-2 text-sm text-muted">{ALEF_BET_BLURB}</p>
        </Link>
        <Link to="/free/word" className="rounded-[var(--radius-xl)] bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-display text-2xl font-semibold text-ink">{WORD_WEEK_TITLE}</h2>
          <p className="mt-2 text-sm text-muted">{WORD_WEEK_BLURB}</p>
        </Link>
      </div>
      <PublicFooter />
    </main>
  );
}
