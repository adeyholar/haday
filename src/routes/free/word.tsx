import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { ChairmanSlot, PublicCredit } from "@/components/public-credit";
import { PublicFooter } from "@/components/public-footer";
import { ResultCard } from "@/components/result-card";
import { WORD_WEEK_TITLE } from "@/lib/free-challenge";
import { SIGNUP_AFTER_CHALLENGE, occurrenceLabel, prefixNote, wordOfTheWeek } from "@/lib/public-reading";
import { canonicalUrl, shareMeta } from "@/lib/seo";

const word = wordOfTheWeek();

export const Route = createFileRoute("/free/word")({
  head: () => ({
    meta: shareMeta(WORD_WEEK_TITLE, "One Hebrew word from the text, what it means, and where it appears.", "/free/word"),
    links: [{ rel: "canonical", href: canonicalUrl("/free/word") }],
  }),
  component: WordOfTheWeek,
});

function WordOfTheWeek() {
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const prefix = prefixNote(word.lemma);
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
      <Panel>
        <p className="text-xs font-semibold tracking-[0.08em] text-primary">Free challenge</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-ink">{WORD_WEEK_TITLE}</h1>
        <p className="mt-3 text-sm text-muted">One Hebrew word from the text, what it means, and where it appears.</p>
        <p className="he-word mt-4 text-5xl leading-relaxed" dir="rtl" lang="he">
          {word.surface}
        </p>
        <p className="mt-2 text-sm">
          <Link to="/verses/$id" params={{ id: word.verseId }} className="font-semibold text-primary underline-offset-4 hover:underline">
            {occurrenceLabel(word)}
          </Link>
          {" · "}
          <Link to="/words/$slug" params={{ slug: word.slug }} className="font-semibold text-primary underline-offset-4 hover:underline">
            Word page
          </Link>
        </p>
        <p className="mt-4 text-ink">{word.gloss}</p>
        {prefix ? <p className="mt-2 text-sm text-muted">{prefix}</p> : null}
        <ChairmanSlot />
        {done ? (
          <div className="mt-5 grid gap-4">
            <ResultCard challengeTitle={WORD_WEEK_TITLE} displayName={name} />
            <p className="text-sm text-ink">{SIGNUP_AFTER_CHALLENGE}</p>
            <Link to="/login" className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">
              Create a free account
            </Link>
          </div>
        ) : (
          <form
            className="mt-5 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setDone(true);
            }}
          >
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-muted">Name on the card</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-11 rounded-[var(--radius-md)] border border-border bg-parchment px-3 text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] bg-ink px-4 text-sm font-semibold text-parchment">
              Finish
            </button>
          </form>
        )}
        <PublicCredit />
      </Panel>
      <PublicFooter />
    </main>
  );
}
